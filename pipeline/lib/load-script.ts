import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {ScriptSchema, type Script} from '../../src/schema';

export type Issue = {severity: 'error' | 'warning'; where: string; message: string};

const fmtPath = (p: PropertyKey[]) => p.map((x) => (typeof x === 'number' ? `[${x}]` : `.${String(x)}`)).join('').replace(/^\./, '');

/** Load a .ts (default export) or .json script and validate it. Never throws on invalid content. */
export const loadScript = async (file: string): Promise<{script: Script | null; raw: unknown; issues: Issue[]}> => {
	const abs = path.resolve(file);
	if (!fs.existsSync(abs)) return {script: null, raw: null, issues: [{severity: 'error', where: file, message: 'script file not found'}]};
	let raw: unknown;
	try {
		raw = abs.endsWith('.json') ? JSON.parse(fs.readFileSync(abs, 'utf8')) : ((await import(pathToFileURL(abs).href)) as {default: unknown}).default;
	} catch (e) {
		return {script: null, raw: null, issues: [{severity: 'error', where: file, message: `could not load: ${(e as Error).message}`}]};
	}
	const res = ScriptSchema.safeParse(raw);
	if (!res.success) {
		return {script: null, raw, issues: res.error.issues.map((i) => ({severity: 'error', where: fmtPath(i.path), message: i.message}))};
	}
	const issues: Issue[] = [];
	return {script: res.data, raw, issues};
};
