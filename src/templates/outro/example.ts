import type {z} from 'zod';
import type {OutroSceneSchema} from './schema';

export const outroExample: z.input<typeof OutroSceneSchema> = {
	id: 'outro',
	template: 'outro',
	voiceover: 'سكيل جديد انفتح! اكتب مهمتي الجاية في التعليقات.',
	screen: {headline: 'اكتب مهمتي الجاية', accent: 'مهمتي', sub: 'في التعليقات'},
	hamoudi: {expression: 'happy', action: 'celebrate', placement: 'center'},
	props: {variant: 'next-mission', skill: {name: 'السيرة الذاتية', category: 'work', count: 14, total: 100, requester: {name: 'أبو فهد', consentGiven: true}}, gift: 'whatsapp'},
};
