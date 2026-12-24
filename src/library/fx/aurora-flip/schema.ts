import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'aurora-flip',
	category: 'fx',
	title: 'Aurora, then the floor drops',
	summary: 'Soft violet and amber blobs rise from the bottom of a light background; at the turn the whole background drops to near black in about 0.36 s and the blobs shrink to an afterglow; the line blurs out and the new line blurs in, with a gap and no cross-fade.',
	when: 'The turn of a story: «لسنين كان كذا… وبعدين تغيّر كل شي».',
	defaultSec: 4.4,
	plane: 'screen',
	props: z.object({
		before: z.string().min(1).max(40),
		after: z.string().min(1).max(40),
		/** Where the drop happens (0..1 of the duration). */
		turn: z.number().min(0.3).max(0.8).default(0.56),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: (p) => [{at: 0, sfx: 'sub-swell', volume: 0.35}, {at: p.turn * 4.4, sfx: 'boom-deep', volume: 0.5}],
	source: {project: 'video-shotcraft', path: 'references/shots/effects/aurora-bloom-bg-flip.md', license: 'Apache-2.0', how: 'recipe'},
	example: {before: 'لسنين كنا نكتب كل شي بيدنا', after: 'وبعدين تغيّر كل شي'},
});
