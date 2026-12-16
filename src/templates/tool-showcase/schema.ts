import {z} from 'zod';
import {defineTemplateSchema} from '../../schema/define';

export default defineTemplateSchema({
	id: 'tool-showcase',
	title: 'Tool showcase',
	summary: 'Introduces one tool: icon tile, name, one-line tagline, 2–4 honest facts (free? card? phone? weak internet?) with ✓/✗, and the price.',
	when: 'Discovery videos («اكتشاف حمّودي») or before the walkthrough. Facts must be true and tested.',
	looks: ['card', 'spotlight'],
	minSec: 2.5,
	props: z.object({
		look: z.enum(['card', 'spotlight']).default('card').describe('card: icon + name card with fact chips below · spotlight: huge icon centre stage, facts orbit in'),
		name: z.string().max(24).describe('Tool name as written by its makers (Latin ok)'),
		tagline: z.string().max(60).describe('What it does, in dialect'),
		icon: z.string().max(3).describe('1–3 characters for the icon tile (no real logos)'),
		color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#0F766E').describe('Icon tile colour'),
		facts: z.array(z.object({label: z.string().max(28), ok: z.boolean().default(true)})).min(1).max(4).describe('«مجاني» ✓, «يحتاج بطاقة» ✗ …'),
		price: z.string().max(24).optional().describe('e.g. «مجاني» or «20 دولار بالشهر»'),
	}),
	sfx: (p) => [{at: 0.2, sfx: 'pop' as const}, ...p.facts.map((_, i) => ({at: 0.9 + i * 0.35, sfx: 'tap' as const, volume: 0.5}))],
	example: {
		id: 'tool',
		voiceover: 'هذا تشات جي بي تي. مجاني، وما يحتاج بطاقة.',
		screen: {kicker: 'الأداة', headline: 'مجاني وبدون بطاقة', accent: 'مجاني'},
		hamoudi: {expression: 'cocky', action: 'point'},
		props: {look: 'card', name: 'ChatGPT', tagline: 'يكتب لك ويرتب أفكارك', icon: 'AI', color: '#0F766E', facts: [{label: 'مجاني', ok: true}, {label: 'يحتاج بطاقة', ok: false}, {label: 'يشتغل من الجوال', ok: true}], price: 'مجاني'},
	},
});
