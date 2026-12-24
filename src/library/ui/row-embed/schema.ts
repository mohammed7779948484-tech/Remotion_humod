import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'row-embed',
	category: 'ui',
	title: 'Row drops into the table',
	summary: 'A content row comes down from the air like a card, flattens from a tilt (rotateX) and embeds into the list; at the moment it fits, a teal seam lights under it.',
	when: 'A new item added to a list, a sheet or a CRM by the AI: «وضاف العميل للجدول».',
	defaultSec: 2.2,
	props: z.object({
		rows: z.array(z.string().min(1).max(30)).min(1).max(5),
		/** The new row (dropped into place after the others). */
		added: z.string().min(1).max(30),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 110, y: PLACEMENT_Y[p.y] - 300, w: 860, h: 600}),
	sfx: () => [{at: 0.5, sfx: 'click-snap', volume: 0.5}],
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/row-embed.md', license: 'Apache-2.0', how: 'recipe'},
	example: {rows: ['أحمد · مكتمل', 'سارة · قيد التنفيذ'], added: 'عميل جديد · الحين'},
});
