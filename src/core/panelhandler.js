import { MessageFlags as messageflags, ActionRowBuilder as actionrowbuilder, ButtonBuilder as buttonbuilder, ButtonStyle as buttonstyle } from 'discord.js';
import { authorize } from '../utils/permissions.js';
import { usererror, publicerror, logerror } from '../utils/errors.js';
import { cooldown } from '../utils/cooldown.js';
import { number } from '../utils/validators.js';
import { noticepanel } from '../components/playerpanel.js';
import { buttonactions } from '../components/playerbuttons.js';
import { forms, panelmodal } from '../components/panelmodals.js';
// Copyright (c) 2026 Power Development
const views = new Set(['queue']);
export class panelhandler {
  constructor(app) { this.app = app; this.cooldowns = new cooldown(); this.inflight = new Set(); this.seen = new Map(); }
  resolve(interaction) {
    const parts = interaction.customId.split(':');
    const [, token, kind, name, origin, userid, stamp] = parts;
    const session = this.app.music.sessions.get(interaction.guildId);
    if (!session || session.token !== token || !session.message || this.app.music.player(interaction.guildId) !== session.player) throw new usererror('انتهت صلاحية هذه اللوحة. استخدم panel لفتح اللوحة الحالية.');
    if (['form', 'page'].includes(kind)) {
      if (origin !== session.message.id || userid !== interaction.user.id) throw new usererror('هذا النموذج أو العرض ليس مخصصًا لك، أو انتهت صلاحيته.');
    } else if (session.message.id !== interaction.message?.id || session.message.channelId !== interaction.channelId) throw new usererror('هذه الرسالة لا تخص لوحة المشغّل الحالية.');
    let action = name;
    let args = [];
    if (kind === 'action') {
      if (!interaction.isButton() || !buttonactions.has(action)) throw new usererror('زر غير صالح.');
    } else if (kind === 'form') {
      if (!interaction.isModalSubmit() || !forms[action] || !/^[0-9a-z]{8,10}$/.test(stamp ?? '')) throw new usererror('نموذج غير صالح.');
      const created = Number.parseInt(stamp, 36);
      if (Date.now() - created > 300000 || created > Date.now() + 1000) throw new usererror('انتهت مهلة النموذج. افتحه مجددًا من اللوحة.');
      args = forms[action].fields.map(([id]) => interaction.fields.getTextInputValue(id).trim());
    } else if (kind === 'page') {
      if (!interaction.isButton()) throw new usererror('صفحة غير صالحة.');
      const [view, page] = name.split('_');
      if (!views.has(view)) throw new usererror('عرض غير صالح.');
      action = view;
      args = [String(number(page, 1, 500, true))];
    } else throw new usererror('إجراء غير صالح.');
    const command = this.app.commands.actions.get(action);
    if (!command) throw new usererror('هذا التحكم لم يعد متاحًا. حدّث اللوحة.');
    return { session, action, args, kind, command };
  }
  async context(interaction, resolved, fresh = false) {
    const settings = await this.app.settings.get(interaction.guildId);
    const member = !fresh && interaction.guild.members.cache?.get(interaction.user.id) || await interaction.guild.members.fetch(interaction.user.id);
    const context = { app: this.app, guild: interaction.guild, channel: interaction.channel, member, user: interaction.user, settings, args: resolved.args, command: resolved.command, panel: true };
    context.player = authorize(context, { ...resolved.command, voice: true, player: true });
    if (context.player !== resolved.session.player) throw new usererror('تغير المشغّل أثناء تنفيذ الطلب. افتح اللوحة الحالية.');
    return context;
  }
  pagination(resolved, context, description) {
    const action = resolved.action;
    const tracks = context.player.queue.upcoming;
    const pages = Math.max(1, Math.ceil(tracks.length / 10));
    const page = Math.min(pages, Number(context.args[0] ?? 1));
    const payload = noticepanel('قائمة الانتظار', description);
    if (pages > 1) payload.components[0].addActionRowComponents(new actionrowbuilder().addComponents(
      new buttonbuilder().setCustomId(`pm:${resolved.session.token}:page:${action}_${Math.max(1, page - 1)}:${resolved.session.message.id}:${context.user.id}`).setLabel('الصفحة السابقة').setStyle(buttonstyle.Secondary).setDisabled(page === 1),
      new buttonbuilder().setCustomId(`pm:${resolved.session.token}:page:${action}_${Math.min(pages, page + 1)}:${resolved.session.message.id}:${context.user.id}`).setLabel('الصفحة التالية').setStyle(buttonstyle.Secondary).setDisabled(page === pages),
    ));
    return payload;
  }
  remember(id) {
    if (this.seen.has(id)) return false;
    const now = Date.now();
    if (this.seen.size >= 10000) for (const [key, expires] of this.seen) if (expires < now) this.seen.delete(key);
    if (this.seen.size >= 10000) throw new usererror('اللوحة مشغولة حاليًا. حاول بعد قليل.');
    this.seen.set(id, now + 900000);
    return true;
  }
  async handle(interaction) {
    if (!interaction.customId?.startsWith('pm:') || !interaction.guild || this.app.closing) return;
    let deferred = false;
    const key = `${interaction.guildId}:${interaction.user.id}`;
    try {
      if (!this.remember(interaction.id)) return;
      const resolved = this.resolve(interaction);
      if (this.inflight.has(key)) throw new usererror('طلبك السابق ما زال قيد التنفيذ.');
      const opening = forms[resolved.action] && resolved.kind !== 'form';
      this.cooldowns.take(`${key}:${opening ? 'open' : 'execute'}`, opening ? 1000 : resolved.action === 'play' ? 2500 : 1000);
      this.inflight.add(key);
      try {
        if (forms[resolved.action] && resolved.kind !== 'form') {
          await this.context(interaction, resolved);
          await interaction.showModal(panelmodal(resolved.action, resolved.session, interaction.user.id));
          return;
        }
        await interaction.deferReply({ flags: messageflags.Ephemeral });
        deferred = true;
        await this.app.locks.run(interaction.guildId, async () => {
          if (this.app.closing) throw new usererror('البوت قيد الإغلاق.');
          const current = this.resolve(interaction);
          const context = await this.context(interaction, current, true);
          if (this.app.music.sessions.get(interaction.guildId) !== current.session) throw new usererror('تغيرت جلسة اللوحة أثناء الطلب. افتح اللوحة الحالية.');
          const { action, command } = current;
          if (views.has(action)) {
            const count = context.player.queue.size;
            const pages = Math.max(1, Math.ceil(count / 10));
            context.args = [String(Math.min(pages, Number(current.args[0] ?? 1)))];
          }
          if (context.args.length < (command.minargs ?? 0) || context.args.length > (command.maxargs ?? Infinity)) throw new usererror('البيانات غير مكتملة. افتح النموذج مجددًا.');
          const output = await command.execute(context);
          const payload = views.has(action) ? this.pagination(current, context, output) : noticepanel('POWER MUSIC', output ?? 'تم تحديث المشغّل.');
          await interaction.editReply(payload);
          const player = this.app.music.player(interaction.guildId);
          if (player) { this.app.music.refresh(player); await this.app.music.reevaluate(player); }
        });
      } finally { this.inflight.delete(key); }
    } catch (error) {
      if (!(error instanceof usererror)) logerror(this.app.logger, error, 'panel interaction', interaction.guildId);
      const payload = noticepanel('تعذّر تنفيذ الطلب', publicerror(error), true);
      try {
        if (deferred) await interaction.editReply(payload);
        else if (!interaction.replied && !interaction.deferred) await interaction.reply({ ...payload, flags: messageflags.Ephemeral | messageflags.IsComponentsV2 });
      } catch (failure) { logerror(this.app.logger, failure, 'expired panel interaction', interaction.guildId); }
    }
  }
  close() { this.cooldowns.clear(); this.inflight.clear(); this.seen.clear(); }
}
