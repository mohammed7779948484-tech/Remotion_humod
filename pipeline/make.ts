/**
 * ONE COMMAND: npm run make -- episodes/<id>/script.ts [--draft | --qa-only] [--no-voice] [--force] [--no-review]
 * Same as `npx hamoudi final <script>` (or `draft`). Exit 1 when errors remain (hand-off blocked).
 */
import {make} from './run';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
if (!file) {
	console.log('usage: npm run make -- <path/to/script.ts|json> [--draft | --qa-only] [--no-voice] [--force] [--no-review]');
	process.exit(2);
}
const r = await make(file, {mode: args.includes('--qa-only') ? 'qa' : args.includes('--draft') ? 'draft' : 'final', noVoice: args.includes('--no-voice'), force: args.includes('--force'), review: !args.includes('--no-review')}).catch((e: Error) => {
	console.error(`\n✗ ${e.stack ?? e}`);
	process.exit(1);
});
process.exit(r.errors.length ? 1 : 0);
