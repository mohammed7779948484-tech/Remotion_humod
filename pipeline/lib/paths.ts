import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..', '..');
export const PUBLIC = path.join(ROOT, 'public');
export const OUT = path.join(ROOT, 'out');
export const CACHE = path.join(ROOT, '.cache');
export const ENTRY = path.join(ROOT, 'src', 'index.ts');

/** Build folder for an episode, inside public/ so Remotion can serve the audio via staticFile(). */
export const buildDir = (episodeId: string) => path.join(PUBLIC, 'build', episodeId);
export const buildRel = (episodeId: string, ...p: string[]) => ['build', episodeId, ...p].join('/');

export const ensureDir = (d: string) => {
	fs.mkdirSync(d, {recursive: true});
	return d;
};

/** Headless Chrome: $REMOTION_BROWSER, else the pre-installed one in this container, else Remotion downloads its own. */
export const browserExecutable = (): string | undefined => {
	const env = process.env.REMOTION_BROWSER;
	if (env) return env;
	const local = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
	return fs.existsSync(local) ? local : undefined;
};
