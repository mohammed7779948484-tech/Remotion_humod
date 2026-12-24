import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'document-reveal',
	category: 'ui',
	title: 'Document writes itself',
	summary: 'A document card pops in; its title lands, then its lines write themselves one after another (grey bars turn into text from the right), with a caret riding the newest line.',
	when: 'An AI writing a file, a CV, a report or an email for you: show the result being written.',
	defaultSec: 3.6,
	props: z.object({
		title: z.string().min(1).max(30),
		lines: z.array(z.string().min(1).max(40)).min(2).max(6),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 140, y: PLACEMENT_Y[p.y] - 380, w: 800, h: 760}),
	sfx: (p) => [{at: 0, sfx: 'paper-card', volume: 0.5}, ...p.lines.map((_, i) => ({at: 0.5 + i * 0.45, sfx: 'type-mech' as const, volume: 0.25}))],
	source: {project: 'video-shotcraft', path: 'references/shots/typography/document-typewriter-reveal.md', license: 'Apache-2.0', how: 'recipe'},
	example: {title: 'السيرة الذاتية', lines: ['مهندس مدني، خمس سنين خبرة', 'إدارة مشاريع سكنية', 'AutoCAD و Revit', 'لغات: عربي، إنجليزي']},
});
