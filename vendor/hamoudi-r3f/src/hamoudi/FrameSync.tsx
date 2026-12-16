import {useThree} from '@react-three/fiber';
import {useEffect, useLayoutEffect, useRef} from 'react';
import {useCurrentFrame, useDelayRender} from 'remotion';

/**
 * Remotion's <ThreeCanvas> renders R3F once per frame, in a layout effect that runs before its
 * children's effects. @react-three/postprocessing builds its composer over several React commits,
 * and the face writes its uniforms in effects, so that single render would capture a blank or a
 * one-frame-old image. Mount this as the LAST child: it holds the frame until `isReady()` is true
 * and every effect ran, then renders the frame again before Remotion takes the screenshot.
 */
export const FrameSync: React.FC<{isReady?: () => boolean}> = ({isReady = () => true}) => {
	const frame = useCurrentFrame();
	const advance = useThree((s) => s.advance);
	const {delayRender, continueRender} = useDelayRender();
	const handle = useRef<number | null>(null);
	const readyRef = useRef(isReady);
	readyRef.current = isReady;

	useLayoutEffect(() => {
		handle.current = delayRender(`Hamoudi frame ${frame}`);
	}, [frame, delayRender]);

	useEffect(() => {
		let cancelled = false;
		let tries = 0;
		const finish = () => {
			if (cancelled) return;
			if (!readyRef.current() && tries++ < 120) {
				// composer not built yet: wait for React to commit its state updates
				setTimeout(finish, 16);
				return;
			}
			advance(performance.now());
			if (handle.current !== null) {
				continueRender(handle.current);
				handle.current = null;
			}
		};
		finish();
		return () => {
			cancelled = true;
		};
	}, [frame, advance, continueRender]);
	return null;
};
