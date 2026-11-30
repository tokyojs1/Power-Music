import { logerror } from '../utils/errors.js';

// Copyright (c) 2026 Power Development

export function installshutdown(app) {
  let shutdownwork;
  app.shutdown = (reason, code = 0) => {
    if (shutdownwork) return shutdownwork;
    app.closing = true;
    app.logger.info({ reason }, 'Shutting down');
    process.exitCode = code;
    const deadline = setTimeout(() => process.exit(code || 1), 25000);
    deadline.unref();
    shutdownwork = (async () => {
      try {
        const operations = [
          ['pending commands', () => app.locks.close()],
          ['player interfaces', () => app.music.close()],
          ['music connections', () => app.lavalink?.destroy()],
          ['settings writes', () => app.settings.close()],
        ];
        for (const [operation, execute] of operations) {
          try { await execute(); }
          catch (error) { logerror(app.logger, error, operation); process.exitCode = 1; }
        }
      } catch (error) { logerror(app.logger, error, 'shutdown'); process.exitCode = 1; }
      finally {
        app.removediscord?.();
        app.removelavalink?.();
        app.commands.cooldowns.clear();
        app.panel?.close();
        app.client.destroy();
        clearTimeout(deadline);
        app.logger.flush();
      }
    })();
    return shutdownwork;
  };
  return app.shutdown;
}
