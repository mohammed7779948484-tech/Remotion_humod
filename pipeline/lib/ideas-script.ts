/**
 * Read a script written on the ideas branch (`content/hamoudi-ideas`, folder 03_scripts/output/*.md)
 * and turn it into a draft `episodes/<id>/script.ts`: one scene per shot, with the voice-over, the
 * three screen layers, Hamoudi's face and the look already filled. Template props are left to the
 * motion agent (the shot's «يظهر» description is kept as a comment beside each scene).
 *
 * Shot format (see the ideas branch's _shared/script-rules.md):
 *   ### 4 · walkthrough (3 ث)
 *   - يظهر: `walkthrough` · look `phone` · what is shown
 *   - يقول: «…»
 *   - الشاشة: kicker «…» · headline «…» · accent «…» · sub —
 *   - الوجه: neutral · point
 */
import {TEMPLATE_IDS, templateMeta} from '../../src/schema';

const EXPRESSIONS = ['neutral', 'cocky', 'think', 'oops', 'happy', 'smug'] as const;
const ACTIONS = ['idle', 'enter', 'abshir', 'think', 'oops', 'celebrate', 'point', 'levelUp'] as const;
const SCREEN_KEYS = ['kicker', 'headline', 'accent', 'sub'] as const;

export type IdeasShot = {
	n: number;
	template: string;
	look?: string;
	shows: string;
	voiceover: string;
	screen: Partial<Record<(typeof SCREEN_KEYS)[number], string>>;
	expression: (typeof EXPRESSIONS)[number];
	action: (typeof ACTIONS)[number];
	seconds?: number;
};

export type IdeasScript = {title: string; date?: string; skillCount?: number; skillCategory?: string; gift?: boolean; shots: IdeasShot[]; notes: string[]};

const frontmatter = (md: string): Record<string, string> => {
	const m = /^---\n([\s\S]*?)\n---/.exec(md);
	if (!m) return {};
	return Object.fromEntries(
		m[1]
			.split('\n')
			.map((l) => /^([a-z_]+):\s*"?(.*?)"?\s*$/.exec(l))
			.filter((x): x is RegExpExecArray => Boolean(x))
			.map((x) => [x[1], x[2]]),
	);
};

/** «…» quoted text; a bare em dash or an empty value means "no text". */
const quoted = (s: string): string => {
	const m = /«([\s\S]*?)»(?![^«]*»)/.exec(s);
	const v = (m ? m[1] : s).trim();
	return v === '—' || v === '-' ? '' : v;
};

const field = (block: string, label: string) => {
	const m = new RegExp(`^- ${label}:\\s*(.*)$`, 'm').exec(block);
	return m ? m[1].trim() : '';
};

