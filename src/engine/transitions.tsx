import {linearTiming, type TransitionPresentation, type TransitionPresentationComponentProps} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EASE, mix} from '../brand';
import {TRANSITION_FRAMES, type TransitionKind} from '../schema';

type Kind = 'push' | 'zoom' | 'whip' | 'match' | 'flash' | 'iris' | 'tiles' | 'shards' | 'zigzag' | 'page' | 'ink' | 'pixel' | 'brush' | 'blinds' | 'barn' | 'glitch' | 'lift' | 'leak' | 'whiteout';

/**
 * Custom presentations for @remotion/transitions (docs: transitions/presentations/custom).
 * RTL: "forward" motion comes from the left.
 *  push  – new scene slides in from the left with a slight scale, old one drifts right and dims
 *  zoom  – zoom-through: old scene scales up and blurs away, new one settles in from 0.86
 *  whip  – fast whip pan with motion blur
 *  match – match cut: no movement, near-instant swap (use between scenes that share a layout)
 *  flash – crossfade through a soft teal-white flash
 *  tiles / shards / zigzag / page / ink / pixel / brush – rewritten for Remotion from Huashu Art Motion's canvas transitions (scripts/engine/transitions.js, MIT) and Explainroo's brush (engine/transitions.js, MIT)
 *  iris  – circle match: the new scene opens from a ring around the frame's focus spot (video-shotcraft «circle-match-iris», Apache-2.0: one shared centre for the ring and the clip circle, old page pushes in and darkens, the ring outruns the aperture)
 */

const W = 1080;
const H = 1920;
const FOCUS: [number, number] = [540, 1920 * 0.44];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
	const u = clamp01(x);
	return u * u * (3 - 2 * u);
};
const outBack = (x: number) => {
	const c = 1.70158;
	const u = clamp01(x) - 1;
	return 1 + (c + 1) * u * u * u + c * u * u;
};
/** Deterministic pseudo-random numbers (mulberry32), so every render of a frame is identical. */
const rng = (seed: number) => () => {
	seed |= 0;
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** A CSS mask from SVG shapes drawn white on transparent (what is white shows the entering scene). */
const svgMask = (body: string): React.CSSProperties => {
	const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}'>${body}</svg>`)}")`;
	return {maskImage: url, WebkitMaskImage: url, maskSize: '100% 100%', WebkitMaskSize: '100% 100%', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat'};
};

// --- layouts computed once (pure, seeded) ---
const TILES = (() => {
	const r = rng(7);
	const out: {x: number; y: number; w: number; h: number; t: number}[] = [];
	const bw = 270;
	const bh = 240;
	for (let y = 0; y < H; y += bh)
		for (let x = 0; x < W; x += bw) {
			if (r() < 0.45) {
				for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) out.push({x: x + (xx * bw) / 2, y: y + (yy * bh) / 2, w: bw / 2, h: bh / 2, t: 0});
			} else out.push({x, y, w: bw, h: bh, t: 0});
		}
	// RTL reading: tiles land from the right edge toward the left, with a little randomness
	for (const t of out) t.t = clamp01((1 - (t.x + t.w / 2) / W) * 0.62 + r() * 0.3);
	return out;
})();
const SHARDS = (() => {
	const r = rng(11);
	const cols = 6;
	const rows = 10;
	const pts: [number, number][][] = [];
	for (let j = 0; j <= rows; j++) {
		pts.push([]);
		for (let i = 0; i <= cols; i++) {
			const edge = i === 0 || j === 0 || i === cols || j === rows;
			pts[j].push([(i / cols) * W + (edge ? 0 : (r() - 0.5) * 120), (j / rows) * H + (edge ? 0 : (r() - 0.5) * 140)]);
		}
	}
	const tris: {p: [number, number][]; c: [number, number]; t: number}[] = [];
	for (let j = 0; j < rows; j++)
		for (let i = 0; i < cols; i++) {
			const a = pts[j][i];
			const b = pts[j][i + 1];
			const c = pts[j + 1][i + 1];
			const d = pts[j + 1][i];
			const flip = r() < 0.5;
			for (const tri of flip ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
				const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
				const cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
				const dist = Math.hypot(cx - FOCUS[0], cy - FOCUS[1]) / Math.hypot(W, H);
				tris.push({p: tri as [number, number][], c: [cx, cy], t: clamp01(dist * 1.3 + r() * 0.18)});
			}
		}
	return tris;
})();
const PIXELS = (() => {
	const r = rng(23);
	const size = 90;
	const out: {x: number; y: number; t: number}[] = [];
	for (let y = 0; y < H; y += size) for (let x = 0; x < W; x += size) out.push({x, y, t: r()});
	return {size, cells: out};
})();
const INK = (() => {
	const r = rng(31);
	return Array.from({length: 9}, (_, i) => {
		const a = (i / 9) * Math.PI * 2 + r() * 0.6;
		const d = i === 0 ? 0 : 90 + r() * 160;
		return {x: FOCUS[0] + Math.cos(a) * d, y: FOCUS[1] + Math.sin(a) * d * 1.4, k: 0.55 + r() * 0.6, t: i === 0 ? 0 : r() * 0.35};
	});
})();

