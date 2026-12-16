import type {z} from 'zod';
import type {RequestSceneSchema} from './schema';

export const requestExample: z.input<typeof RequestSceneSchema> = {
	id: 'request',
	template: 'request',
	voiceover: 'وصلني طلب في التعليقات. أبشر!',
	screen: {kicker: 'المشكلة', headline: 'سيرتك ما تنقرأ', accent: 'تنقرأ'},
	hamoudi: {expression: 'cocky', action: 'abshir'},
	props: {request: {text: 'أبغى سيرة ذاتية مرتبة، وأنا متخرج جديد', platform: 'web'}, reply: 'أبشر', replyAtSec: 1.2, missionNo: 14},
};
