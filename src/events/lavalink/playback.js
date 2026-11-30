import { logerror } from '../../utils/errors.js';
// Copyright (c) 2026 Power Development
export default [
  { name: 'trackStart', async execute(app, { player, track }) {
    app.music.session(player).recent = track;
    app.music.refresh(player);
    await app.music.reevaluate(player);
  } },
  { name: 'trackEnd', execute(app, { player }) { app.music.refresh(player); } },
  { name: 'queueEnd', execute(app, { player }) {
    app.music.refresh(player);
    return app.locks.run(player.guildId, async () => {
      if (app.music.player(player.guildId) !== player || player.currentTrack || player.queue.size) return;
      const settings = await app.settings.get(player.guildId);
      if (!settings.always) await player.destroy();
    });
  } },
  { name: 'playerDestroy', execute(app, { player }) { app.music.cleanup(player.guildId); } },
  { name: 'trackException', execute(app, { player }) { return app.music.notice(player, 'تعذّر تشغيل المقطع من يوتيوب. قد يكون الخادم محظورًا أو غير قادر على تشغيل هذا الفيديو.'); } },
  { name: 'trackStuck', execute(app, { player }) { return app.music.notice(player, 'توقف المقطع عن إرسال الصوت. يحاول البوت تشغيل المقطع التالي.'); } },
  { name: 'playbackFailureLimit', async execute(app, { player, limitReached: reached }) {
    if (!reached) return;
    await app.music.notice(player, 'توقف التشغيل بعد أخطاء متكررة. تحقّق من إضافة يوتيوب قبل المحاولة مجددًا.');
    app.music.arm(player);
  } },
  { name: 'voiceClosed', execute(app, { player }) { app.music.arm(player); return app.music.notice(player, 'انقطع الاتصال الصوتي. انتظر إعادة الاتصال، ثم افتح اللوحة مجددًا عند الحاجة.'); } },
  ...['nodeError', 'playerError', 'clientError'].map(name => ({ name, async execute(app, { error, player }) {
    logerror(app.logger, error, name, player?.guildId);
    if (player) { await app.music.notice(player, 'تعذّر على خادم الموسيقى إكمال العملية. حاول مجددًا بعد قليل.'); app.music.arm(player); }
  } })),
  ...['nodeConnect', 'nodeDisconnect', 'nodeReconnect'].map(name => ({ name, execute(app, { node, attempt }) { app.logger.info({ node: node.id, attempt, event: name }, 'Music node status changed'); } })),
];
