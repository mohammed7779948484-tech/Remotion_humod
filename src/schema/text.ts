/** Shared text helpers (pure, used by schema validation and rendering alike). */
export const PUNCT = /[؟،؛!?.,:;…«»"'()\-–—]/g;
export const splitWords = (s: string) => s.trim().split(/\s+/).filter(Boolean);
/** A word without surrounding punctuation, for accent matching («رد؟» matches «رد»). */
export const bareWord = (w: string) => w.replace(PUNCT, '');

const LATIN_ONLY = /^[^\u0600-\u06FF]*[A-Za-z0-9][^\u0600-\u06FF]*$/;
/**
 * Words for on-screen animation: like splitWords, but a run of Latin-only words («Meta AI», «Gemini Notebook:»)
 * stays ONE unit. Each unit is its own inline-block in an RTL line, so split Latin words would be laid out
 * right-to-left and read backwards («AI Meta»).
 */
export const screenWords = (s: string): string[] =>
	splitWords(s).reduce<string[]>((out, w) => {
		const prev = out[out.length - 1];
		if (prev !== undefined && LATIN_ONLY.test(prev) && LATIN_ONLY.test(w)) out[out.length - 1] = `${prev} ${w}`;
		else out.push(w);
		return out;
	}, []);
