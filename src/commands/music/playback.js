import { number } from '../../utils/validators.js';
import { usererror } from '../../utils/errors.js';
// Copyright (c) 2026 Power Development
function control(name, description, execute, extra = {}) { return { name, description, voice: true, player: true, maxargs: 0, execute, ...extra }; }
function current(context) { if (!context.player.currentTrack) throw new usererror('لا يوجد مقطع قيد التشغيل.'); return context.player; }
async function openpanel(context) {
  const player = await context.app.music.ensure(context);
  context.app.music.session(player).signature = null;
  context.app.music.refresh(player);
  return 'لوحة الموسيقى موجودة في شات الروم الصوتي.';
}
export default [
  { name: 'play', description: 'إضافة مقطع أو قائمة تشغيل من يوتيوب.', usage: '<query>', minargs: 1, voice: true, cooldown: 2500, execute: context => context.app.music.play(context, context.args.join(' ')) },
  control('join', 'دخول الروم الصوتي وفتح لوحة الموسيقى.', openpanel, { player: false }),
  control('panel', 'فتح لوحة الموسيقى في شات الروم الصوتي.', openpanel, { player: false }),
  control('pause', 'إيقاف المقطع مؤقتًا.', async context => { const player = current(context); if (player.paused) throw new usererror('المقطع متوقف مؤقتًا بالفعل.'); await player.pause(); return 'تم الإيقاف المؤقت.'; }),
  control('resume', 'استئناف تشغيل المقطع.', async context => { const player = current(context); if (!player.paused) throw new usererror('المقطع يعمل بالفعل.'); await player.resume(); return 'تم استئناف التشغيل.'; }),
  control('skip', 'تخطي المقطع الحالي.', async context => { await current(context).skip(); return 'تم تخطي المقطع.'; }),
  control('stop', 'إيقاف التشغيل ومسح القائمة.', async context => { context.player.queue.clear(); await context.player.stop(); context.app.music.arm(context.player); return 'تم إيقاف التشغيل ومسح القائمة.'; }),
  control('volume', 'تغيير مستوى الصوت.', async context => { const volume = number(context.args[0], 0, context.app.config.maxvolume, true); await context.player.setVolume(volume); await context.app.settings.set(context.guild.id, { volume }); return `الصوت: ${volume}٪.`; }, { usage: '<number>', minargs: 1, maxargs: 1 }),
];
