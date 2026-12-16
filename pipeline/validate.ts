/** Validate a script without rendering (npm run validate -- <script>). */
import {loadScript} from './lib/load-script';

const file = process.argv[2];
const {script, issues} = await loadScript(file ?? '');
for (const i of issues) console.log(`${i.severity === 'error' ? '✗' : '!'} ${i.where}: ${i.message}`);
if (script && !issues.some((i) => i.severity === 'error')) console.log(`✓ valid: «${script.meta.title}», ${script.scenes.length} scenes`);
process.exit(issues.some((i) => i.severity === 'error') ? 1 : 0);
