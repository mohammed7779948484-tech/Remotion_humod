/** Brand tokens for حمّودي. Hex values are sRGB; three.js converts them to linear. */
export const COLORS = {
	navy: '#0E1B2C',
	card: '#12233A',
	teal: '#2DD4BF',
	coral: '#F87171',
	body: '#F1ECE2',
	gear: '#1F3A52',
	bezel: '#0B1520',
	screen: '#071019',
} as const;

export const SKILL_COLORS = {
	study: '#60A5FA',
	work: '#4ADE80',
	design: '#A78BFA',
	media: '#FB923C',
	business: '#FACC15',
	code: '#2DD4BF',
} as const;

export type SkillId = keyof typeof SKILL_COLORS;
export const SKILL_ORDER: SkillId[] = ['study', 'work', 'design', 'media', 'business', 'code'];

/** Body proportions (world units) taken from the approved sketch. */
export const BODY = {w: 1.8, h: 1.75, d: 1.6, r: 0.3} as const;
export const SCREEN = {w: 1.38, h: 1.18} as const;
/** Default three-quarter view that shows the right headphone cup, as in the approved images. */
export const VIEW_ROTATION: [number, number, number] = [0.05, -0.62, 0];
