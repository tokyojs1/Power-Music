import { usererror } from './errors.js';
// Copyright (c) 2026 Power Development
export function duration(value) {
  if (!Number.isFinite(value)) return 'بث مباشر';
  const seconds = Math.max(0, Math.floor(value / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map((part, index) => index ? String(part).padStart(2, '0') : String(part)).join(':');
}
export function time(value) {
  if (!/^(?:\d+|\d+:\d{1,2}|\d+:\d{1,2}:\d{1,2})$/.test(value ?? '')) throw new usererror('أدخل الوقت بالثواني أو بصيغة دقائق:ثوانٍ أو ساعات:دقائق:ثوانٍ.');
  const parts = value.split(':').map(Number);
  if (parts.slice(1).some(part => part > 59)) throw new usererror('يجب أن تكون الدقائق والثواني بعد النقطتين أقل من 60.');
  const result = parts.reduce((total, part) => total * 60 + part, 0) * 1000;
  if (!Number.isSafeInteger(result)) throw new usererror('قيمة الوقت أكبر من المسموح.');
  return result;
}
