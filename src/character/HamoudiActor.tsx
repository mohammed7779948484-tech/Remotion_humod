import {ThreeCanvas} from '@remotion/three';
import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {
	abshirPop,
	CameraRig,
	combinePoses,
	enter,
	exprChange,
	Hamoudi,
	hopStep,
	idle,
	levelUp,
	lookAt,
	oopsFail,
	pointTap,
	SCREEN,
	Studio,
	struggling,
} from '../hamoudi';
import type {Expression, Pose, SkillId, Stage} from '../hamoudi';
import {SAFE, VIDEO} from '../brand';
import {FrameSync} from '../hamoudi/FrameSync';
import {expressionAt, gesturesAt, livingPose, type HamoudiBeat, type Living} from './motion';
import {useImageTexture} from './useImageTexture';

export type HamoudiAction = 'idle' | 'enter' | 'abshir' | 'think' | 'oops' | 'celebrate' | 'point' | 'levelUp';

/** Box sizes (px, square). badge ≈ 15 % of the frame width for the character itself. */
export const ACTOR_BOX = {badge: 280, hero: 520} as const;
/** Character width as a fraction of its box at the default camera (measured on stills). */
export const ACTOR_FILL = 0.55;

export type HamoudiActorProps = {
	expression?: Expression;
	action?: HamoudiAction;
	/** Frame (inside the scene) where the action starts. */
	actionFrame?: number;
	stage?: Stage;
	skills?: SkillId[];
	signatureItem?: 'headphones' | 'none';
	/** Mouth openness 0..1 for this frame (the engine passes the voice envelope). */
	mouthOpen?: number;
	size?: keyof typeof ACTOR_BOX;
	/** Horizontal placement. The philosophy allows centre or left only. */
	placement?: 'left' | 'center';
	/** Top of the box in px. Default keeps the box bottom just above the last 20 % of the frame. */
	top?: number;
	/** Extra eye direction, -1..1. */
	look?: [number, number];
	/** An image (public path or URL) shown inside the screen face: the proof frame. */
	screenImage?: string | null;
	/** 0..1 how much the screen image covers the face. */
	screenImageMix?: number;
	seed?: number;
	/** Draft renders: no bloom (much faster software WebGL). */
	fast?: boolean;
	/** Explicit left position in px (overrides placement). */
	left?: number;
	style?: React.CSSProperties;
	/** Word-timed gestures and expressions (library hamoudi-gesture / hamoudi-react), frames inside the scene. */
	beats?: readonly HamoudiBeat[];
	/** Secondary motion preset (script.hamoudi.living). */
	living?: Living;
};

const actionPose = (action: HamoudiAction, f: number, fps: number, expression: Expression, stage: Stage): Partial<Pose> & {swapped?: boolean} => {
	switch (action) {
		case 'enter':
			return enter(f, fps, {height: 4, landAt: 10});
		case 'abshir':
			return abshirPop(f, fps, {popScale: 1.35, hold: 30});
		case 'think':
			return struggling(f, fps);
		case 'oops':
			return oopsFail(f, fps, {from: expression});
		case 'celebrate': {
			const h = hopStep(f % 20, fps, {steps: 1, stride: 0, height: 0.35});
			return {...exprChange(f, expression, 'happy', 0, 6), hop: f < 60 ? h.hop : 0, squash: f < 60 ? h.squash : 1};
		}
		case 'point':
			return stage >= 2 ? pointTap(f, fps, {target: [0.45, 0.7, 0.3], taps: 2}) : lookAt(0.7, 0.2);
		case 'levelUp':
			return levelUp(f, fps);
		case 'idle':
		default:
			return {};
	}
};

/** The proof screenshot as a plane over the face, letterboxed to the screen aspect. */
const ScreenImage: React.FC<{src: string; mix: number}> = ({src, mix}) => {
	const tex = useImageTexture(src);
	if (!tex) return null;
	const img = tex.image as {width: number; height: number} | undefined;
	const aspect = img ? img.width / img.height : 9 / 19.5;
	const h = SCREEN.h * 0.96;
	const w = Math.min(SCREEN.w * 0.96, h * aspect);
	return (
		<>
			<mesh position={[0, 0, -0.001]}>
				<planeGeometry args={[SCREEN.w, SCREEN.h]} />
				<meshBasicMaterial color="#071019" transparent opacity={mix} toneMapped={false} />
			</mesh>
			<mesh scale={[interpolate(mix, [0, 1], [0.85, 1]), interpolate(mix, [0, 1], [0.85, 1]), 1]}>
				<planeGeometry args={[w, w / aspect]} />
				<meshBasicMaterial map={tex} transparent opacity={mix} toneMapped={false} />
			</mesh>
		</>
	);
};

