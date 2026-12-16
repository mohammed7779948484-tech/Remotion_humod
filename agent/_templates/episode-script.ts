import {defineScript} from '../../src/schema/script';

/**
 * New episode: copy to episodes/<NNNN-slug>/script.ts,
 * fill it, and run: npm run make -- episodes/<NNNN-slug>/script.ts
 * Catalog of templates and props: agent/03-template-catalog/catalog.md
 */
export default defineScript({
	meta: {id: 'NNNN-slug', title: 'عنوان داخلي', kind: 'mission', missionNo: 0},
	voice: {provider: 'piper', rate: 1.15},
	hamoudi: {stage: 2, skills: []},
	skillCounter: {count: 0, total: 100},
	scenes: [
		{id: 'hook', template: 'hook', voiceover: '', screen: {headline: '', accent: ''}, hamoudi: {expression: 'think', action: 'enter'}, props: {variant: 'pain'}},
		{id: 'request', template: 'request', voiceover: '', screen: {kicker: 'المشكلة', headline: ''}, hamoudi: {expression: 'cocky', action: 'abshir'}, props: {request: {text: '', platform: 'web'}, reply: 'أبشر'}},
		{
			id: 'step-1',
			template: 'walkthrough',
			voiceover: '',
			screen: {kicker: 'أول خطوة', headline: ''},
			props: {step: {n: 1, total: 3}, app: {name: ''}, ui: [{type: 'appBar', title: ''}]},
		},
		{id: 'proof', template: 'proof', voiceover: '', screen: {headline: 'النتيجة الحقيقية', accent: 'الحقيقية'}, props: {image: 'episodes/NNNN-slug/proof.png', label: ''}},
		{id: 'outro', template: 'outro', voiceover: '', screen: {headline: 'اكتب مهمتي الجاية', accent: 'مهمتي'}, hamoudi: {expression: 'happy', action: 'celebrate', placement: 'center'}, props: {variant: 'next-mission'}},
	],
});
