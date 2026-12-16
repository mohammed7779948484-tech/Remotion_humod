/** Shared text helpers (pure, used by schema validation and rendering alike). */
export const PUNCT = /[؟،؛!?.,:;…«»"'()\-–—]/g;
export const splitWords = (s: string) => s.trim().split(/\s+/).filter(Boolean);
/** A word without surrounding punctuation, for accent matching («رد؟» matches «رد»). */
export const bareWord = (w: string) => w.replace(PUNCT, '');
