import { mkdir, open, readFile as readfile, rename, unlink } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { randomUUID as randomuuid } from 'node:crypto';
// Copyright (c) 2026 Power Development
export class guildsettings {
  constructor(directory) { this.directory = resolve(directory); }
  path(guildid) {
    if (!/^\d{17,20}$/.test(guildid)) throw new Error('Invalid guild ID');
    return join(this.directory, `${guildid}.json`);
  }
  async read(guildid) {
    try { return JSON.parse(await readfile(this.path(guildid), 'utf8')); }
    catch (error) { if (error.code === 'ENOENT') return {}; throw error; }
  }
  async write(guildid, value) {
    await mkdir(this.directory, { recursive: true, mode: 0o700 });
    const path = this.path(guildid);
    const temporary = `${path}.${randomuuid()}.tmp`;
    let handle;
    try {
      handle = await open(temporary, 'wx', 0o600);
      await handle.writeFile(JSON.stringify(value));
      await handle.sync();
      await handle.close();
      handle = undefined;
      await rename(temporary, path);
      const directory = await open(this.directory, 'r');
      try { await directory.sync(); } finally { await directory.close(); }
    } finally {
      if (handle) await handle.close();
      await unlink(temporary).catch(error => { if (error.code !== 'ENOENT') throw error; });
    }
  }
}
