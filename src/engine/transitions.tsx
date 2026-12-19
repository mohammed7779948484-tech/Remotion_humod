import {linearTiming, type TransitionPresentation, type TransitionPresentationComponentProps} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EASE, mix} from '../brand';
import {TRANSITION_FRAMES, type TransitionKind} from '../schema';

type Kind = 'push' | 'zoom' | 'whip' | 'match' | 'flash' | 'iris';

/**
 * Custom presentations for @remotion/transitions (docs: transitions/presentations/custom).
 * RTL: "forward" motion comes from the left.
 *  push  – new scene slides in from the left with a slight scale, old one drifts right and dims
 *  zoom  – zoom-through: old scene scales up and blurs away, new one settles in from 0.86
 *  whip  – fast whip pan with motion blur
 *  match – match cut: no movement, near-instant swap (use between scenes that share a layout)
 *  flash – crossfade through a soft teal-white flash
 *  iris  – circle match: the new scene opens from a ring around the frame's focus spot (video-shotcraft «circle-match-iris», Apache-2.0: one shared centre for the ring and the clip circle, old page pushes in and darkens, the ring outruns the aperture)
 */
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
		case 'flash':
			style = {opacity: entering ? p : 1 - p};
			if (entering) overlay = <AbsoluteFill style={{background: 'radial-gradient(70% 50% at 50% 45%, rgba(230,255,250,0.9), rgba(45,212,191,0.35) 60%, rgba(45,212,191,0) 100%)', opacity: Math.sin(p * Math.PI) * 0.55, mixBlendMode: 'screen'}} />;
			break;
	}
	return (
		<AbsoluteFill>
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
			return motion(t);
		default:
			return fade();
	}
};

export const timingFor = (t: TransitionKind) => linearTiming({durationInFrames: Math.max(1, TRANSITION_FRAMES[t]), easing: t === 'whip' ? EASE.snap : EASE.inOut});
