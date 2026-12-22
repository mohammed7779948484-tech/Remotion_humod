import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile, interpolate, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** video-shotcraft «text-as-mask»: the inside drifts slowly; the end breathes in, then the letters rush past the camera (exponential zoom). */
/** An SVG <image> is not awaited by Remotion like <Img>: hold the frame until the picture has loaded. */
const usePreload = (src: string | null) => {
	const [handle] = useState(() => (src ? delayRender(`text-mask ${src}`) : null));
	useEffect(() => {
		if (!src || handle === null) return;
		const im = new Image();
		im.onload = () => continueRender(handle);
		im.onerror = () => continueRender(handle);
		im.src = src;
	}, [src, handle]);
};

export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const url = props.src ? (props.src.startsWith('http') ? props.src : staticFile(props.src)) : null;
	usePreload(url);
	const y = PLACEMENT_Y[props.y];
	const enter = interpolate(f, [0, 12], [0, 1], {...clamp, easing: EASE.out});
	const flyStart = durationInFrames - 22;
	const breath = props.flyThrough ? interpolate(f, [flyStart - 8, flyStart], [1, 0.96], clamp) : 1;
	const fly = props.flyThrough ? interpolate(f, [flyStart, durationInFrames - 4], [0, 1], {...clamp, easing: EASE.in}) : 0;
	const zoom = breath * Math.pow(46, fly);
	const drift = interpolate(f, [0, durationInFrames], [0, -140]);
	const plate = 1 - interpolate(fly, [0.55, 0.9], [0, 1], clamp);
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', opacity: enter}}>
			<div style={{position: 'absolute', inset: 0, background: '#ECEFF3', opacity: plate}} />
			<div style={{position: 'absolute', inset: 0, transformOrigin: `540px ${y}px`, scale: String(zoom)}}>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<defs>
						<mask id="tm-mask" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
							<text x={540} y={y + props.size * 0.36} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={900} fontSize={props.size} fill="white">
								{props.word}
							</text>
						</mask>
						<linearGradient id="tm-grad" gradientTransform={`rotate(${30 + f * 0.4} 0.5 0.5)`}>
							<stop offset="0" stopColor="#0B1B2E" />
							<stop offset="0.55" stopColor={COLORS.accent} />
							<stop offset="1" stopColor="#0E2A44" />
						</linearGradient>
					</defs>
					<g mask="url(#tm-mask)">
						{url ? (
							<image href={url as string} x={0} y={drift} width={1080} height={2400} preserveAspectRatio="xMidYMin slice" />
						) : (
							<rect x={0} y={0} width={1080} height={1920} fill="url(#tm-grad)" />
						)}
					</g>
				</svg>
			</div>
		</div>
	);
});
