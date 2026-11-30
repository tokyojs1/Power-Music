import { Client as clienttype, GatewayIntentBits as intents, Options as options } from 'discord.js';
// Copyright (c) 2026 Power Development
export function createclient() {
  return new clienttype({ intents: [intents.Guilds, intents.GuildMessages, intents.GuildVoiceStates, intents.MessageContent], allowedMentions: { parse: [], repliedUser: false }, makeCache: options.cacheWithLimits({ ...options.DefaultMakeCacheSettings, MessageManager: 20, PresenceManager: 0, ReactionManager: 0 }), sweepers: { messages: { interval: 300, lifetime: 600 } } });
}
