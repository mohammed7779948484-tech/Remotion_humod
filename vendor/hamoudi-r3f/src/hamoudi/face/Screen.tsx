import React, {useLayoutEffect, useRef} from 'react';
import type {Expression} from '../types';
import {blendFaces, FACES} from './faceParams';
import {FaceMaterial, FaceMaterialImpl, type FaceMaterialType} from './FaceMaterial';

export type ScreenProps = {
	width: number;
	height: number;
	exprFrom: Expression | 'mini';
	exprTo: Expression | 'mini';
	exprMix: number;
	lookX: number;
	lookY: number;
	blink: number;
	mouthOpen: number;
	time: number;
	hasMouth?: boolean;
	pixel?: number;
	work?: number;
	progress?: number;
	accents?: number;
	fail?: number;
	flash?: number;
	intensity?: number;
};

/** A screen plane that draws the SDF face. Uniforms are written in a layout effect, no React state per frame. */
export const Screen: React.FC<ScreenProps & {position?: [number, number, number]}> = (p) => {
	const mat = useRef<FaceMaterialType>(null);

	useLayoutEffect(() => {
		const m = mat.current;
		if (!m) return;
		const f = blendFaces(FACES[p.exprFrom], FACES[p.exprTo], p.exprMix);
		m.uEyeL.set(...f.eyeL);
		m.uEyeR.set(...f.eyeR);
		m.uEyeX = f.eyeX;
		m.uEyeArc = f.eyeArc;
		m.uBrowL.set(...f.browL);
		m.uBrowR.set(...f.browR);
		m.uBrowW = f.browW;
		for (let i = 0; i < 5; i++) m.uMouth[i].set(f.mouth[i * 2], f.mouth[i * 2 + 1]);
		m.uMouthFill = f.mouthFill;
		m.uMouthW = f.mouthW;
		m.uDots = f.dots;
		m.uTalk = f.talk;
		m.uLook.set(p.lookX, p.lookY);
		m.uBlink = p.blink;
		m.uMouthOpen = p.mouthOpen;
		m.uHasMouth = p.hasMouth === false ? 0 : 1;
		m.uTime = p.time;
		m.uPixel = p.pixel ?? 0;
		m.uWork = p.work ?? 0;
		m.uProgress = p.progress ?? 0;
		m.uAccents = p.accents ?? 0;
		m.uFail = p.fail ?? 0;
		m.uFlash = p.flash ?? 0;
		m.uIntensity = p.intensity ?? 1.45;
	});

	return (
		<mesh position={p.position}>
			<planeGeometry args={[p.width, p.height]} />
			<FaceMaterial ref={mat} key={FaceMaterialImpl.key} toneMapped={false} />
		</mesh>
	);
};
