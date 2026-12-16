import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

/**
 * Cairo (variable, 200–1000) self-hosted from public/fonts so renders work
 * offline. Arabic and Latin subsets share one family via unicode ranges.
 */
const family = 'Cairo';
const subsets = [
	{file: 'fonts/cairo-arabic.woff2', range: 'U+0600-06FF, U+0750-077F, U+0870-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FEFC'},
	{file: 'fonts/cairo-latin.woff2', range: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2212'},
];
for (const s of subsets) {
	loadFont({family, url: staticFile(s.file), weight: '200 1000', unicodeRange: s.range, display: 'block'});
}

export const FONT = `${family}, sans-serif`;
