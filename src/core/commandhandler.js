import { usage } from '../utils/language.js';
import { readdir } from 'node:fs/promises';
import { cooldown } from '../utils/cooldown.js';
import { authorize, textpermissions } from '../utils/permissions.js';
import { embed } from '../components/playerembeds.js';
import { usererror, publicerror, logerror } from '../utils/errors.js';
// Copyright (c) 2026 Power Development
export function parse(content, prefix) {
  if (!content.startsWith(prefix)) return null;
  const body = content.slice(prefix.length).trim();
  if (!body) return null;
  const [name, ...args] = body.split(/\s+/u);
  return { name: name.toLowerCase(), args };
}
export class commandhandler {
  constructor(app) { this.app = app; this.registry = new Map(); this.actions = new Map(); this.cooldowns = new cooldown(); }
  async load() {
    const registry = new Map();
    const actions = new Map();
    const directory = new URL('../commands/', import.meta.url);
    for (const category of (await readdir(directory, { withFileTypes: true })).filter(entry => entry.isDirectory()).sort((first, second) => first.name.localeCompare(second.name))) {
      const folder = new URL(`${category.name}/`, directory);
      for (const file of (await readdir(folder)).filter(file => file.endsWith('.js')).sort()) {
        const url = new URL(file, folder);
        const { default: commands } = await import(url);
        for (const command of commands) {
          if (!command.name || !command.description || typeof command.execute !== 'function') throw new Error('Invalid command metadata');
          command.category = category.name;
          command.panel = category.name === 'queue' || category.name === 'music' && !['join', 'panel'].includes(command.name);
          if (command.panel) {
            if (actions.has(command.name)) throw new Error(`Duplicate panel action: ${command.name}`);
            actions.set(command.name, command);
            continue;
          }
          for (const name of [command.name, ...command.aliases ?? []]) {
            if (registry.has(name)) throw new Error(`Duplicate command: ${name}`);
            registry.set(name, command);
          }
        }
      }
    }
    this.registry = registry;
    this.actions = actions;
  }
  list() { return [...new Set(this.registry.values())]; }
  async handle(message) {
    if (message.author.bot || message.webhookId || !message.guild || this.app.closing) return;
    let context;
    try {
      const settings = await this.app.settings.get(message.guild.id);
      const parsed = parse(message.content, settings.prefix);
      if (!parsed || !textpermissions(message.channel, message.guild)) return;
      const command = this.registry.get(parsed.name);
      if (!command) return;
      this.cooldowns.take(`user:${message.guild.id}:${message.author.id}`, 700);
      this.cooldowns.take(`command:${message.guild.id}:${message.author.id}:${command.name}`, command.cooldown ?? 1500);
      const member = await message.guild.members.fetch(message.author.id);
      context = { app: this.app, guild: message.guild, channel: message.channel, member, user: message.author, settings, args: parsed.args, message, command, reply: async (text, error = false) => message.reply({ embeds: [embed('POWER MUSIC', text, error)], allowedMentions: { parse: [], repliedUser: false } }) };
      const execute = async () => {
        if (this.app.closing) return;
        context.settings = await this.app.settings.get(message.guild.id);
        context.member = await message.guild.members.fetch(message.author.id);
        context.player = authorize(context, command);
        if (parsed.args.length < (command.minargs ?? 0) || parsed.args.length > (command.maxargs ?? Infinity)) throw new usererror(`طريقة الاستخدام: ${context.settings.prefix}${command.name}${command.usage ? ` ${usage(command.usage)}` : ''}`);
        const output = await command.execute(context);
        if (output) await context.reply(output);
        const player = this.app.music.player(message.guild.id);
        if (player && command.voice) { this.app.music.refresh(player); await this.app.music.reevaluate(player); }
      };
      if (command.serial === false) await execute(); else await this.app.locks.run(message.guild.id, execute);
    } catch (error) {
      if (!(error instanceof usererror)) logerror(this.app.logger, error, 'command', message.guild.id);
      let respond = true;
      try { this.cooldowns.take(`error:${message.guild.id}:${message.author.id}`, 3000); } catch { respond = false; }
      if (respond && textpermissions(message.channel, message.guild)) await message.reply({ embeds: [embed('POWER MUSIC • خطأ', publicerror(error), true)], allowedMentions: { parse: [], repliedUser: false } }).catch(failure => logerror(this.app.logger, failure, 'error response', message.guild.id));
    }
  }
}
