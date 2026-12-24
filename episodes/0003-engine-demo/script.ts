import {defineScript} from '../../src/schema';

/**
 * Demo of rounds 2 and 3 (not a channel episode): the three layers on one short.
 * 1. Foundations: word-anchored layers (phrases, «@end»), auto rows, hand-over between pieces, cuts on the
 *    music's beats (calm-tech, 100 bpm), the camera director with impact kicks and cuts, the −14 LUFS master,
 *    and the motion QA + independent film review after the render.
 * 2. Library: pieces picked per scene (Shotcraft recipes, OpenMontage charts, page-cam), Hamoudi gestures and
 *    expressions on words, round-2 and round-3 transitions (lift, blinds, barn, leak, whiteout), the jump-cut camera.
 * 3. Built for this video: a Lottie check mark (layer 3, public/lottie/check-done.json, written by hand in the
 *    Text to Lottie way).
 */
export default defineScript({
	meta: {id: '0003-engine-demo', title: 'عرض محرك حمّودي', kind: 'discovery'},
	voice: {provider: 'auto', rate: 1.1},
	hamoudi: {stage: 2, skills: [], signatureItem: 'headphones', living: 'expressive'},
	sound: {music: 'calm-tech', musicVolume: 0.2, sfx: true, beatSync: true},
	scenes: [
		{
			id: 'hook',
			template: 'hook',
			voiceover: 'موظف عندك ببلاش؟',
			voiceRate: 1.3,
			durationSec: 1.5,
			screen: {headline: 'موظف ببلاش', accent: 'ببلاش'},
			hamoudi: {expression: 'cocky', action: 'enter'},
			props: {look: 'slam', variant: 'result'},
			layers: [
				{use: 'hamoudi-gesture', at: 0.6, forSec: 0.8, props: {gesture: 'surprise'}},
				{use: 'camera-jump', at: 'ببلاش', props: {spot: 'top', zoom: 1.45, jumps: 3, every: 0.18}},
			],
		},
		{
			id: 'can',
			template: 'diary',
			transition: 'lift',
			voiceover: 'الذكاء الاصطناعي يقدر يلخص، ويترجم، ويكتب لك كل شي.',
			screen: {kicker: 'وش يسوي؟', headline: 'كل شي تقريبًا', accent: 'كل'},
			hamoudi: {expression: 'neutral', placement: 'left'},
			camera: 'director',
			props: {look: 'log', entry: 'مهمة اليوم', lines: []},
			layers: [
				{use: 'pill-slot', at: 'يقدر', until: 'end', props: {stem: 'يقدر', items: ['يلخص', 'يترجم', 'يكتب لك'], final: 'كل شي', y: 'auto'}},
				{use: 'hamoudi-gesture', at: 'يقدر', props: {gesture: 'nod'}},
				{use: 'hamoudi-react', at: 'كل شي', props: {expression: 'happy', keep: true}},
			],
		},
		{
			id: 'find',
			template: 'diary',
			transition: 'blinds',
			voiceover: 'تكتب وش تبي، مثلًا ترجمة، ويطلع لك الأداة اللي تحتاجها.',
			screen: {kicker: 'الخطوة الأولى', headline: 'دوّر على الأداة', accent: 'الأداة'},
			hamoudi: {expression: 'think', placement: 'left'},
			camera: 'director',
			props: {look: 'log', entry: 'بحث', lines: []},
			layers: [
				{use: 'prompt-pill', at: 'تكتب', until: 'end', props: {text: 'أبي أداة ترجمة مجانية', y: 'lower', icon: 'mic'}},
				{use: 'picker-wheel', at: 'مثلًا', until: 'end', props: {items: ['تلخيص', 'كتابة', 'تصميم', 'برمجة', 'ترجمة'], every: 0.4, y: 'middle'}},
				{use: 'reticle-lock', at: 'الأداة', until: 'end', props: {spot: 'center', box: {x: 180, y: 870, w: 720, h: 180}, label: 'لقيتها'}},
				{use: 'hamoudi-gesture', at: 'مثلًا', props: {gesture: 'look', toward: 'right'}},
				{use: 'hamoudi-react', at: 'الأداة', props: {expression: 'happy'}},
			],
		},
		{
			id: 'steps',
			template: 'diary',
			transition: 'zigzag',
			voiceover: 'افتح الموقع، الصق النص، واضغط لخّص. وخلاص.',
			screen: {kicker: 'ثلاث خطوات', headline: 'بس كذا', accent: 'بس'},
			hamoudi: {expression: 'neutral', placement: 'left', action: 'point'},
			props: {look: 'log', entry: 'الطريقة', lines: []},
			layers: [
				{use: 'beat-steps', at: 'افتح', until: 'end', props: {steps: ['افتح الموقع', 'الصق النص', 'اضغط لخّص', 'خلاص'], every: 0.6, y: 'middle'}},
				{use: 'lottie', at: 'وخلاص', until: 'end', props: {src: 'lottie/check-done.json', x: 760, y: 1410, size: 240}},
				{use: 'hamoudi-gesture', at: 'وخلاص', props: {gesture: 'celebrate', intensity: 0.7}},
			],
		},
		{
			id: 'proof',
			template: 'diary',
			transition: 'barn',
			voiceover: 'وهذي النتيجة الحقيقية. شوف هنا، الملف جاهز.',
			screen: {kicker: 'الدليل', headline: 'النتيجة الحقيقية', accent: 'الحقيقية'},
			hamoudi: {expression: 'smug', placement: 'left'},
			props: {look: 'log', entry: 'إثبات', lines: []},
			layers: [
				{use: 'page-cam', at: 'وهذي', until: 'end', props: {src: 'episodes/0001-arabic-cv/proof.png', pageWidth: 1080, pageHeight: 2340, keys: [{t: 0, cx: 540, cy: 900, zoom: 0.6, rotX: 30, rotY: -8}, {t: 1.8, cx: 540, cy: 760, zoom: 1.1}]}},
				{use: 'scan-bracket', at: 'شوف هنا', forSec: 1.6, props: {spot: 'center', label: 'جاهز للإرسال'}},
				{use: 'hamoudi-gesture', at: 'شوف', props: {gesture: 'point', toward: 'right'}},
			],
		},
		{
			id: 'time',
			template: 'diary',
			transition: 'leak',
			voiceover: 'يدويًا تاخذ خمسة وأربعين دقيقة، ومعه خمس دقايق بس.',
			screen: {kicker: 'الوقت', headline: 'تسع مرات أسرع', accent: 'أسرع'},
			hamoudi: {expression: 'neutral', placement: 'left'},
			props: {look: 'log', entry: 'الفرق', lines: []},
			layers: [
				{use: 'bar-chart', at: 'يدويًا', until: 'end', props: {title: 'كم دقيقة؟', data: [{label: 'يدوي', value: 45}, {label: 'مع الأداة', value: 5}], y: 'middle'}},
				{use: 'camera-creep', at: 'يدويًا', until: 'end', props: {spot: 'center', zoom: 1.08}},
				{use: 'score-slam', at: 'خمس دقايق', until: 'end', props: {value: '٩×', label: 'أسرع', y: 'lower'}},
				{use: 'hamoudi-gesture', at: 'خمس دقايق', props: {gesture: 'shrug'}},
			],
		},
		{
			id: 'outro',
			template: 'outro',
			transition: 'whiteout',
			voiceover: 'جرّبها اليوم، وقل لي وش الأداة الجاية.',
			screen: {headline: 'جرّبها اليوم', accent: 'اليوم'},
			hamoudi: {expression: 'happy', action: 'celebrate', placement: 'center'},
			props: {look: 'minimal', variant: 'next-mission'},
			layers: [
				{use: 'marker-underline', at: 'وقل', until: 'end', props: {text: 'وش الأداة الجاية؟', word: 'الجاية', y: 'upper', size: 84}},
				{use: 'hamoudi-gesture', at: 'جرّبها', props: {gesture: 'wave'}},
			],
		},
	],
});
