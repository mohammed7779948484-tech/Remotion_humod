export type BeatAnalysis = {
	bpm: number;
	confidence: number;
	beats: number[];
	downbeats: number[];
	sections: {start: number; end: number; energy: number}[];
	drops: {t: number; score: number}[];
	end: number;
	duration: number;
};
export function analyzeFile(file: string, opts?: {bpm?: number}): BeatAnalysis;
export function beatAt(beats: number[], n: number): number;