/**
 * Hamoudi behind a clean, typed interface for scenes. Wraps the original 3D component
 * (src/hamoudi, unchanged look) in its own small transparent ThreeCanvas, so placement is plain
 * CSS and the QA probe can measure it (data-qa-hamoudi).
 * Every motion is a pure function of the frame (Hamoudi's presets); `idle` always runs underneath.
 */
export const HamoudiActor: React.FC<HamoudiActorProps> = ({
	expression = 'neutral',
	action = 'idle',
	actionFrame = 0,
	stage = 1,
	skills = [],
	signatureItem = 'headphones',
	mouthOpen = 0,
	size = 'badge',
	placement = 'left',
	top,
	look,
	screenImage = null,
	screenImageMix = 1,
	seed = 1,
	fast = false,
	left: leftPx,
	style,
	beats = [],
	living = 'subtle',
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const box = ACTOR_BOX[size];
	const left = leftPx ?? (placement === 'center' ? (VIDEO.width - box) / 2 : 40);
	const boxTop = top ?? SAFE.hamoudiMaxBottom - box;
	const a = actionPose(action, frame - actionFrame, fps, expression, stage);
	const shownStage = action === 'levelUp' && !a.swapped ? (Math.max(0, stage - 1) as Stage) : stage;
	// the body at any frame: idle + scene action + word beats (gestures, expressions); living motion reads it over time
	const bodyAt = (f: number) =>
		combinePoses(
			idle(f, fps, seed),
			{exprFrom: expression, exprTo: expression, exprMix: 1},
			f === frame ? a : actionPose(action, f - actionFrame, fps, expression, stage),
			gesturesAt(beats, f, fps, expression, stage),
			expressionAt(beats, f, expression),
			look ? lookAt(look[0], look[1]) : {},
		);
	const pose = combinePoses(livingPose(bodyAt, frame, fps, living, seed), stage >= 1 && mouthOpen > 0 ? {mouthOpen} : {});
	const camZ = size === 'hero' ? 8.6 : 9.6;
	return (
		<div
			data-qa-hamoudi={JSON.stringify({size, fill: ACTOR_FILL})}
			style={{
				position: 'absolute',
				left,
				top: boxTop,
				width: box,
				height: box,
				pointerEvents: 'none',
				// feather the canvas edge: bloom/tone mapping lift the transparent area by ~1 %, so a hard edge would show as a faint square
				maskImage: 'radial-gradient(closest-side, #000 78%, transparent 100%)',
				WebkitMaskImage: 'radial-gradient(closest-side, #000 78%, transparent 100%)',
				...style,
			}}
		>
			<ThreeCanvas width={box} height={box} camera={{fov: 30, position: [0, 0.75, camZ]}} gl={{alpha: true, antialias: true}}>
				<CameraRig position={[0, 0.75, camZ]} target={[0, 0.3, 0]} />
				{fast ? (
					// draft: same key/rim lights as Studio, no environment map and no post-processing composer
					<>
						<ambientLight intensity={0.55} color="#FFF6EA" />
						<directionalLight position={[-3, 5, 5]} intensity={2.3} color="#FFF4E8" />
						<directionalLight position={[4, 2, -4]} intensity={2.2} color="#2DD4BF" />
						<directionalLight position={[3, -1, 4]} intensity={0.5} color="#9FB0C6" />
						<Hamoudi
							stage={shownStage}
							skills={skills}
							signatureItem={signatureItem}
							time={frame / fps}
							pose={pose}
							screenSlot={screenImage ? <ScreenImage src={screenImage} mix={screenImageMix} /> : undefined}
						/>
						<FrameSync />
					</>
				) : (
				<Studio>
					<Hamoudi
						stage={shownStage}
						skills={skills}
						signatureItem={signatureItem}
						time={frame / fps}
						pose={pose}
						screenSlot={screenImage ? <ScreenImage src={screenImage} mix={screenImageMix} /> : undefined}
					/>
				</Studio>
				)}
			</ThreeCanvas>
		</div>
	);
};
