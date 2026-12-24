import {z} from 'zod';
import {defineComponentSchema, LayerAssetSchema} from '../../../schema/component';

const Key = z.object({
	/** Seconds from the layer start. */
	t: z.number().min(0).max(20),
	/** Page point (px of the screenshot at `pageWidth`) that sits in the middle of the view. */
	cx: z.number(),
	cy: z.number(),
	zoom: z.number().min(0.3).max(4).default(1),
	/** Tilt about the horizontal axis (deg, + = top leans away, like a page on a table). */
	rotX: z.number().min(-60).max(60).default(0),
	/** Tilt about the vertical axis (deg, + = right edge recedes). */
	rotY: z.number().min(-60).max(60).default(0),
	rotZ: z.number().min(-20).max(20).default(0),
});

export default defineComponentSchema({
	id: 'page-cam',
	category: 'media',
	title: '2.5D camera over a screenshot',
	summary: 'In a card under the headline (y 640–1520), or the whole frame: a tall screenshot (a page, a chat, a settings screen) seen by a camera that glides, zooms and tilts over it in 3D, with a soft blur on the far part of a tilted page. Keys are page points; the move between keys is eased.',
	when: 'Proof and walkthrough beats: fly over a real screenshot and land on the line that matters («شوف هنا»). Start tilted and wide, end flat and close on the proof.',
	defaultSec: 3.5,
	props: z.object({
		src: LayerAssetSchema,
		/** Width the screenshot is laid out at (its height follows the image). */
		pageWidth: z.number().min(300).max(2400).default(1080),
		/** Height of the screenshot at pageWidth (px). */
		pageHeight: z.number().min(300).max(12000).default(2400),
		keys: z.array(Key).min(1).max(8).default([
			{t: 0, cx: 540, cy: 700, zoom: 0.62, rotX: 32, rotY: -8, rotZ: 0},
			{t: 2.2, cx: 540, cy: 1100, zoom: 1.25, rotX: 0, rotY: 0, rotZ: 0},
		]),
		/**
		 * Ready camera paths that replace `keys`: graze = low grazing flight over the page surface that rises to square
		 * (video-shotcraft «graze-face-tour»); steep = the page stands at a steep 60° side angle and slides past, then
		 * turns square (video-shotcraft «steep-tilt-glide»).
		 */
		preset: z.enum(['none', 'graze', 'steep']).default('none'),
		/** card = inset rounded window inside the safe area; full = the whole frame. */
		frame: z.enum(['card', 'full']).default('card'),
		/** Blur strength (px) of the far band on a tilted page (0 = off). */
		dof: z.number().min(0).max(12).default(5),
	}),
	region: (p) => (p.frame === 'full' ? {x: 0, y: 0, w: 1080, h: 1920} : {x: 90, y: 640, w: 900, h: 880}),
	sfx: () => [{at: 0, sfx: 'whoosh-airy', volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'template/src/aifl/live/PageCam.tsx', license: 'Apache-2.0', how: 'ported'},
	example: {src: 'episodes/0001-arabic-cv/proof.png', pageWidth: 1080, pageHeight: 2340},
});
