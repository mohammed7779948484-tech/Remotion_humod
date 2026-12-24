import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'paper-stack',
	category: 'ui',
	title: 'Paper stack scroll',
	summary: 'Paper cards fly in every 12 frames along a diagonal and stack in the middle with a one-frame squash; only the top card is fully sharp (title, author, abstract), the ones below get blurrier and darker with depth and show only their title strip.',
	when: 'Research, sources or results piling up: «قرأ عشرين مقال عنك».',
	defaultSec: 3.6,
	props: z.object({
		papers: z.array(z.object({title: z.string().min(1).max(30), meta: z.string().max(30).default(''), body: z.string().max(80).default('')})).min(2).max(6),
	}),
	region: () => ({x: 140, y: 560, w: 800, h: 800}),
	sfx: (p) => p.papers.map((_, i) => ({at: (i * 12) / 30, sfx: 'paper-card' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/research-card-stack-scroll.md', license: 'Apache-2.0', how: 'recipe'},
	example: {papers: [{title: 'دراسة عن الإنتاجية', meta: 'جامعة ستانفورد', body: 'الأدوات الذكية وفرت ٤٠٪ من الوقت'}, {title: 'تقرير ٢٠٢٦'}, {title: 'مقال تقني'}]},
});
