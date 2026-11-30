import config from './config/config.js';
import { createclient } from './core/client.js';
import { createlogger } from './utils/logger.js';
import { settingsmanager } from './managers/settingsmanager.js';
import { musicmanager } from './managers/musicmanager.js';
import { playerhandler } from './core/playerhandler.js';
import { panelhandler } from './core/panelhandler.js';
import { commandhandler } from './core/commandhandler.js';
import { loadevents } from './core/eventhandler.js';
import { installshutdown } from './core/shutdown.js';
import { logerror } from './utils/errors.js';
// Copyright (c) 2026 Power Development
const app = { config, client: createclient(), logger: createlogger(config), settings: new settingsmanager(config), locks: new playerhandler(), closing: false, lavalink: null };
app.music = new musicmanager(app);
app.commands = new commandhandler(app);
app.panel = new panelhandler(app);
installshutdown(app);
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => { void app.shutdown(signal); });
process.once('unhandledRejection', error => { logerror(app.logger, error, 'unhandled rejection'); void app.shutdown('fatal asynchronous failure', 1); });
process.once('uncaughtException', error => { logerror(app.logger, error, 'uncaught exception'); void app.shutdown('fatal process failure', 1); });
try {
  await app.commands.load();
  app.removediscord = await loadevents(app, 'discord', app.client);
  await app.client.login(config.token);
} catch (error) {
  logerror(app.logger, error, 'startup');
  await app.shutdown('startup failed', 1);
}
// Power Development - All Rights Reserved


