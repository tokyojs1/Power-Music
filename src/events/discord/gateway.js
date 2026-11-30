import { createlavalink } from '../../core/lavalink.js';
import { loadevents } from '../../core/eventhandler.js';
import { logerror } from '../../utils/errors.js';
// Copyright (c) 2026 Power Development
export default [
  { name: 'clientReady', once: true, async execute(app) {
    if (app.client.user.id !== app.config.clientid) { await app.shutdown('client ID mismatch', 1); return; }
    if (app.lavalink || app.closing) return;
    app.lavalink = createlavalink(app);
    app.removelavalink = await loadevents(app, 'lavalink', app.lavalink);
    try { await app.lavalink.connect(); app.logger.info('POWER MUSIC is ready'); }
    catch (error) { logerror(app.logger, error, 'node startup'); app.logger.warn('Discord connected; music nodes unavailable. Check the standalone Lavalink service.'); }
  } },
  { name: 'raw', execute(app, packet) { if (app.lavalink && !app.closing && ['VOICE_STATE_UPDATE', 'VOICE_SERVER_UPDATE'].includes(packet.t)) return app.lavalink.handleVoiceUpdate(packet); } },
  { name: 'messageCreate', execute(app, message) { return app.commands.handle(message); } },
  { name: 'interactionCreate', execute(app, interaction) { if (interaction.isButton() || interaction.isModalSubmit()) return app.panel.handle(interaction); } },
  { name: 'voiceStateUpdate', async execute(app, previous, current) {
    const player = app.music.player(current.guild.id);
    if (!player || app.closing) return;
    if (current.id === app.client.user?.id && !current.channelId) {
      return app.locks.run(current.guild.id, async () => { if (app.music.player(current.guild.id) === player) await player.destroy(); });
    }
    if (current.id === app.client.user?.id && current.channelId) { player.voiceChannelId = current.channelId; player.textChannelId = current.channelId; await app.music.relocate(player); }
    if ([previous.channelId, current.channelId].includes(player.voiceChannelId)) await app.music.reevaluate(player);
  } },
  { name: 'channelDelete', execute(app, channel) {
    const player = app.music.player(channel.guild?.id);
    if (player && [player.voiceChannelId, player.textChannelId].includes(channel.id)) return app.locks.run(player.guildId, () => player.destroy());
  } },
  { name: 'guildDelete', execute(app, guild) {
    const player = app.music.player(guild.id);
    app.settings.cache.delete(guild.id);
    if (player) return app.locks.run(guild.id, () => player.destroy());
  } },
  { name: 'error', execute(app, error) { logerror(app.logger, error, 'discord'); } },
  { name: 'shardError', execute(app, error) { logerror(app.logger, error, 'discord shard'); } },
  { name: 'shardDisconnect', execute(app, event, shardid) { app.logger.warn({ shardid, code: event.code }, 'Discord shard disconnected'); } },
  { name: 'shardReconnecting', execute(app, shardid) { app.logger.info({ shardid }, 'Discord shard reconnecting'); } },
];
