import { number } from '../../utils/validators.js';
import { duration } from '../../utils/duration.js';
import { title } from '../../components/playerembeds.js';
// Copyright (c) 2026 Power Development
export default [{ name: 'queue', description: 'عرض المقاطع القادمة.', usage: '[page]', maxargs: 1, player: true, execute(context) {
  const tracks = context.player.queue.upcoming;
  const pages = Math.max(1, Math.ceil(tracks.length / 10));
  const page = number(context.args[0] ?? '1', 1, pages, true);
  return `${tracks.slice((page - 1) * 10, page * 10).map((track, index) => `${(page - 1) * 10 + index + 1}. **${title(track)}** • ${track.info.isStream ? 'بث مباشر' : duration(track.info.length)}`).join('\n') || 'القائمة فارغة.'}\n\nالصفحة ${page}/${pages} • ${tracks.length} مقطعًا`;
} }];
