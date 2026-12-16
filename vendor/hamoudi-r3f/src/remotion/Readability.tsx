import {ThreeCanvas} from '@remotion/three';
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CameraRig, COLORS, Hamoudi, Studio} from '../hamoudi';
import type {Expression} from '../hamoudi';
import {FONT} from './font';

/** Brief check: the character must read at ~15 % of a 1080×1920 frame (about 160 px wide). */
const ROW: Expression[] = ['neutral', 'cocky', 'think', 'oops', 'happy', 'smug'];
export const Readability: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{background: COLORS.navy, fontFamily: FONT, direction: 'rtl'}}>
			<div style={{position: 'absolute', top: 160, width: '100%', textAlign: 'center', color: 'white', fontSize: 56, fontWeight: 900}}>اختبار الوضوح بحجم 160px</div>
			<ThreeCanvas width={1080} height={1200} style={{position: 'absolute', top: 360}} camera={{fov: 30, position: [0, 0, 40]}} gl={{alpha: true}}>
				<CameraRig position={[0, 0.5, 40]} target={[0, 0, 0]} />
				<Studio>
					{ROW.map((e, i) => (
						<Hamoudi key={e} expression={e} stage={i === 5 ? 5 : i === 4 ? 3 : 1} skills={['study', 'work', 'design']} position={[(i % 3 - 1) * 5.6, i < 3 ? 4.6 : -4.6, 0]} time={frame / fps + i} />
					))}
				</Studio>
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
