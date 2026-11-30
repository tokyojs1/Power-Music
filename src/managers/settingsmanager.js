import { guildsettings } from '../storage/guildsettings.js';
import { prefix } from '../utils/validators.js';
// Copyright (c) 2026 Power Development
export class settingsmanager {
  constructor(config) { this.config = config; this.store = new guildsettings(config.storage); this.cache = new Map(); this.pending = new Map(); }
  valid(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid stored settings');
    const result = { prefix: this.config.prefix, volume: this.config.defaultvolume, always: false, autoplay: false, ...value };
    prefix(result.prefix);
    if (!Number.isInteger(result.volume) || result.volume < 0 || result.volume > this.config.maxvolume || typeof result.always !== 'boolean' || typeof result.autoplay !== 'boolean') throw new Error('Invalid stored settings');
    return Object.freeze({ prefix: result.prefix, volume: result.volume, always: result.always, autoplay: result.autoplay });
  }
  async get(guildid) {
    if (this.cache.has(guildid)) return this.cache.get(guildid);
    const value = this.valid(await this.store.read(guildid));
    if (this.cache.has(guildid)) return this.cache.get(guildid);
    if (this.cache.size >= 10000) this.cache.delete(this.cache.keys().next().value);
    this.cache.set(guildid, value);
    return value;
  }
  async set(guildid, patch) {
    const previous = this.pending.get(guildid) ?? Promise.resolve();
    const work = previous.catch(() => {}).then(async () => {
      const value = this.valid({ ...await this.get(guildid), ...patch });
      await this.store.write(guildid, value);
      this.cache.set(guildid, value);
      return value;
    });
    this.pending.set(guildid, work);
    try { return await work; } finally { if (this.pending.get(guildid) === work) this.pending.delete(guildid); }
  }
  async close() { await Promise.allSettled(this.pending.values()); }
}
