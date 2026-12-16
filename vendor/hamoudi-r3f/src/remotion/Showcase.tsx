import {ThreeCanvas} from '@remotion/three';
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {
	abshirPop,
	CameraRig,
	COLORS,
	combinePoses,
	enter,
	exprChange,
	Hamoudi,
	hopStep,
	idle,
	LEVEL_UP_FRAMES,
	levelUp,
	lookAt,
	oopsFail,
	pointTap,
	restHand,
	SKILL_ORDER,
	Studio,
	struggling,
} from '../hamoudi';
import type {HamoudiProps, Pose, SkillId, Stage} from '../hamoudi';
import {FONT} from './font';

/** Fake speech envelope until the cloned voice exists (later: visualizeAudio from @remotion/media-utils). */
const speech = (f: number) => {
	const syll = Math.max(0, Math.sin(f * 0.9) * 0.6 + Math.sin(f * 0.37 + 1) * 0.4);
	return Math.min(1, syll * (0.6 + 0.4 * Math.sin(f * 0.13)));
};

type Shot = {from: number; dur: number; section: string; title: string; build: (f: number, fps: number) => {stage: Stage; pose: Partial<Pose>[]; skills?: SkillId[]; work?: number | null}};

const ALL = SKILL_ORDER;
const LU = LEVEL_UP_FRAMES;

const SHOTS: Shot[] = [];
const add = (dur: number, section: string, title: string, build: Shot['build']) => {
	const from = SHOTS.reduce((a, s) => a + s.dur, 0);
	SHOTS.push({from, dur, section, title, build});
};

add(54, 'التعابير', 'عادي', (f, fps) => ({stage: 1, pose: [enter(f, fps), f > 24 ? lookAt(Math.sin((f - 24) / 8) * 0.8, 0) : {}]}));
add(66, 'التعابير', 'أبشر!', (f, fps) => ({stage: 1, pose: [abshirPop(f, fps, {hold: 34})]}));
add(54, 'التعابير', 'يفكر', (f, fps) => ({stage: 1, pose: [struggling(f, fps)]}));
add(60, 'التعابير', 'خربتها', (f, fps) => ({stage: 1, pose: [oopsFail(f, fps, {from: 'think'})]}));
add(54, 'التعابير', 'فرحان', (f, fps) => {
	const h = hopStep(f % 20, fps, {steps: 1, stride: 0, height: 0.35});
	return {stage: 1, pose: [exprChange(f, 'oops', 'happy', 0, 6), f < 40 ? {hop: h.hop, squash: h.squash} : {}]};
});
add(60, 'التعابير', 'يمزح عليك', (f) => ({stage: 1, pose: [exprChange(f, 'happy', 'smug', 0, 8), {mouthOpen: f > 12 && f < 48 ? speech(f) : 0, sway: 0.06, lookX: -0.4}]}));

