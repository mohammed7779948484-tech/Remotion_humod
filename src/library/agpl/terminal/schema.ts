/* Hamoudi wrapper for OpenMontage TerminalScene. AGPL-3.0 (see ../_openmontage/NOTICE.md). */
import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

const Step = z.discriminatedUnion('kind', [
	z.object({kind: z.literal('cmd'), text: z.string(), typeSpeed: z.number().optional(), holdSeconds: z.number().optional()}),
	z.object({kind: z.literal('out'), text: z.string(), holdSeconds: z.number().optional()}),
	z.object({kind: z.literal('pause'), seconds: z.number()}),
	z.object({kind: z.literal('pill'), text: z.string(), durationSeconds: z.number().optional()}),
]);

export default defineComponentSchema({
	id: 'terminal',
	category: 'media',
	title: 'Terminal session',
	summary: 'An animated terminal window: commands type out after the prompt, output appears, it scrolls, floating success pills.',
	when: 'Code / automation episodes (skill «code»): installing a tool, running a script. Real commands only.',
	defaultSec: 5,
	props: z.object({
		title: z.string().default('Terminal'),
		steps: z.array(Step).min(1).max(24),
		scale: z.number().min(0.6).max(1).default(0.9),
	}),
	region: () => ({x: 54, y: 96, w: 972, h: 1728}),
	sfx: (p) => {
		let t = 0;
		const out: {at: number; sfx: 'type-mech' | 'success-done'}[] = [];
		for (const s of p.steps) {
			if (s.kind === 'cmd') {
				out.push({at: t, sfx: 'type-mech'});
				t += s.text.length * (s.typeSpeed ?? 0.05) + (s.holdSeconds ?? 0.4);
			} else if (s.kind === 'out') t += s.holdSeconds ?? 0.5;
			else if (s.kind === 'pause') t += s.seconds;
			else out.push({at: t, sfx: 'success-done'});
		}
		return out;
	},
	source: {project: 'OpenMontage', path: 'remotion-composer/src/components/TerminalScene.tsx', license: 'AGPL-3.0', how: 'wrapper'},
	example: {steps: [{kind: 'cmd', text: 'npx hamoudi final 0002'}, {kind: 'out', text: 'READY'}, {kind: 'pill', text: 'تم'}]},
});
