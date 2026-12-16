import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
import {FONT_FAMILY} from './tokens';

/**
 * Cairo (variable, 200–1000), self-hosted from public/fonts so renders work offline and identically.
 * Reused as-is from the Hamoudi source (src/remotion/font.ts). Arabic and Latin subsets share one family.
 * `display: 'block'` + loadFont's built-in delayRender = no frame is captured before the font is ready.
 */
const family = 'Cairo';
const subsets = [
	{file: 'fonts/cairo-arabic.woff2', range: 'U+0600-06FF, U+0750-077F, U+0870-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FEFC'},
	{file: 'fonts/cairo-latin.woff2', range: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2212'},
];

let loaded: Promise<unknown> | null = null;
export const ensureFonts = () => {
	// browser only: the pipeline (Node) imports the brand layer for tokens, never for fonts
	if (typeof document === 'undefined') return Promise.resolve();
	if (!loaded) {
		loaded = Promise.all(subsets.map((s) => loadFont({family, url: staticFile(s.file), weight: '200 1000', unicodeRange: s.range, display: 'block'})));
	}
	return loaded;
};
ensureFonts();

export const FONT = FONT_FAMILY;