export const parseIdeasScript = (md: string): IdeasScript => {
	const fm = frontmatter(md);
	const notes: string[] = [];
	const body = md.split(/^## اللقطات\s*$/m)[1]?.split(/^## (?!#)/m)[0] ?? '';
	const blocks = body.split(/^### /m).slice(1);
	const shots: IdeasShot[] = blocks.map((b, i) => {
		const head = b.split('\n')[0];
		const hm = /^(\d+)\s*·\s*([a-z][a-z0-9-]*)(?:\s*\(([\d.]+)\s*ث\))?/.exec(head);
		const shows = field(b, 'يظهر');
		const tm = /`([a-z][a-z0-9-]*)`/.exec(shows);
		const template = tm?.[1] ?? hm?.[2] ?? 'walkthrough';
		const look = /look\s*`([a-z][a-z0-9-]*)`/.exec(shows)?.[1];
		const screenLine = field(b, 'الشاشة');
		const screen: IdeasShot['screen'] = {};
		for (const k of SCREEN_KEYS) {
			const m = new RegExp(`${k}\\s*(«[^»]*»|—)`).exec(screenLine);
			const v = m ? quoted(m[1]) : '';
			if (v) screen[k] = v;
		}
		const [e, a] = field(b, 'الوجه')
			.split('·')
			.map((x) => x.trim().split(/\s/)[0]);
		const n = hm ? Number(hm[1]) : i + 1;
		const expression = (EXPRESSIONS as readonly string[]).includes(e) ? (e as IdeasShot['expression']) : 'neutral';
		const action = (ACTIONS as readonly string[]).includes(a) ? (a as IdeasShot['action']) : 'idle';
		if (e && expression !== e) notes.push(`shot ${n}: face «${e}» is not an expression; used neutral`);
		if (a && action !== a) notes.push(`shot ${n}: action «${a}» is not an action; used idle`);
		if (!(TEMPLATE_IDS as readonly string[]).includes(template)) notes.push(`shot ${n}: template «${template}» is not registered`);
		const looks = templateMeta(template)?.looks ?? [];
		if (look && !looks.includes(look)) notes.push(`shot ${n}: look «${look}» is not a look of ${template} (${looks.join(', ') || 'none'}); left out`);
		return {
			n,
			template,
			look: look && looks.includes(look) ? look : undefined,
			shows: shows.replace(/^`[^`]*`\s*·\s*(look\s*`[^`]*`\s*·\s*)?/, ''),
			voiceover: quoted(field(b, 'يقول')),
			screen,
			expression,
			action,
			seconds: hm?.[3] ? Number(hm[3]) : undefined,
		};
	});
	const sc = /^(\d+)\s*\/\s*\d+/.exec(fm.skill_counter ?? '');
	const cat = (fm.skill_category ?? /\b(?:category|Skill category|الفئة)\b[^\n]{0,12}?`?(study|work|design|media|business|code)`?/i.exec(md)?.[1])?.toLowerCase();
	return {title: fm.title ?? 'عنوان داخلي', date: fm.date, skillCount: sc ? Number(sc[1]) : undefined, skillCategory: cat, gift: /^## الهدية \(واتساب\)/m.test(md), shots, notes};
};

const SCENE_NAMES: Record<string, string> = {'tool-showcase': 'tool', walkthrough: 'step', 'before-after': 'before-after', 'list-ranking': 'list'};

const lit = (v: unknown) => JSON.stringify(v);
const obj = (o: Record<string, unknown> | unknown[]): string =>
	Array.isArray(o)
		? `[${o.map((v) => (typeof v === 'object' && v !== null ? obj(v as Record<string, unknown>) : lit(v))).join(', ')}]`
		:
	`{${Object.entries(o)
		.filter(([, v]) => v !== undefined)
		.map(([k, v]) => `${/^[a-z][a-zA-Z0-9]*$/.test(k) ? k : lit(k)}: ${typeof v === 'object' && v !== null ? obj(v as Record<string, unknown>) : lit(v)}`)
		.join(', ')}}`;

const quotes = (s: string) => [...s.matchAll(/«([^»]+)»/g)].map((m) => m[1].trim());
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const LATIN = /[A-Za-z][A-Za-z0-9.+-]*(?:\s+[A-Za-z][A-Za-z0-9.+-]*)*/;

/** The tool the episode is about: the Latin name in the tool-showcase shot (headline, voice-over, description), else its teal word. */
export const toolName = (shots: IdeasShot[]): string | undefined => {
	const t = shots.find((x) => x.template === 'tool-showcase');
	const m = t && (LATIN.exec(t.screen.headline ?? '') ?? LATIN.exec(t.voiceover) ?? LATIN.exec(t.shows));
	return m ? cut(m[0], 24) : t?.screen.accent ? cut(t.screen.accent, 24) : undefined;
};

/**
 * Props the shot already settles, so `validate` only asks for what needs real results.
 * Never invents a result: walkthrough UI text, proof images and before/after sides stay for the agent
 * (the proof gets only its expected path, which fails validation until the real screenshot is there).
 */
export const autoProps = (x: IdeasShot, c: {id: string; tool?: string; date?: string; title?: string; skillName?: string; skillCategory?: string; gift?: boolean}): Record<string, unknown> => {
	const q = quotes(x.shows).filter((s) => s !== 'مهام من الناس على الإنترنت');
	switch (x.template) {
		case 'request':
			return {request: {text: cut(q[0] ?? x.voiceover, 140), platform: 'web'}, reply: 'أبشر'};
		case 'tool-showcase': {
			const own = LATIN.exec(x.screen.headline ?? '') ?? LATIN.exec(x.voiceover);
			const name = own ? cut(own[0], 24) : (c.tool ?? 'Tool');
			const facts = q.filter((s) => s.length <= 28).slice(0, 4).map((label) => ({label, ok: true}));
			return {name, tagline: cut(x.screen.sub ?? x.screen.headline ?? name, 60), icon: name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || name.trim().slice(0, 1) || 'AI', facts: facts.length ? facts : [{label: x.screen.accent ?? name, ok: true}]};
		}
		case 'walkthrough': {
			if (!c.tool) return {};
			const buttons = q.filter((s) => s.length <= 28).slice(0, 3).map((label) => ({type: 'button', label}));
			return {app: {name: c.tool}, ui: [{type: 'appBar', title: c.tool}, ...buttons], ...(buttons.length ? {tap: {target: 1, atSec: 1}} : {})};
		}
		case 'proof':
			return {image: `episodes/${c.id}/proof.png`, label: cut(x.screen.sub ?? x.screen.headline ?? 'النتيجة الحقيقية', 60)};
		case 'failure':
			return {reason: cut(x.screen.sub ?? x.voiceover, 80)};
		case 'outro': {
			const m = /Skill جديد انفتح\s*✓?\s*(\d+)\s*\/\s*(\d+)/.exec(`${x.screen.kicker ?? ''} ${x.shows}`);
			return {
				variant: 'next-mission',
				...(m ? {skill: {name: cut(c.skillName ?? c.title ?? 'Skill', 40), category: c.skillCategory ?? 'study', count: Number(m[1]), total: Number(m[2])}} : {}),
				...(c.gift ? {gift: 'whatsapp'} : {}),
			};
		}
		case 'diary':
			return {entry: cut(x.screen.kicker ?? c.date ?? 'يومية', 30)};
		case 'list-ranking': {
			const after = x.shows.includes(':') ? x.shows.slice(x.shows.lastIndexOf(':') + 1) : '';
			const parts = q.length >= 2 ? q : after.split('·').map((s) => s.trim()).filter(Boolean);
			return parts.length >= 2 ? {items: parts.slice(0, 5).map((s) => ({text: cut(s, 40)}))} : {};
		}
		case 'before-after': {
			// both sides are real-result slots: qa fails until before.png / after.png exist
			return {
				before: {label: 'قبل', image: `episodes/${c.id}/before.png`},
				after: {label: 'بعد', image: `episodes/${c.id}/after.png`},
			};
		}
		case 'comparison': {
			const a = /\ba:\s*«([^»]+)»/.exec(x.shows)?.[1];
			const b = /\bb:\s*«([^»]+)»/.exec(x.shows)?.[1];
			return a && b ? {a: {name: cut(a, 18)}, b: {name: cut(b, 18)}} : {};
		}
		case 'stat': {
			const n = /\d+(?:\.\d+)?/.exec(x.screen.headline ?? '');
			return n ? {value: Number(n[0])} : {};
		}
		default:
			return {};
	}
};

/** The draft scenes, one per shot: props hold only what the shot settles; the rest is for the motion agent. */
export const ideasToScenes = (s: IdeasScript, id: string): {scene: Record<string, unknown>; shot: IdeasShot}[] => {
	const used = new Map<string, number>();
	const steps = s.shots.filter((x) => x.template === 'walkthrough').length;
	let step = 0;
	const tool = toolName(s.shots);
	return s.shots.map((x) => {
		const base = SCENE_NAMES[x.template] ?? x.template;
		const k = (used.get(base) ?? 0) + 1;
		used.set(base, k);
		const sceneId = x.template === 'walkthrough' ? `step-${k}` : k > 1 ? `${base}-${k}` : base;
		const props: Record<string, unknown> = {look: x.look, ...autoProps(x, {id, tool, date: s.date, title: s.title, skillCategory: s.skillCategory, gift: s.gift})};
		const screen = props.skill && /Skill جديد انفتح/.test(x.screen.kicker ?? '') ? {...x.screen, kicker: undefined} : x.screen;
		if (x.template === 'walkthrough') props.step = {n: ++step, total: steps};
		return {shot: x, scene: {id: sceneId, template: x.template, voiceover: x.voiceover, ...(x.n === 1 && x.template === 'hook' ? {voiceRate: 1.3} : {}), screen, hamoudi: {expression: x.expression, action: x.action}, props}};
	});
};

const scriptHead = (s: IdeasScript, id: string) => ({
	meta: {id, title: s.title, kind: 'mission'},
	voice: {provider: 'auto', rate: 1.15},
	hamoudi: {stage: 2, skills: []},
	...(s.skillCount !== undefined ? {skillCounter: {count: s.skillCount, total: 100}} : {}),
	sound: {music: 'soft-pad', sfx: true},
});

/** The same draft as a plain object (what `defineScript` receives), for checking without writing a file. */
export const ideasToScriptObject = (s: IdeasScript, id: string) => ({...scriptHead(s, id), scenes: ideasToScenes(s, id).map((x) => x.scene)});

/** The draft script.ts source. */
export const ideasToScriptTs = (s: IdeasScript, id: string, source: string): string => {
	const failure = s.shots.some((x) => x.template === 'failure');
	const head = scriptHead(s, id);
	const scenes = ideasToScenes(s, id).map(({shot: x, scene}) => `\t\t// ${x.n} · ${x.template}${x.seconds ? ` (${x.seconds} s)` : ''}: ${x.shows.replace(/\*\//g, '* /')}\n\t\t${obj(scene)},`);
	return `import {defineScript} from '../../src/schema';

/**
 * Draft imported from the ideas branch: ${source}
 * TODO (motion agent): fill each scene's template props (\`npx hamoudi describe-template <id>\`), put the
 * real proof screenshot in public/episodes/${id}/, then \`npx hamoudi validate\` until valid.
 * Every «[نتيجة حقيقية مطلوبة]» in the source must be a real result before \`final\`.
 */
export default defineScript({
${Object.entries(head)
	.map(([k, v]) => `\t${k}: ${obj(v as Record<string, unknown>)},`)
	.join('\n')}
	scenes: [
${scenes.join('\n')}
	],
});
${failure ? '// Failure episode: keep the counter, coral, «المهمة فشلت» (philosophy).\n' : ''}`;
};

/** What a script still needs from Mohammed: the «[نتيجة حقيقية مطلوبة: …]» items, in order. */
export const neededResults = (md: string): string[] => [...new Set([...md.matchAll(/\[نتيجة حقيقية مطلوبة:\s*([^\]]+)\]/g)].map((m) => m[1].trim()))];
