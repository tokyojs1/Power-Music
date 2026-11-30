// Copyright (c) 2026 Power Development
export function usage(value = '') {
  return value.replaceAll('<query>', '<اسم أو رابط>').replaceAll('<number>', '<رقم>').replaceAll('[page]', '[صفحة]').replaceAll('[command]', '[أمر]');
}