add(66, 'مراحل النمو', '٠ – نسخة تجريبية', (f, fps) => {
	const h = hopStep(f, fps, {steps: 2, stride: 0.9, startX: -1.8});
	return {stage: 0, pose: [h, {exprFrom: 'neutral', exprTo: 'neutral', exprMix: 1}]};
});
add(LU, 'مراحل النمو', 'ترقية ← المرحلة ١', (f, fps) => {
	const l = levelUp(f, fps);
	return {stage: l.swapped ? 1 : 0, pose: [l]};
});
add(48, 'مراحل النمو', '١ – أول كلمة: «أبشر»', (f) => ({stage: 1, pose: [exprChange(f, 'happy', 'cocky', 0, 6), {mouthOpen: f > 6 && f < 30 ? speech(f + 3) : 0}]}));
add(66, 'مراحل النمو', '٢ – يدين', (f, fps) => {
	const pop = spring({frame: f, fps, config: {damping: 10, stiffness: 200}});
	const tap = f > 16 ? pointTap(f - 16, fps, {target: [0.4, 0.75, 0.3], taps: 3}) : {};
	return {stage: 2, pose: [{handL: {...restHand(), scale: pop}, handR: {...restHand(), scale: pop}}, tap, {exprFrom: 'neutral', exprTo: 'cocky', exprMix: f > 16 ? 1 : 0}]};
});
add(78, 'مراحل النمو', '٣ – شنطة أدوات', (f) => {
	const n = Math.min(6, Math.floor(f / 10));
	return {stage: 3, skills: ALL.slice(0, n), pose: [{turn: -0.55 * Math.sin(Math.min(1, f / 30) * Math.PI * 0.5), glow: f % 10 < 4 && n > 0 && n < 6 ? 0.25 : 0}, exprChange(f, 'cocky', 'happy', 50, 6)]};
});
add(66, 'مراحل النمو', '٤ – يشتغل لحاله', (f) => ({stage: 4, skills: ALL, work: interpolate(f, [6, 58], [0, 0.99], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), pose: [{lookY: 0.5, lean: 0.06}]}));
add(LU, 'مراحل النمو', 'ترقية ← المرحلة ٥', (f, fps) => {
	const l = levelUp(f, fps);
	return {stage: l.swapped ? 5 : 4, skills: ALL, work: l.swapped ? null : 0.99, pose: [l]};
});
add(84, 'مراحل النمو', '٥ – النسخة الكاملة', (f) => ({stage: 5, skills: ALL, pose: [exprChange(f, 'happy', 'happy', 0, 1), {lookX: -0.5, turn: 0.1}]}));

export const SHOWCASE_FRAMES = SHOTS.reduce((a, s) => a + s.dur, 0);

const Caption: React.FC<{section: string; title: string; local: number; fps: number}> = ({section, title, local, fps}) => {
	const inn = spring({frame: local, fps, config: {damping: 14, stiffness: 160}});
	return (
		<div style={{position: 'absolute', top: 210, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, direction: 'rtl'}}>
			<div style={{color: '#9FB0C6', fontSize: 44, fontWeight: 600}}>{section}</div>
			<div style={{color: 'white', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', opacity: inn, transform: `translateY(${(1 - inn) * 30}px)`}}>{title}</div>
		</div>
	);
};

export const Showcase: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const shot = SHOTS.find((s) => frame >= s.from && frame < s.from + s.dur) ?? SHOTS[SHOTS.length - 1];
	const local = frame - shot.from;
	const b = shot.build(local, fps);
	const props: HamoudiProps = {
		stage: b.stage,
		skills: b.skills ?? [],
		work: b.work ?? null,
		time: frame / fps,
		// presets are additive by design: idle keeps breathing and blinking under every action
		pose: combinePoses(idle(frame, fps, 2), ...b.pose),
	};
	const blob = interpolate(Math.sin(frame / 60), [-1, 1], [0.9, 1.1]);
	return (
		<AbsoluteFill style={{background: COLORS.navy}}>
			<div style={{position: 'absolute', width: 1100, height: 1100, left: 260, top: 180, borderRadius: '50%', background: 'radial-gradient(circle, rgba(45,212,191,0.13), rgba(45,212,191,0) 65%)', transform: `scale(${blob})`}} />
			<ThreeCanvas width={width} height={height} camera={{fov: 30, position: [0, 1.3, 14]}} gl={{alpha: true}} style={{position: 'absolute', inset: 0}}>
				<CameraRig position={[0, 1.3, 14]} target={[0, 0.2, 0]} />
				<Studio>
					<Hamoudi {...props} />
				</Studio>
			</ThreeCanvas>
			<Caption section={shot.section} title={shot.title} local={local} fps={fps} />
			<Grain frame={frame} />
		</AbsoluteFill>
	);
};

/** ~8 % film grain, re-seeded each frame. */
const Grain: React.FC<{frame: number}> = ({frame}) => (
	<svg style={{position: 'absolute', inset: 0, opacity: 0.08, mixBlendMode: 'overlay'}} width="100%" height="100%">
		<filter id="g">
			<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
		</filter>
		<rect width="100%" height="100%" filter="url(#g)" />
	</svg>
);