const MotionPresentation: React.FC<TransitionPresentationComponentProps<{kind: Kind}>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
	const p = presentationProgress;
	const entering = presentationDirection === 'entering';
	let style: React.CSSProperties = {};
	let overlay: React.ReactNode = null;
	switch (passedProps.kind) {
		case 'push':
			style = entering
				? {translate: `${mix(p, -38, 0)}% 0`, scale: String(mix(p, 1.05, 1)), opacity: mix(Math.min(1, p * 1.6), 0, 1)}
				: {translate: `${mix(p, 0, 22)}% 0`, scale: String(mix(p, 1, 0.93)), opacity: mix(p, 1, 0), filter: `brightness(${mix(p, 1, 0.6)})`};
			break;
		case 'zoom':
			style = entering ? {scale: String(mix(p, 0.86, 1)), opacity: p} : {scale: String(mix(p, 1, 1.35)), opacity: 1 - p, filter: `blur(${mix(p, 0, 10)}px)`};
			break;
		case 'whip':
			style = entering
				? {translate: `${mix(p, -55, 0)}% 0`, filter: `blur(${mix(p, 26, 0)}px)`, opacity: Math.min(1, p * 2)}
				: {translate: `${mix(p, 0, 55)}% 0`, filter: `blur(${mix(p, 0, 26)}px)`, opacity: 1 - p};
			break;
		case 'match':
			style = entering ? {opacity: p, scale: String(mix(p, 1.015, 1))} : {opacity: 1 - p};
			break;
		case 'iris': {
			const cx = 540;
			const cy = 1920 * 0.44;
			const e = p * p * (3 - 2 * p);
			const radius = mix(e, 36, 2300);
			if (entering) {
				style = {clipPath: `circle(${radius}px at ${cx}px ${cy}px)`};
				overlay = (
					<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
						<circle cx={cx} cy={cy} r={radius + mix(e, 8, 60)} fill="none" stroke="#2DD4BF" strokeWidth={mix(e, 28, 4)} opacity={1 - e * 0.85} />
					</svg>
				);
			} else style = {scale: String(mix(p, 1, 1.22)), filter: `brightness(${mix(p, 1, 0.55)})`, transformOrigin: `${cx}px ${cy}px`};
			break;
		}
		case 'tiles': {
			// Huashu Art Motion «tiles» (scripts/engine/transitions.js, MIT): the new picture is cut into stones of
			// mixed sizes that land from slightly larger and offset, as if laid in.
			if (entering) {
				const rects = TILES.map((t) => {
					const q = clamp01((p - t.t * 0.7) / 0.3);
					if (q <= 0) return '';
					const e = outBack(q);
					const sc = mix(e, 1.25, 1);
					const w = t.w * sc;
					const h = t.h * sc;
					return `<rect x='${t.x + t.w / 2 - w / 2}' y='${t.y + t.h / 2 - h / 2 - (1 - e) * 40}' width='${w + 1}' height='${h + 1}' fill='white' opacity='${Math.min(1, q * 2)}'/>`;
				}).join('');
				style = svgMask(rects);
			} else style = {filter: `brightness(${mix(p, 1, 0.7)})`};
			break;
		}
		case 'shards': {
			// Huashu Art Motion «shards»: glass triangles fly in from the focus spot outward.
			if (entering) {
				const polys = SHARDS.map((s) => {
					const q = clamp01((p - s.t * 0.65) / 0.35);
					if (q <= 0) return '';
					const e = smooth(q);
					const k = mix(e, 0.2, 1);
					const pts = s.p.map(([x, y]) => `${s.c[0] + (x - s.c[0]) * k},${s.c[1] + (y - s.c[1]) * k}`).join(' ');
					return `<polygon points='${pts}' fill='white' stroke='white' stroke-width='2'/>`;
				}).join('');
				style = svgMask(polys);
			} else style = {scale: String(mix(p, 1, 1.06)), filter: `brightness(${mix(p, 1, 0.6)})`};
			break;
		}
		case 'zigzag': {
			// Huashu Art Motion «zigzag»: a toothed edge sweeps across (from the left, forward in RTL).
			const e = smooth(p);
			const x = mix(e, -160, W + 160);
			const teeth = 12;
			const amp = 70;
			if (entering) {
				const pts = [`0,0`, `${x},0`];
				for (let i = 0; i <= teeth; i++) pts.push(`${x + (i % 2 ? amp : -amp)},${(i / teeth) * H}`);
				pts.push(`0,${H}`);
				style = {clipPath: `polygon(${pts.map((q) => q.split(',').map((n) => `${n}px`).join(' ')).join(', ')})`};
			} else style = {translate: `${mix(e, 0, 6)}% 0`, filter: `brightness(${mix(p, 1, 0.75)})`};
			break;
		}
		case 'page': {
			// Huashu Art Motion «pageTurn»: the old scene turns away about its right edge (RTL books open that way),
			// the new one waits underneath in the shade of the page.
			const e = smooth(p);
			if (entering) {
				style = {filter: `brightness(${mix(e, 0.55, 1)})`};
			} else {
				style = {transformOrigin: '100% 50%', transform: `perspective(2200px) rotateY(${mix(e, 0, 96)}deg)`, backfaceVisibility: 'hidden'};
				overlay = <AbsoluteFill style={{background: `linear-gradient(270deg, rgba(0,0,0,0) 40%, rgba(0,0,0,${0.45 * Math.sin(e * Math.PI)}) 100%)`, pointerEvents: 'none'}} />;
			}
			break;
		}
		case 'ink': {
			// Huashu Art Motion «inkBloom»: ink blots spread from the focus spot and merge into the new scene.
			if (entering) {
				const blobs = INK.map((b) => {
					const q = clamp01((p - b.t) / (1 - b.t));
					const rr = mix(smooth(q), 0, 1400 * b.k);
					return rr > 0 ? `<circle cx='${b.x}' cy='${b.y}' r='${rr}' fill='white'/>` : '';
				}).join('');
				style = svgMask(`<filter id='g'><feGaussianBlur stdDeviation='18'/></filter><g filter='url(#g)'>${blobs}</g>`);
			} else style = {filter: `brightness(${mix(p, 1, 0.65)}) saturate(${mix(p, 1, 0.6)})`};
			break;
		}
		case 'pixel': {
			// pixel dissolve (Huashu Art Motion «pixelate» idea): square cells switch to the new scene in random order.
			if (entering) {
				const {size, cells} = PIXELS;
				const rects = cells.map((c) => (c.t < p * 1.08 ? `<rect x='${c.x}' y='${c.y}' width='${size + 1}' height='${size + 1}' fill='white'/>` : '')).join('');
				style = svgMask(rects);
			}
			break;
		}
		case 'brush': {
			// Explainroo «brush» (engine/transitions.js, MIT): three thick strokes paint the new scene in.
			if (entering) {
				const strokes = [
					{d: `M -100 300 C 300 180, 700 420, 1180 260`, t: 0},
					{d: `M 1180 900 C 760 1020, 340 780, -100 960`, t: 0.2},
					{d: `M -100 1620 C 320 1500, 760 1760, 1180 1580`, t: 0.4},
				];
				const len = 1500;
				const paths = strokes
					.map((st) => {
						const q = smooth(clamp01((p - st.t) / 0.6));
						return `<path d='${st.d}' fill='none' stroke='white' stroke-width='${mix(q, 380, 760)}' stroke-linecap='round' stroke-dasharray='${len}' stroke-dashoffset='${len * (1 - q)}'/>`;
					})
					.join('');
				const full = p > 0.92 ? `<rect width='${W}' height='${H}' fill='white' opacity='${(p - 0.92) / 0.08}'/>` : '';
				style = svgMask(paths + full);
			}
			break;
		}
		case 'blinds': {
			// video-shotcraft «wipe-transitions» (blinds): horizontal slats open with a short stagger, top to bottom.
			if (entering) {
				const n = 12;
				const sh = H / n;
				const rects = Array.from({length: n}, (_, i) => {
					const q = smooth(clamp01((p - i * 0.03) / 0.64));
					return q > 0 ? `<rect x='0' y='${i * sh + (sh * (1 - q)) / 2}' width='${W}' height='${sh * q + 1}' fill='white'/>` : '';
				}).join('');
				style = svgMask(rects);
			} else style = {filter: `brightness(${mix(p, 1, 0.7)})`};
			break;
		}
		case 'barn': {
			// video-shotcraft «page-turn-transitions» (barn door): the old scene splits at the centre and both halves swing out.
			const e = smooth(p);
			if (entering) style = {scale: String(mix(e, 0.92, 1)), filter: `brightness(${mix(e, 0.6, 1)})`};
			else {
				overlay = (
					<>
						<AbsoluteFill style={{clipPath: 'inset(0 50% 0 0)', transformOrigin: '0% 50%', transform: `perspective(2400px) rotateY(${mix(e, 0, -100)}deg)`}}>{children}</AbsoluteFill>
						<AbsoluteFill style={{clipPath: 'inset(0 0 0 50%)', transformOrigin: '100% 50%', transform: `perspective(2400px) rotateY(${mix(e, 0, 100)}deg)`}}>{children}</AbsoluteFill>
					</>
				);
				style = {opacity: 0};
			}
			break;
		}
		case 'glitch': {
			// video-shotcraft «tear-streak-motion» (one-hit tear): one hard frame of offset bands with an RGB split, then clean.
			const hit = Math.sin(p * Math.PI);
			if (entering) {
				style = p < 0.5 ? {opacity: 0} : {translate: `${(1 - p) * 40}px 0`};
				if (p >= 0.5 && p < 0.85)
					overlay = (
						<AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
							{[0.18, 0.42, 0.67, 0.81].map((y, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: `${y * 100}%`, height: 40 + i * 14, background: i % 2 ? 'rgba(255,60,90,0.45)' : 'rgba(45,212,191,0.5)', translate: `${(i % 2 ? -1 : 1) * 60 * hit}px 0`}} />)}
						</AbsoluteFill>
					);
			} else style = p >= 0.5 ? {opacity: 0} : {translate: `${hit * -50}px 0`, filter: `drop-shadow(${hit * 14}px 0 0 rgba(255,60,90,0.7)) drop-shadow(${-hit * 14}px 0 0 rgba(45,212,191,0.7))`};
			break;
		}
		case 'lift': {
			// video-shotcraft «bottom-push-stack-wipe»: the new scene pushes up from the bottom; the old one sinks back like a card on a stack.
			const e = smooth(p);
			style = entering
				? {translate: `0 ${mix(e, 100, 0)}%`, boxShadow: '0 -40px 80px rgba(0,0,0,0.5)', borderRadius: mix(e, 48, 0), overflow: 'hidden'}
				: {scale: String(mix(e, 1, 0.9)), translate: `0 ${mix(e, 0, -4)}%`, filter: `brightness(${mix(e, 1, 0.45)})`, borderRadius: mix(e, 0, 48), overflow: 'hidden'};
			break;
		}
		case 'leak': {
			// video-shotcraft «transition-hidden-cut» (light leak): a warm flare washes over the frame and the cut hides at its peak.
			style = {opacity: entering ? (p > 0.5 ? 1 : 0) : p > 0.5 ? 0 : 1};
			if (entering)
				overlay = <AbsoluteFill style={{background: `radial-gradient(60% 45% at ${mix(p, 110, -10)}% 35%, rgba(255,210,140,0.95), rgba(255,120,60,0.5) 45%, rgba(255,120,60,0) 75%)`, opacity: Math.sin(p * Math.PI), mixBlendMode: 'screen', pointerEvents: 'none'}} />;
			break;
		}
		case 'whiteout': {
			// video-shotcraft «white-flash-logo-simplify-cut»: the frame burns to white, then the clean new frame comes out of it.
			style = {opacity: entering ? (p > 0.45 ? 1 : 0) : p > 0.45 ? 0 : 1, filter: entering ? undefined : `brightness(${mix(p, 1, 2.4)})`};
			if (entering) overlay = <AbsoluteFill style={{background: '#FFFFFF', opacity: p < 0.45 ? p / 0.45 : 1 - (p - 0.45) / 0.55, pointerEvents: 'none'}} />;
			break;
		}
		case 'flash':
			style = {opacity: entering ? p : 1 - p};
			if (entering) overlay = <AbsoluteFill style={{background: 'radial-gradient(70% 50% at 50% 45%, rgba(230,255,250,0.9), rgba(45,212,191,0.35) 60%, rgba(45,212,191,0) 100%)', opacity: Math.sin(p * Math.PI) * 0.55, mixBlendMode: 'screen'}} />;
			break;
	}
	// the page turn needs the old scene above the new one (it is what turns away)
	const outer: React.CSSProperties = (passedProps.kind === 'page' || passedProps.kind === 'barn') && !entering ? {zIndex: 2} : {};
	return (
		<AbsoluteFill style={outer}>
			<AbsoluteFill style={style}>{children}</AbsoluteFill>
			{overlay}
		</AbsoluteFill>
	);
};

const motion = (kind: Kind): TransitionPresentation<{kind: Kind}> => ({component: MotionPresentation, props: {kind}});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const presentationFor = (t: TransitionKind): TransitionPresentation<any> => {
	switch (t) {
		case 'fade':
			return fade();
		case 'slide':
			return slide({direction: 'from-left'});
		case 'wipe':
			return wipe({direction: 'from-left'});
		case 'push':
		case 'zoom':
		case 'whip':
		case 'match':
		case 'flash':
		case 'iris':
		case 'tiles':
		case 'shards':
		case 'zigzag':
		case 'page':
		case 'ink':
		case 'pixel':
		case 'brush':
		case 'blinds':
		case 'barn':
		case 'glitch':
		case 'lift':
		case 'leak':
		case 'whiteout':
			return motion(t);
		default:
			return fade();
	}
};

export const timingFor = (t: TransitionKind) => linearTiming({durationInFrames: Math.max(1, TRANSITION_FRAMES[t]), easing: t === 'whip' ? EASE.snap : EASE.inOut});
