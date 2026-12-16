import type React from 'react';
import type {SkillId} from './tokens';

export type Expression = 'neutral' | 'cocky' | 'think' | 'oops' | 'happy' | 'smug';
export type Stage = 0 | 1 | 2 | 3 | 4 | 5;
export type HandPose = {
	/** Offset from the hand's rest spot, in body units. */
	offset: [number, number, number];
	/** 0 = soft fist, 1 = index finger extended (pointing). */
	point: number;
	/** Visibility scale 0..1 (hands pop in at stage 2). */
	scale: number;
};

/** Everything that changes per frame. Animation presets return (parts of) this. */
export type Pose = {
	position: [number, number, number];
	/** Extra jump height above `position` (body units). */
	hop: number;
	/** Uniform scale multiplier (used by the «أبشر» pop). */
	scale: number;
	/** <1 squash, >1 stretch. Volume-preserving. */
	squash: number;
	/** Forward lean (radians, + toward camera). */
	lean: number;
	/** Side lean (radians, + right). */
	sway: number;
	/** Extra yaw on top of the default 3/4 view (radians). */
	turn: number;
	/** Screen shake amplitude (body units). */
	shake: number;
	/** Pupil direction, -1..1 (x + right, y + down). */
	lookX: number;
	lookY: number;
	/** 0 open .. 1 closed. */
	blink: number;
	/** Expression blend: from → to by mix. */
	exprFrom: Expression;
	exprTo: Expression;
	exprMix: number;
	/** 0..1 speech mouth (drive with voice amplitude). */
	mouthOpen: number;
	/** 0..1 teal emissive charge on the body (level-up). */
	glow: number;
	/** 0..1 white flash (level-up burst). */
	flash: number;
	/** 0..1 face colour shift toward coral (failure). */
	fail: number;
	/** Level-up burst particles/rings progress, 0 = none, 0..1 animates. */
	burst: number;
	handL: HandPose;
	handR: HandPose;
	/** Pixel-screen glitch intensity override (stage 0 is always glitchy). */
	glitch: number;
};

export type HamoudiProps = {
	stage?: Stage;
	/** Static expression; ignored where the pose blends expressions. */
	expression?: Expression;
	mouthOpen?: number;
	/** Pupil look-at in screen-face space (-1..1). */
	lookAt?: [number, number];
	/** Earned skills (order = slot order, max 6). */
	skills?: SkillId[];
	/** Signature item placeholder. */
	signatureItem?: 'headphones' | 'none';
	/** Stage-4 work UI on the screen: null hides it, 0..1 shows progress. */
	work?: number | null;
	/** Frame-based pose from an animation preset (Remotion), merged over the defaults. */
	pose?: Partial<Pose>;
	/** Time in seconds for shader-driven motion (dots, glitch, thruster). */
	time?: number;
	position?: [number, number, number];
	rotation?: [number, number, number];
	scale?: number;
	/**
	 * [video-system addition] 3D content drawn on top of the screen face, in screen-local space
	 * (centred, SCREEN.w × SCREEN.h). Used to show the proof screenshot inside the face.
	 */
	screenSlot?: React.ReactNode;
};
