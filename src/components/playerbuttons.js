import { ActionRowBuilder as actionrowbuilder, ButtonBuilder as buttonbuilder, ButtonStyle as buttonstyle } from 'discord.js';
// Copyright (c) 2026 Power Development
export const buttonactions = new Set(['play', 'pause', 'resume', 'skip', 'stop', 'queue', 'volume']);
export function buttons(player, token) {
  const groups = [
    [['play', 'إضافة مقطع'], [player.paused ? 'resume' : 'pause', player.paused ? 'استئناف' : 'إيقاف مؤقت'], ['skip', 'تخطي'], ['stop', 'إيقاف']],
    [['queue', 'القائمة'], ['volume', 'الصوت']],
  ];
  return groups.map(group => new actionrowbuilder().addComponents(group.map(([name, label]) => new buttonbuilder().setCustomId(`pm:${token}:action:${name}`).setLabel(label).setStyle(name === 'stop' ? buttonstyle.Danger : name === 'play' ? buttonstyle.Success : ['pause', 'resume'].includes(name) ? buttonstyle.Primary : buttonstyle.Secondary).setDisabled(['pause', 'resume', 'skip'].includes(name) && !player.currentTrack))));
}
