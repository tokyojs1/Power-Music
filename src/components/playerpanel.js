import { ContainerBuilder as containerbuilder, TextDisplayBuilder as textdisplaybuilder, SectionBuilder as sectionbuilder, ThumbnailBuilder as thumbnailbuilder, SeparatorBuilder as separatorbuilder, MessageFlags as messageflags } from 'discord.js';
import { buttons } from './playerbuttons.js';
import { title } from './playerembeds.js';
import { duration } from '../utils/duration.js';
// Copyright (c) 2026 Power Development
export function noticepanel(title, description, error = false) {
  const container = new containerbuilder().setAccentColor(error ? 0xed4245 : 0x5865f2).addTextDisplayComponents(new textdisplaybuilder().setContent(`### ${title}\n${String(description).slice(0, 3500)}`)).addTextDisplayComponents(new textdisplaybuilder().setContent('-# Powered by Power Development'));
  return { flags: messageflags.IsComponentsV2, components: [container], allowedMentions: { parse: [] } };
}
export function playerpanel(player, token) {
  const track = player.currentTrack;
  const container = new containerbuilder().setAccentColor(0x5865f2).addTextDisplayComponents(new textdisplaybuilder().setContent('### POWER MUSIC'));
  if (track) {
    const requester = /^\d{17,20}$/.test(track.userData.requester ?? '') ? `<@${track.userData.requester}>` : 'التشغيل التلقائي';
    const description = `**[${title(track)}](${track.info.uri})**\n${player.paused ? 'متوقف مؤقتًا' : 'يُشغّل الآن'} • ${duration(player.position)} / ${track.info.isStream ? 'بث مباشر' : duration(track.info.length)}\nطلبه: ${requester}`;
    container.addSectionComponents(new sectionbuilder().addTextDisplayComponents(new textdisplaybuilder().setContent(description)).setThumbnailAccessory(new thumbnailbuilder().setURL(`https://i.ytimg.com/vi/${track.info.identifier}/hqdefault.jpg`).setDescription('صورة المقطع')));
  } else container.addTextDisplayComponents(new textdisplaybuilder().setContent('اضغط «إضافة مقطع» وأدخل الاسم أو رابط يوتيوب.'));
  container.addTextDisplayComponents(new textdisplaybuilder().setContent(`الصوت: **${player.volume}٪** • في الانتظار: **${player.queue.size}**`)).addSeparatorComponents(new separatorbuilder()).addActionRowComponents(...buttons(player, token)).addTextDisplayComponents(new textdisplaybuilder().setContent('-# Powered by Power Development'));
  return { flags: messageflags.IsComponentsV2, components: [container], allowedMentions: { parse: [] } };
}
