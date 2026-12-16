/** Writes schema/hamoudi-script.schema.json from the Zod contract (npm run schema). */
import fs from 'node:fs';
import path from 'node:path';
import {z} from 'zod';
import {ScriptSchema} from '../src/schema/script';
import {ensureDir, ROOT} from './lib/paths';

const json = z.toJSONSchema(ScriptSchema, {io: 'input', unrepresentable: 'any', target: 'draft-2020-12'});
const out = path.join(ensureDir(path.join(ROOT, 'schema')), 'hamoudi-script.schema.json');
fs.writeFileSync(out, `${JSON.stringify({$id: 'https://hamoudi.local/hamoudi-script.schema.json', title: 'Hamoudi video script', ...json}, null, 2)}\n`);
console.log(`wrote ${path.relative(ROOT, out)}`);
