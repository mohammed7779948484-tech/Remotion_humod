import {Canvas, useFrame} from '@react-three/fiber';
import React, {useRef, useState} from 'react';
import {CameraRig, combinePoses, COLORS, Hamoudi, idle, Studio} from '../hamoudi';
import type {HamoudiProps, Pose} from '../hamoudi';

const FPS = 30;

/**
 * Plain R3F preview (no Remotion). A frame counter is derived from the R3F clock and fed to the
 * same pure animation presets, so the character moves exactly as it will in the video.
 * Re-rendering this small subtree at 30 fps is fine for previews; videos use Remotion instead.
 */
const LiveRig: React.FC<HamoudiProps & {action?: (frame: number, fps: number) => Partial<Pose>}> = ({action, ...props}) => {
	const [frame, setFrame] = useState(0);
	const last = useRef(-1);
	useFrame(({clock}) => {
		const f = Math.floor(clock.elapsedTime * FPS);
		if (f !== last.current) {
			last.current = f;
			setFrame(f);
		}
	});
	return <Hamoudi {...props} time={frame / FPS} pose={combinePoses(idle(frame, FPS), action ? action(frame, FPS) : {}, props.pose ?? {})} />;
};

export const HamoudiLive: React.FC<HamoudiProps & {action?: (frame: number, fps: number) => Partial<Pose>}> = (props) => (
	<div style={{width: '100%', height: '100%', background: COLORS.navy}}>
		<Canvas camera={{fov: 30, position: [0, 0.75, 7.6]}} dpr={[1, 2]} gl={{alpha: true}}>
			<CameraRig />
			<Studio remotion={false}>
				<LiveRig {...props} />
			</Studio>
		</Canvas>
	</div>
);
