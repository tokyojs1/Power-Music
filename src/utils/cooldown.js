import { usererror } from './errors.js';
// Copyright (c) 2026 Power Development
export class cooldown {
  constructor() { this.entries = new Map(); }
  take(key, delay = 1500) {
    const now = Date.now();
    const until = this.entries.get(key) ?? 0;
    if (until > now) throw new usererror(`انتظر ${((until - now) / 1000).toFixed(1)} ثانية قبل المحاولة.`);
    if (this.entries.size >= 10000) for (const [entry, expires] of this.entries) { if (expires <= now) this.entries.delete(entry); }
    if (this.entries.size >= 10000) throw new usererror('البوت مشغول حاليًا. حاول مجددًا بعد قليل.');
    this.entries.set(key, now + delay);
  }
  clear() { this.entries.clear(); }
}
