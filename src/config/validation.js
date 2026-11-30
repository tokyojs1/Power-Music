import { isIP as isip } from 'node:net';
import { prefix } from '../utils/validators.js';
// Copyright (c) 2026 Power Development
function integer(env, key, fallback, min, max) {
  const raw = env[key] ?? String(fallback);
  if (!/^\d+$/.test(raw)) throw new Error(`Invalid ${key}`);
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new Error(`Invalid ${key}`);
  return value;
}
function boolean(value = 'false') {
  if (!['true', 'false'].includes(value)) throw new Error('Boolean configuration must be true or false');
  return value === 'true';
}
function serverhost(value) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('أدخل عنوان خادم Lavalink في LAVALINK_HOST.');
  const host = value.trim().replace(/^\[([^\]]+)\]$/, '$1');
  if (!/^[a-zA-Z0-9.:-]+$/.test(host) || host.includes(':') && isip(host) !== 6) throw new Error('عنوان Lavalink غير صالح. أدخل اسم المضيف أو IP فقط دون بروتوكول أو منفذ أو مسار.');
  let normalized;
  try { normalized = new URL(`http://${isip(host) === 6 ? `[${host}]` : host}/`).hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '').toLowerCase(); }
  catch { throw new Error('عنوان خادم Lavalink غير صالح.'); }
  if (!isip(normalized) && (normalized.length > 253 || normalized.split('.').some(label => !/^(?!-)[a-z0-9-]{1,63}(?<!-)$/.test(label)))) throw new Error('اسم مضيف Lavalink غير صالح.');
  if (!normalized || /^(?:0)\./.test(normalized) || ['::', '::ffff:0:0'].includes(normalized)) throw new Error('استخدم عنوان اتصال محددًا مثل 127.0.0.1 أو عنوان السيرفر؛ عنوان الاستماع العام غير صالح كوجهة اتصال.');
  return normalized;
}
function node(value) {
  if (!value || typeof value.id !== 'string' || !/^[a-z0-9_-]{1,40}$/.test(value.id) || typeof value.password !== 'string' || !value.password.trim() || /[\r\n]/.test(value.password) || !Number.isInteger(value.port) || value.port < 1 || value.port > 65535 || typeof value.secure !== 'boolean') throw new Error('إعدادات خادم Lavalink غير صالحة. تحقّق من المعرّف والمنفذ وكلمة المرور وTLS.');
  return { id: value.id, host: serverhost(value.host), port: value.port, password: value.password, secure: value.secure };
}
export function validate(env) {
  for (const key of ['DISCORD_TOKEN', 'CLIENT_ID']) if (!env[key]?.trim()) throw new Error(`Missing ${key}`);
  for (const key of ['CLIENT_ID']) if (!/^\d{17,20}$/.test(env[key])) throw new Error(`Invalid ${key}`);
  if (/\s/.test(env.DISCORD_TOKEN)) throw new Error('Invalid DISCORD_TOKEN');
  for (const key of ['LAVALINK_HOST', 'LAVALINK_PORT', 'LAVALINK_PASSWORD']) if (!env[key]?.trim()) throw new Error(`إعداد الاتصال ${key} مطلوب في ملف .env.`);
  const maxvolume = integer(env, 'MAX_VOLUME', 100, 1, 100);
  const maxqueue = integer(env, 'MAX_QUEUE_SIZE', 500, 1, 5000);
  let extra;
  try { extra = JSON.parse(env.LAVALINK_NODES ?? '[]'); } catch { throw new Error('Invalid LAVALINK_NODES JSON'); }
  if (!Array.isArray(extra) || extra.length > 10) throw new Error('Invalid LAVALINK_NODES list');
  const nodes = [node({ id: 'main', host: env.LAVALINK_HOST, port: integer(env, 'LAVALINK_PORT', undefined, 1, 65535), password: env.LAVALINK_PASSWORD, secure: boolean(env.LAVALINK_SECURE ?? 'true') }), ...extra.map(node)];
  if (new Set(nodes.map(item => item.id)).size !== nodes.length) throw new Error('Duplicate node IDs');
  const loglevel = env.LOG_LEVEL ?? 'info';
  if (!['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'].includes(loglevel)) throw new Error('Invalid LOG_LEVEL');
  const source = env.YOUTUBE_SEARCH_SOURCE ?? 'ytmsearch';
  if (!['ytsearch', 'ytmsearch'].includes(source)) throw new Error('Invalid YOUTUBE_SEARCH_SOURCE');
  return Object.freeze({ token: env.DISCORD_TOKEN, clientid: env.CLIENT_ID, prefix: prefix(env.PREFIX ?? '!'), nodes, maxvolume, defaultvolume: integer(env, 'DEFAULT_VOLUME', 80, 0, maxvolume), maxqueue, maxplaylist: integer(env, 'MAX_PLAYLIST_SIZE', 100, 1, maxqueue), inactivity: integer(env, 'INACTIVITY_TIMEOUT', 120000, 1000, 86400000), loglevel, source, storage: env.STORAGE_PATH ?? './data/guilds' });
}
