import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const scriptsDir = resolve(here, '..', '.agent', 'skills', 'impeccable', 'scripts');

const isWin = process.platform === 'win32';
const launcher = resolve(scriptsDir, isWin ? 'impeccable.cmd' : 'impeccable');

if (!existsSync(launcher)) {
	process.exit(0);
}

const result = isWin
	? spawnSync('cmd.exe', ['/c', launcher, 'hook'], { stdio: 'inherit' })
	: spawnSync('/bin/sh', [launcher, 'hook'], { stdio: 'inherit' });

process.exit(result.status ?? 0);
