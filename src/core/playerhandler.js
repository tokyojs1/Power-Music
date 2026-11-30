import { usererror } from '../utils/errors.js';
// Copyright (c) 2026 Power Development
export class playerhandler {
  constructor() { this.locks = new Map(); this.counts = new Map(); }
  async run(guildid, operation) {
    if ((this.counts.get(guildid) ?? 0) >= 20) throw new usererror('هناك طلبات موسيقى كثيرة قيد التنفيذ. حاول مجددًا بعد قليل.');
    this.counts.set(guildid, (this.counts.get(guildid) ?? 0) + 1);
    const previous = this.locks.get(guildid) ?? Promise.resolve();
    const work = previous.catch(() => {}).then(operation);
    this.locks.set(guildid, work);
    try { return await work; } finally {
      const count = this.counts.get(guildid) - 1;
      if (count) this.counts.set(guildid, count); else this.counts.delete(guildid);
      if (this.locks.get(guildid) === work) this.locks.delete(guildid);
    }
  }
  async close() { await Promise.allSettled(this.locks.values()); }
}
