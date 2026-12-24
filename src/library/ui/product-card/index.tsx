
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {card, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «product-card-progressive-assemble»: one field at a time, the cursor always a step ahead. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const y = PLACEMENT_Y[props.y];
	const S = [4, 12, 18, 26, 34, 42];
	const pop = (i: number) => springAt(f, fps, 'snappy', S[i]);
	const strike = prog(f, S[3] + 6, S[3] + 12);
	const cursorAt = S.findIndex((s) => f < s);
	return (
		<div dir="rtl" data-qa-box="product-card" style={{...card({position: 'absolute', left: 140, width: 800, top: y - 420, height: 840, padding: 44, fontFamily: FONT_FAMILY}), opacity: prog(f, 0, 4)}}>
			<div style={{height: 300, borderRadius: RADIUS.md, background: COLORS.surfaceRaised, overflow: 'hidden', scale: String(pop(0)), opacity: pop(0)}}>
				{props.image ? <Img src={props.image.startsWith('http') ? props.image : staticFile(props.image)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <div style={{height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(135deg, ${COLORS.accentSoft}, transparent)`, fontSize: 120, fontWeight: 900, color: COLORS.accent}}>{props.title.slice(0, 2)}</div>}
			</div>
			<div style={{marginTop: 30, fontSize: 60, fontWeight: 900, color: COLORS.text, opacity: pop(1)}}>{props.title}</div>
			{props.category ? <div style={{display: 'inline-block', marginTop: 14, padding: '8px 24px', borderRadius: RADIUS.pill, background: COLORS.accentSoft, color: COLORS.accent, fontSize: 32, fontWeight: 700, scale: String(pop(2))}}>{props.category}</div> : null}
			<div style={{marginTop: 26, display: 'flex', alignItems: 'baseline', gap: 26}}>
				{props.oldPrice ? (
					<span style={{position: 'relative', fontSize: 44, color: COLORS.textMuted, opacity: pop(3)}}>
						{props.oldPrice}
						<span style={{position: 'absolute', right: 0, top: '52%', height: 5, width: `${strike * 100}%`, background: COLORS.fail}} />
					</span>
				) : null}
				<span style={{fontSize: 72, fontWeight: 900, color: COLORS.accent, scale: String(pop(4)), display: 'inline-block'}}>{props.newPrice}</span>
			</div>
			{props.lines.map((l, i) => <div key={i} style={{marginTop: 12, fontSize: 34, color: COLORS.textMuted, opacity: prog(f, S[5] + i * 5, S[5] + i * 5 + 8)}}>{l}</div>)}
			{cursorAt >= 0 ? <div style={{position: 'absolute', right: 30, top: [60, 360, 440, 520, 520, 640][cursorAt], width: 6, height: 50, background: COLORS.accent}} /> : null}
		</div>
	);
});
