import pino from 'pino';
// Copyright (c) 2026 Power Development
export function createlogger(config) {
  return pino({ name: 'power-music', level: config.loglevel, redact: { paths: ['token', 'password', '*.token', '*.password', 'headers.authorization'], censor: '[REDACTED]' } });
}
