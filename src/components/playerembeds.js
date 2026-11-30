import { EmbedBuilder as embedbuilder, escapeMarkdown as escapemarkdown } from 'discord.js';
// Copyright (c) 2026 Power Development
export function embed(title, description, error = false) {
  return new embedbuilder().setColor(error ? 0xed4245 : 0x5865f2).setTitle(title.slice(0, 256)).setDescription(String(description).slice(0, 4000)).setFooter({ text: 'Powered by Power Development' });
}
export function title(track) { return escapemarkdown(track.info.title).slice(0, 120); }
