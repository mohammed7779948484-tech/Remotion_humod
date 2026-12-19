import {Lottie, type LottieAnimationData} from '@remotion/lottie';
import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {defineComponent} from '../../../engine/kit';
import schema from './schema';

/** Loads the JSON once (delayRender keeps the frame until it is there), then lets @remotion/lottie drive it by frame. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const [handle] = useState(() => delayRender(`lottie ${props.src}`));
	const [data, setData] = useState<LottieAnimationData | null>(null);
	useEffect(() => {
		fetch(props.src.startsWith('http') ? props.src : staticFile(props.src))
			.then((r) => r.json())
			.then((j: LottieAnimationData) => {
				setData(j);
				continueRender(handle);
			})
			.catch((e) => cancelRender(e));
	}, [handle, props.src]);
	if (!data) return null;
	const out = interpolate(f, [durationInFrames - 6, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div data-qa-box="lottie" style={{position: 'absolute', left: props.x - props.size / 2, top: props.y - props.size / 2, width: props.size, opacity: out}}>
			<Lottie animationData={data} loop={props.loop} playbackRate={props.speed} />
		</div>
	);
});
