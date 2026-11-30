import { PermissionFlagsBits as permissionflags, ChannelType as channeltype } from 'discord.js';
import { usererror } from './errors.js';
// Copyright (c) 2026 Power Development
export function authorize(context, command) {
  const { member, app } = context;
  const player = app.music.player(context.guild.id);
  if (command.player && !player) throw new usererror('لا يوجد مشغّل نشط. استخدم join أو panel أولًا.');
  if (command.voice) {
    const channel = member.voice.channel;
    if (!channel) throw new usererror('انضم إلى روم صوتي أولًا.');
    if (channel.type !== channeltype.GuildVoice) throw new usererror('استخدم رومًا صوتيًا عاديًا داخل السيرفر.');
    const botchannel = context.guild.members.me?.voice.channelId ?? player?.voiceChannelId;
    if (botchannel && botchannel !== channel.id) throw new usererror('انضم إلى الروم الصوتي نفسه الذي يوجد فيه البوت.');
    const permissions = channel.permissionsFor(context.guild.members.me);
    if (!permissions?.has([permissionflags.Connect, permissionflags.Speak])) throw new usererror('يحتاج البوت إلى صلاحيات الاتصال والتحدث في الروم الصوتي.');
    if (!botchannel && channel.full && !permissions.has(permissionflags.MoveMembers)) throw new usererror('الروم الصوتي ممتلئ.');
  }
  return player;
}
export function textpermissions(channel, guild) {
  return channel.permissionsFor(guild.members.me)?.has([permissionflags.ViewChannel, permissionflags.SendMessages, permissionflags.EmbedLinks]);
}
