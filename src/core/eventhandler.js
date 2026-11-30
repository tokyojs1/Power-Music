import { readdir } from 'node:fs/promises';
import { logerror } from '../utils/errors.js';
// Copyright (c) 2026 Power Development
export async function loadevents(app, type, target) {
  const directory = new URL(`../events/${type}/`, import.meta.url);
  const registrations = [];
  for (const file of (await readdir(directory)).filter(file => file.endsWith('.js')).sort()) {
    const { default: events } = await import(new URL(file, directory));
    for (const event of events) {
      const listener = (...args) => Promise.resolve().then(() => event.execute(app, ...args)).catch(error => logerror(app.logger, error, event.name));
      target[event.once ? 'once' : 'on'](event.name, listener);
      registrations.push([event.name, listener]);
    }
  }
  return () => { for (const [name, listener] of registrations) target.off(name, listener); };
}
