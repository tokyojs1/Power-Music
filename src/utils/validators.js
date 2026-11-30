import { usererror } from './errors.js';
// Copyright (c) 2026 Power Development
const hosts = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'www.youtu.be']);
const video = /^[a-zA-Z0-9_-]{11}$/;
const playlist = /^[a-zA-Z0-9_-]{10,150}$/;
export function input(value) {
  const query = value.trim();
  if (!query || query.length > 500 || /[\u0000-\u001f]/u.test(query)) throw new usererror('أدخل اسمًا أو رابطًا بطول من 1 إلى 500 حرف.');
  if (!/^https?:\/\//i.test(query)) {
    if (/^[\w+.-]+:/.test(query) || /(?:\w+\.)+[a-z]{2,}(?:\/|$)/i.test(query) || query.startsWith('//')) throw new usererror('يُسمح بروابط يوتيوب الآمنة HTTPS أو كلمات البحث فقط.');
    return query;
  }
  let url;
  try { url = new URL(query); } catch { throw new usererror('رابط يوتيوب غير صالح.'); }
  if (url.protocol !== 'https:' || !hosts.has(url.hostname) || url.username || url.password || url.port || url.hash) throw new usererror('استخدم رابط يوتيوب صالحًا يبدأ بـ HTTPS.');
  const parts = url.pathname.split('/').filter(Boolean);
  const id = url.hostname.endsWith('youtu.be') ? (parts.length === 1 ? parts[0] : null) : ['shorts', 'live', 'embed'].includes(parts[0]) && parts.length === 2 ? parts[1] : url.pathname === '/watch' ? url.searchParams.get('v') : null;
  const list = url.searchParams.get('list');
  if (id && !video.test(id) || list && !playlist.test(list)) throw new usererror('معرّف الفيديو أو قائمة التشغيل غير صالح.');
  if (list && (id || url.pathname === '/playlist')) return `https://www.youtube.com/playlist?list=${list}`;
  if (id) return `https://www.youtube.com/watch?v=${id}`;
  throw new usererror('استخدم رابط فيديو أو شورتس أو يوتيوب ميوزك أو قائمة تشغيل.');
}
export function youtube(track) {
  if (track?.info?.sourceName?.toLowerCase() !== 'youtube' || !video.test(track.info.identifier)) return false;
  try { return input(track.info.uri).startsWith('https://www.youtube.com/'); } catch { return false; }
}
export function number(value, min, max, integer = false) {
  if (typeof value !== 'string' || !/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)) throw new usererror(`أدخل رقمًا من ${min} إلى ${max}.`);
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max || integer && !Number.isInteger(parsed)) throw new usererror(`أدخل ${integer ? 'عددًا صحيحًا' : 'رقمًا'} من ${min} إلى ${max}.`);
  return parsed;
}
export function prefix(value) {
  if (typeof value !== 'string' || !value.length || value.length > 5 || /[\s\p{C}]/u.test(value) || value.includes('@') || value.includes('`')) throw new usererror('يجب أن تكون البادئة من 1 إلى 5 رموز ظاهرة دون مسافات أو @ أو علامة الاقتباس الخلفية.');
  return value;
}
export function toggle(value) {
  if (!['on', 'off'].includes(value)) throw new usererror('استخدم on للتفعيل أو off للإيقاف.');
  return value === 'on';
}
