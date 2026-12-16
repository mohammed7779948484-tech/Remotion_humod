import {spawnSync} from 'node:child_process';

export const run = (cmd: string, args: string[], opts: {input?: string | Buffer; cwd?: string; env?: NodeJS.ProcessEnv} = {}) => {
	const r = spawnSync(cmd, args, {input: opts.input, cwd: opts.cwd, env: opts.env ?? process.env, maxBuffer: 1024 * 1024 * 256});
	if (r.error) throw new Error(`${cmd} failed to start: ${r.error.message}`);
	if (r.status !== 0) throw new Error(`${cmd} ${args.slice(0, 6).join(' ')} … exited ${r.status}\n${r.stderr?.toString().slice(-2000)}`);
	return r.stdout as Buffer;
};

export const which = (cmd: string) => spawnSync('sh', ['-c', `command -v ${cmd}`]).status === 0;
