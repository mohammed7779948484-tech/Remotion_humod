/**
 * THE design-token file for the whole system.
 *
 * Character colours and proportions come from Hamoudi's own `src/hamoudi/tokens.ts` (the source of
 * truth for the 3D character) and are re-exported here, so scenes and the character never drift.
 * Everything a scene needs (colour, type, spacing, safe areas, motion) is read from this file only.
 *
 * Rules from «فلسفة حمّودي»:
 * - Navy background, teal is RARE: one teal word per headline, one or two teal elements per screen.
 * - Coral only for failure moments.
 * - No black, no red, no Yemeni national symbols or landmarks.
 */
import {Easing} from 'remotion';
import {COLORS as HAMOUDI_COLORS, SKILL_COLORS, SKILL_ORDER} from '../hamoudi/tokens';
import type {SkillId} from '../hamoudi/tokens';

export {SKILL_COLORS, SKILL_ORDER};
export type {SkillId};

export const VIDEO = {
	width: 1080,
	height: 1920,
	fps: 30,
	/** Hard limit for a Reel. QA fails above this. */
	maxSeconds: 59,
	/** The philosophy's target range. QA warns outside it. */
	targetSeconds: [40, 55] as const,
	/** The hook must be readable inside this many seconds. */
	hookSeconds: 1.5,
} as const;

export const COLORS = {
	...HAMOUDI_COLORS,
	/** كحلي ليلي — background */
	bg: HAMOUDI_COLORS.navy,
	/** Card / bubble surface on the navy. */
	surface: HAMOUDI_COLORS.card,
	surfaceRaised: '#173050',
	stroke: 'rgba(159, 176, 198, 0.18)',
	/** تيل — accent (rare) */
	accent: HAMOUDI_COLORS.teal,
	accentSoft: 'rgba(45, 212, 191, 0.14)',
	/** أبيض — headlines */
	text: '#FFFFFF',
	/** رمادي مزرق — secondary text and people's comments */
	textMuted: '#9FB0C6',
	/** مرجاني هادي — failure moments only */
	fail: HAMOUDI_COLORS.coral,
	/** Phone mockup chrome */
	phoneBody: '#0A1420',
	phoneScreen: '#F7F8FA',
	phoneInk: '#0E1B2C',
	phoneMuted: '#5B6B80',
	phoneBubbleUser: '#E6F7F4',
	phoneBubbleAi: '#FFFFFF',
} as const;

export const SKILL_LABELS_AR: Record<SkillId, string> = {
	study: 'الدراسة والتعلّم',
	work: 'الشغل والإنتاجية',
	design: 'التصميم والصور',
	media: 'الصوت والفيديو',
	business: 'المشاريع والتجارة',
	code: 'البرمجة والأتمتة',
};

export const FONT_FAMILY = 'Cairo, sans-serif';

export const TYPE = {
	/** The big 2–4 word sentence. fitText may shrink it, never below `headlineMin`. */
	headline: {size: 112, min: 84, weight: 900, lineHeight: 1.25},
	/** Small connector line above (أول خطوة، بعدين…). */
	kicker: {size: 46, weight: 700, lineHeight: 1.3},
	/** Optional explanation line below (number, tool name, detail). */
	sub: {size: 44, weight: 600, lineHeight: 1.35},
	/** Label under a result/screenshot («الصفحة الأولى · PDF»). */
	label: {size: 38, weight: 600, lineHeight: 1.3},
	caption: {size: 64, weight: 800, lineHeight: 1.25},
	ui: {size: 38, weight: 600, lineHeight: 1.45},
	uiSmall: {size: 32, weight: 500, lineHeight: 1.4},
} as const;

export const SPACE = {xs: 8, sm: 16, md: 24, lg: 40, xl: 64, xxl: 96} as const;
export const RADIUS = {sm: 14, md: 24, lg: 36, xl: 56, pill: 999} as const;

/**
 * Safe areas for 1080×1920 vertical video. Text must stay inside `text`.
 * `bottomUi` is the zone covered by Reels/TikTok/Shorts UI (caption, buttons): nothing important there.
 * Hamoudi: under 15 % of the frame, centre or left, never in the last 20 % at the bottom.
 */
export const SAFE = {
	text: {left: 80, right: 1080 - 80, top: 150, bottom: 1920 - 360},
	hookZone: {top: 150, bottom: 640},
	bottomUi: {top: 1920 - 360},
	hamoudiMaxBottom: 1920 * 0.8,
	hamoudiMaxAreaRatio: 0.15,
	/** Right-side icon rail on Reels/TikTok. Keep text out of it. */
	rightRail: {left: 930, top: 1000, bottom: 1700},
} as const;

/** Caption baseline per platform (bottom of the caption block, px from top). */
export const CAPTION_Y = {reels: 1480, tiktok: 1440, shorts: 1500} as const;

export const MOTION = {
	/** Delay between words in the Arabic word-by-word reveal. */
	wordStagger: 3,
	wordIn: 9,
	/** Default transition between scenes (frames). Must stay below the voice tail padding. */
	transitionFrames: 8,
	/** Voice padding around each scene's audio (seconds). */
	voicePadBefore: 0.15,
	voicePadAfter: 0.4,
	/** Proof screenshot hold (seconds) — "about one second". */
	proofHold: 1,
	spring: {damping: 200},
	springBouncy: {damping: 12, stiffness: 180},
	easeOut: Easing.bezier(0.16, 1, 0.3, 1),
	easeInOut: Easing.bezier(0.65, 0, 0.35, 1),
} as const;
