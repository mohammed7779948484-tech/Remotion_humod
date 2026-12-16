/**
 * Pronunciation lexicon for TTS ONLY (on-screen text keeps the original spelling).
 * Arabic TTS voices skip or mangle Latin words, so tool names are spelled in Arabic letters here.
 * Add entries as you meet new tools. Longest keys are replaced first; matching is case-insensitive.
 */
export const LEXICON: Record<string, string> = {
	ChatGPT: 'تشات جي بي تي',
	GPT: 'جي بي تي',
	Claude: 'كلود',
	Gemini: 'جيميناي',
	Canva: 'كانفا',
	Word: 'وورد',
	Excel: 'إكسل',
	PDF: 'بي دي إف',
	Skill: 'سكيل',
	Skills: 'سكيلز',
	WhatsApp: 'واتساب',
	TikTok: 'تيك توك',
	AI: 'إيه آي',
};

export const applyLexicon = (text: string) => {
	const keys = Object.keys(LEXICON).sort((a, b) => b.length - a.length);
	let out = text;
	for (const k of keys) out = out.replace(new RegExp(`(?<![A-Za-z])${k}(?![A-Za-z])`, 'gi'), LEXICON[k]);
	return out;
};
