
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {card, lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «hashtag-to-pill-materialize»: two hard cuts and one slide; no morph, no bounce. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const word = `#${props.tag}`;
	const typedEnd = 4 + word.length * 3;
	const cut1 = typedEnd + 6;
	const move = prog(f, cut1 + 18, cut1 + 32, EASE.inOut);
	const cut2 = cut1 + 34;
	const n = Math.min(word.length, Math.max(0, Math.floor((f - 4) / 3) + 1));
	return (
		<div dir="rtl" data-qa-box="hashtag-pill" style={{position: 'absolute', left: 80, width: 920, top: 520, height: 880, fontFamily: FONT_FAMILY}}>
			{f >= cut2 ? (
				<div style={{...card({position: 'absolute', inset: 0, padding: 50})}}>
					<div style={{height: 70}} />
					{props.page.map((l, i) => <div key={i} style={{marginTop: 30, padding: '24px 30px', borderRadius: RADIUS.md, background: COLORS.surfaceRaised, fontSize: 40, fontWeight: 700, color: COLORS.text}}>{l}</div>)}
				</div>
			) : null}
			{f < cut1 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontSize: 110, fontWeight: 900, color: COLORS.text}}>
					{word.slice(0, n)}
					<span style={{display: 'inline-block', width: 8, height: 110, background: '#FF4D4D', verticalAlign: 'middle', marginRight: 6}} />
				</div>
			) : (
				<div style={{position: 'absolute', left: lerp(460, 720, move), top: lerp(440, 60, move), translate: '-50% -50%', padding: `${lerp(30, 12, move)}px ${lerp(70, 30, move)}px`, borderRadius: RADIUS.pill, background: COLORS.accentSoft, border: `3px solid ${COLORS.accent}`, color: COLORS.accent, fontSize: lerp(96, 40, move), fontWeight: 900, whiteSpace: 'nowrap'}}>{word}</div>
			)}
		</div>
	);
});
