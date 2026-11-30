import { randomBytes as randombytes } from 'node:crypto';
import { Track as tracktype } from 'power-lavalink';
import { input, youtube } from '../utils/validators.js';
import { usererror, logerror } from '../utils/errors.js';
import { embed, title } from '../components/playerembeds.js';
import { playerpanel, noticepanel } from '../components/playerpanel.js';
import { authorize, textpermissions } from '../utils/permissions.js';
// Copyright (c) 2026 Power Development
export class musicmanager {
  constructor(app) { this.app = app; this.sessions = new Map(); this.cleanups = new Set(); }
  player(guildid) { return this.app.lavalink?.players.get(guildid); }
  session(player) {
    let session = this.sessions.get(player.guildId);
    if (!session || session.player !== player) {
      if (session) this.cleanup(player.guildId);
      session = { player, token: randombytes(8).toString('hex'), message: null, timer: null, idle: null, updating: false, dirty: false, lastsending: 0, signature: null, recent: null, notice: 0 };
      this.sessions.set(player.guildId, session);
    }
    return session;
  }
  async ensure(context) {
    const voice = context.member.voice.channel;
    if (!voice?.isTextBased() || !textpermissions(voice, context.guild)) throw new usererror('يحتاج البوت إلى عرض الروم وإرسال الرسائل وتضمين الروابط في شات الروم الصوتي لإنشاء اللوحة.');
    let player = this.player(context.guild.id);
    if (player) {
      if (!player.voiceConnected) throw new usererror('المشغّل يعيد الاتصال الصوتي. انتظر قليلًا ثم حاول مجددًا.');
      return player;
    }
    if (!this.app.lavalink?.nodes.all().some(node => node.ready)) throw new usererror('لا يوجد خادم موسيقى متاح حاليًا. حاول مجددًا بعد قليل.');
    player = await this.app.lavalink.createPlayer({ guildId: context.guild.id, voiceChannelId: context.member.voice.channel.id, textChannelId: voice.id, volume: context.settings.volume });
    this.session(player);
    try {
      await player.waitForVoice(15000);
      player.queue.autoplay = context.settings.autoplay;
      this.arm(player);
      return player;
    } catch (error) {
      await player.destroy().catch(cleanup => logerror(this.app.logger, cleanup, 'voice cleanup', player.guildId));
      throw error;
    }
  }
  async play(context, query) {
    const normalized = input(query);
    if (!this.app.lavalink) throw new usererror('مدير الموسيقى قيد التهيئة. حاول بعد قليل.');
    const current = this.player(context.guild.id);
    const result = await this.app.lavalink.search(normalized, { source: this.app.config.source, ...(current ? { nodeId: current.node.id } : {}), signal: AbortSignal.timeout(20000) });
    authorize(context, { voice: true });
    if (result.loadType === 'error') throw new usererror('تعذّر تحميل المقطع من يوتيوب. قد يكون خاصًا أو محذوفًا أو مقيّدًا، أو لا تدعمه إعدادات الإضافة الحالية.');
    if (!result.tracks.length) throw new usererror('لم يتم العثور على نتائج قابلة للتشغيل من يوتيوب.');
    const candidates = result.loadType === 'playlist' ? result.tracks : result.tracks.slice(0, 1);
    if (candidates.some(track => !youtube(track))) throw new usererror('أعاد الخادم مصدرًا غير مدعوم. لم تُضف أي مقاطع إلى القائمة.');
    if (candidates.length > this.app.config.maxplaylist) throw new usererror(`تتجاوز هذه القائمة الحد المسموح وهو ${this.app.config.maxplaylist} مقطعًا. استخدم قائمة أصغر.`);
    if ((current?.queue.size ?? 0) + candidates.length > this.app.config.maxqueue) throw new usererror(`الحد الأقصى لقائمة الانتظار هو ${this.app.config.maxqueue} مقطعًا.`);
    const tracks = [];
    for (let index = 0; index < candidates.length; index++) {
      tracks.push(new tracktype({ ...candidates[index].toJSON(), userData: { requester: context.user.id } }));
      if (index && index % 50 === 0) await new Promise(resolve => setImmediate(resolve));
    }
    const player = await this.ensure(context);
    player.queue.add(tracks);
    this.cancelidle(player);
    try { if (!player.currentTrack) await player.play(); }
    catch (error) { this.arm(player); throw error; }
    this.refresh(player);
    return result.loadType === 'playlist' ? `تمت إضافة ${tracks.length} مقطعًا من يوتيوب إلى قائمة الانتظار.` : `تمت إضافة **${title(tracks[0])}** إلى قائمة الانتظار.`;
  }
  async recommend(player) {
    const session = this.session(player);
    const track = session.recent ?? player.queue.history.at(-1);
    if (!track || !youtube(track)) return null;
    try {
      const result = await this.app.lavalink.search(`https://www.youtube.com/watch?v=${track.info.identifier}&list=RD${track.info.identifier}`, { nodeId: player.node.id, signal: AbortSignal.timeout(15000) });
      if (result.loadType !== 'playlist') throw new usererror('اقتراحات ميكس يوتيوب غير متاحة على هذا الخادم.');
      const seen = new Set(player.queue.history.map(item => item.info.identifier));
      seen.add(track.info.identifier);
      const next = result.tracks.find(item => youtube(item) && !seen.has(item.info.identifier));
      if (!next) throw new usererror('لم يُرجع ميكس يوتيوب اقتراحات جديدة قابلة للتشغيل.');
      return new tracktype({ ...next.toJSON(), userData: { requester: 'autoplay' } });
    } catch (error) {
      logerror(this.app.logger, error, 'youtube mix', player.guildId);
      await this.notice(player, 'التشغيل التلقائي غير متاح: لم يستطع الخادم توفير اقتراح جديد من ميكس يوتيوب.');
      return null;
    }
  }
  async relocate(player) {
    const session = this.sessions.get(player.guildId);
    if (session?.message && session.message.channelId !== player.textChannelId) {
      await this.cleanup(player.guildId);
      this.session(player).recent = player.currentTrack;
    }
    this.refresh(player);
  }
  cancelidle(player) { const session = this.session(player); clearTimeout(session.idle); session.idle = null; }
  arm(player) {
    const session = this.session(player);
    clearTimeout(session.idle);
    session.idle = setTimeout(() => {
      session.idle = null;
      this.app.locks.run(player.guildId, async () => {
        if (this.player(player.guildId) !== player) return;
        const settings = await this.app.settings.get(player.guildId);
        if (settings.always) return;
        const channel = this.app.client.guilds.cache.get(player.guildId)?.channels.cache.get(player.voiceChannelId);
        const empty = !channel?.members?.some(member => !member.user.bot);
        if (!player.currentTrack || player.paused || empty) await player.destroy();
      }).catch(error => logerror(this.app.logger, error, 'idle cleanup', player.guildId));
    }, this.app.config.inactivity);
    session.idle.unref();
  }
  async reevaluate(player) {
    const settings = await this.app.settings.get(player.guildId);
    if (settings.always) { this.cancelidle(player); return; }
    const channel = this.app.client.guilds.cache.get(player.guildId)?.channels.cache.get(player.voiceChannelId);
    if (!player.currentTrack || player.paused || !channel?.members?.some(member => !member.user.bot)) this.arm(player);
    else this.cancelidle(player);
  }
  refresh(player) {
    if (player.state === 'destroyed' || this.app.closing) return;
    const session = this.session(player);
    session.dirty = true;
    if (session.timer || session.updating) return;
    const delay = Math.max(300, 2000 - (Date.now() - session.lastsending));
    session.timer = setTimeout(() => {
      session.timer = null;
      this.update(player, session).catch(error => logerror(this.app.logger, error, 'player interface', player.guildId));
    }, delay);
    session.timer.unref();
  }
  async update(player, session) {
    if (this.sessions.get(player.guildId) !== session || player.state === 'destroyed' || this.app.closing) return;
    session.updating = true;
    session.dirty = false;
    try {
      const channel = await this.app.client.channels.fetch(player.textChannelId).catch(error => { logerror(this.app.logger, error, 'player channel', player.guildId); return null; });
      if (this.sessions.get(player.guildId) !== session || this.app.closing || !channel?.isTextBased() || !textpermissions(channel, channel.guild)) return;
      const settings = await this.app.settings.get(player.guildId);
      if (this.sessions.get(player.guildId) !== session || player.state === 'destroyed') return;
      const payload = playerpanel(player, session.token, settings);
      const signature = JSON.stringify(payload.components.map(component => component.toJSON()));
      if (session.message && signature === session.signature) return;
      session.lastsending = Date.now();
      if (session.message) {
        try { await session.message.edit(payload); }
        catch (error) { if (error.code === 10008) session.message = null; else throw error; }
      }
      if (!session.message && this.sessions.get(player.guildId) === session) session.message = await channel.send(payload);
      if (this.sessions.get(player.guildId) !== session && session.message) await session.message.edit(noticepanel('POWER MUSIC', 'انتهت جلسة هذه اللوحة.'));
      session.signature = signature;
    } finally {
      session.updating = false;
      if (session.dirty && this.sessions.get(player.guildId) === session) this.refresh(player);
    }
  }
  async notice(player, text) {
    const session = this.session(player);
    if (Date.now() - session.notice < 10000) return;
    session.notice = Date.now();
    const channel = this.app.client.channels.cache.get(player.textChannelId);
    if (channel?.isTextBased() && textpermissions(channel, channel.guild)) await channel.send({ embeds: [embed('POWER MUSIC', text, true)], allowedMentions: { parse: [] } }).catch(error => logerror(this.app.logger, error, 'music notice', player.guildId));
  }
  cleanup(guildid) {
    const session = this.sessions.get(guildid);
    if (!session) return;
    clearTimeout(session.timer);
    clearTimeout(session.idle);
    this.sessions.delete(guildid);
    if (!session.message) return;
    const work = session.message.edit(noticepanel('POWER MUSIC', 'تم فصل المشغّل. استخدم join أو panel لفتح لوحة جديدة.')).catch(error => { if (error.code !== 10008) logerror(this.app.logger, error, 'interface cleanup', guildid); });
    this.cleanups.add(work);
    work.finally(() => this.cleanups.delete(work));
    return work;
  }
  async close() {
    for (const guildid of this.sessions.keys()) this.cleanup(guildid);
    await Promise.allSettled(this.cleanups);
  }
}
