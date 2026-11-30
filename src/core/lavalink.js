import { PowerLavalink as powerlavalink, DiscordJSAdapter as discordjsadapter } from 'power-lavalink';
// Copyright (c) 2026 Power Development
export function createlavalink(app) {
  return new powerlavalink({
    userId: app.client.user.id,
    clientName: 'power-music/1.1.1',
    nodes: app.config.nodes,
    adapter: new discordjsadapter((guildid, payload) => {
      const guild = app.client.guilds.cache.get(guildid);
      if (!guild) throw new Error('Guild unavailable');
      guild.shard.send(payload);
    }),
    retry: { maxAttempts: 3, baseDelay: 500, maxDelay: 3000 },
    reconnect: { maxAttempts: 8, baseDelay: 1000, maxDelay: 30000, heartbeatInterval: 15000, heartbeatTimeout: 10000, connectTimeout: 10000 },
    requestTimeout: 10000,
    logger: app.logger,
    logging: { level: app.config.loglevel === 'fatal' ? 'error' : app.config.loglevel },
    session: { resuming: true, timeout: 60 },
    nodeSelection: { strategy: 'least-load' },
    failover: { enabled: true, concurrency: 4 },
    validation: { enabled: true, sourceAliases: { ytsearch: 'youtube', ytmsearch: 'youtube' } },
    metrics: true,
    cache: { enabled: true, ttl: 15000, maxSize: 200 },
    player: { autoResume: false, autoDestroy: false, historyLimit: 50, maxQueueSize: app.config.maxqueue, maxPendingCommands: 20, failurePolicy: { onStuck: 'skip', onException: 'skip', maxConsecutiveFailures: 3 }, autoplay: player => app.music.recommend(player) },
  });
}
