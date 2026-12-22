/**
 * Beat maps of the music beds: `npm run beats` analyses every public/audio/music/*.mp3 with Huashu Motion's
 * beat tracker (vendor/huashu-beats.js, MIT) and writes <name>.beats.json next to it. `npm run gen` turns them
 * into src/templates/_registry/music-beats.ts, so the timeline (Node and Studio alike) can put cuts on beats.
 */
import fs from 'node:fs';
import path from 'node:path';
import {analyzeFile} from './vendor/huashu-beats.js';

const DIR = path.join(process.cwd(), 'public', 'audio', 'music');
const r3 = (x: number) => Math.round(x * 1000) / 1000;

for (const f of fs.readdirSync(DIR).filter((n) => n.endsWith('.mp3'))) {
	const a = analyzeFile(path.join(DIR, f));
	const out = {bpm: a.bpm, confidence: a.confidence, beats: a.beats.map(r3), downbeats: a.downbeats.map(r3), drops: a.drops, end: r3(a.end)};
	fs.writeFileSync(path.join(DIR, f.replace(/\.mp3$/, '.beats.json')), JSON.stringify(out) + '\n');
	console.log(`${f}: ${a.bpm} bpm, confidence ${a.confidence}, ${a.beats.length} beats, ${a.downbeats.length} bars`);
}
