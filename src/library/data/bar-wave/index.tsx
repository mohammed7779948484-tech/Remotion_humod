
import {useCurrentFrame} from 'remotion';
import {EASE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «value-stagger-gradient»: delay is only one of the gradients; the second beat re-centres the stagger. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const n = props.values.length;
	const W = 800 / n;
	const beat2 = durationInFrames * 0.5;
	return (
		<div data-qa-box="bar-wave" style={{position: 'absolute', left: 140, width: 800, top: y - 260, height: 520, direction: 'ltr'}}>
			{props.values.map((v, i) => {
				const g = i / Math.max(1, n - 1);
				const t = prog(f, (n - 1 - i) * 3, (n - 1 - i) * 3 + 14, EASE.out);
				const c = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2);
				const pulse = Math.exp(-Math.abs(f - beat2 - c * 6) / 4) * (1 - c * 0.5);
				const h = (v / 100) * 480 * t * (1 + pulse * 0.12);
				return <div key={i} style={{position: 'absolute', bottom: 0, left: i * W + W * 0.15, width: W * 0.7, height: h, borderRadius: 14, background: `hsl(${lerp(200, 172, g)} 70% ${lerp(48, 52, g)}%)`, translate: `0 ${(1 - t) * 30 * (1 - g)}px`, filter: t < 1 ? `blur(${(1 - t) * 6 * (1 - g)}px)` : undefined}} />;
			})}
		</div>
	);
});
