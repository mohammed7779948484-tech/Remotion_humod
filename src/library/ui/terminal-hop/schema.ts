import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'terminal-hop',
	category: 'ui',
	title: 'Terminal hops',
	summary: 'Three terminal windows scattered in 3D space; the camera flies window to window (pulling back on a sine on the way); at each one a command types itself and its result slides out line by line.',
	when: 'A three-command workflow: «نسخ… تثبيت… تشغيل».',
	defaultSec: 5,
	plane: 'screen',
	props: z.object({
		steps: z.array(z.object({cmd: z.string().min(1).max(30), out: z.array(z.string().max(30)).max(3).default([])})).min(1).max(3),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: (p) => p.steps.map((_, i) => ({at: 0.4 + i * (5 / p.steps.length), sfx: 'type-mech' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/camera/terminal-3d.md', license: 'Apache-2.0', how: 'recipe'},
	example: {steps: [{cmd: 'npm install', out: ['added 312 packages']}, {cmd: 'npm run dev', out: ['ready on :3000']}, {cmd: 'git push', out: ['done ✓']}]},
});
