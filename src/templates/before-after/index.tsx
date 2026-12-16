import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, ease, EASE, FONT_FAMILY, mix, RADIUS, SAFE, springAt} from '../../brand';
import {CuedHamoudi, defineTemplate} from '../../engine/kit';
import {Depth, LightSweep, resolveAsset, ScreenText, Tag} from '../../primitives';
import schema from './schema';

type Side = {image?: string; text?: string; label: string};

const Face: React.FC<{side: Side; dim?: boolean}> = ({side, dim}) => (
	<div style={{position: 'absolute', inset: 0, background: '#fff', filter: dim ? 'grayscale(0.6) brightness(0.9)' : undefined}}>
		{side.image ? (
			<Img src={resolveAsset(side.image)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top'}} />
		) : (
			<div dir="rtl" style={{padding: 36, fontFamily: FONT_FAMILY, fontSize: 34, lineHeight: 1.6, color: '#24364D', whiteSpace: 'pre-wrap'}}>
				{side.text}
			</div>
		)}
	</div>
);

const LabelChip: React.FC<{text: string; after?: boolean; style?: React.CSSProperties}> = ({text, after, style}) => (
	<div data-qa-text="ba-label" style={{position: 'absolute', padding: '8px 26px', borderRadius: RADIUS.pill, fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: 34, background: after ? COLORS.accent : COLORS.surfaceRaised, color: after ? COLORS.navy : COLORS.textMuted, ...style}}>{text}</div>
);

const W = 640;
const H = 820;

/** BEFORE / AFTER. looks: slider · side · flip. */
export default defineTemplate(
	schema,
	({scene}) => {
		const frame = useCurrentFrame();
		const {fps} = useVideoConfig();
		const {look, before, after, revealAtSec, placeholder} = scene.props;
		const at = Math.round(revealAtSec * fps);
		const enter = springAt(frame, fps, 'smooth', 2);
		const p = ease(frame, at, 18, EASE.inOut);
		return (
			<AbsoluteFill>
				<Depth z={0.8}>
					<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left}}>
						<ScreenText value={scene.screen} maxLines={1} minSize={72} motion="split" />
					</div>
				</Depth>
				<Depth z={1.05}>
					{look === 'side' ? (
						<div style={{position: 'absolute', top: 600, left: SAFE.text.left, right: SAFE.text.left, display: 'flex', justifyContent: 'space-between'}}>
							{[before, after].map((s, i) => {
								const sp = springAt(frame, fps, 'smooth', i === 0 ? 2 : at);
								return (
									<div key={i} data-qa-box="ba-card" style={{position: 'relative', width: 430, height: 640, borderRadius: RADIUS.md, overflow: 'hidden', border: `4px solid ${i === 1 ? COLORS.accent : COLORS.stroke}`, translate: `0px ${mix(sp, 900, 0)}px`, rotate: `${i === 0 ? 2.5 : -2.5}deg`, opacity: i === 0 ? 1 - 0.25 * p : 1}}>
										<Face side={s} dim={i === 0} />
										<LabelChip text={s.label} after={i === 1} style={{top: 16, insetInlineStart: 16}} />
										{i === 1 ? <LightSweep atFrame={at + 12} /> : null}
									</div>
								);
							})}
						</div>
					) : look === 'flip' ? (
						<div style={{position: 'absolute', top: 580, left: (1080 - W) / 2 + 40, width: W, height: H, perspective: 2200, translate: `0px ${mix(enter, 900, 0)}px`}}>
							<div data-qa-box="ba-card" style={{position: 'relative', width: '100%', height: '100%', transformStyle: 'preserve-3d', transform: `rotateY(${mix(p, 0, 180)}deg)`}}>
								<div style={{position: 'absolute', inset: 0, borderRadius: RADIUS.md, overflow: 'hidden', backfaceVisibility: 'hidden', border: `4px solid ${COLORS.stroke}`}}>
									<Face side={before} dim />
									<LabelChip text={before.label} style={{top: 18, insetInlineStart: 18}} />
								</div>
								<div style={{position: 'absolute', inset: 0, borderRadius: RADIUS.md, overflow: 'hidden', backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', border: `4px solid ${COLORS.accent}`}}>
									<Face side={after} />
									<LabelChip text={after.label} after style={{top: 18, insetInlineStart: 18}} />
									<LightSweep atFrame={at + 16} />
								</div>
							</div>
						</div>
					) : (
						<div data-qa-box="ba-card" style={{position: 'absolute', top: 580, left: (1080 - W) / 2 + 40, width: W, height: H, borderRadius: RADIUS.md, overflow: 'hidden', border: `4px solid ${COLORS.stroke}`, translate: `0px ${mix(enter, 900, 0)}px`, boxShadow: '0 40px 90px rgba(2,8,16,0.5)'}}>
							<Face side={before} dim />
							<div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${100 - p * 100}%)`}}>
								<Face side={after} />
							</div>
							<div style={{position: 'absolute', top: 0, bottom: 0, width: 8, left: `calc(${100 - p * 100}% - 4px)`, background: COLORS.accent, boxShadow: '0 0 30px rgba(45,212,191,0.7)', opacity: p > 0 && p < 1 ? 1 : 0}} />
							<LabelChip text={before.label} style={{top: 18, left: 18, opacity: 1 - p}} />
							<LabelChip text={after.label} after style={{top: 18, right: 18, opacity: p}} />
						</div>
					)}
				</Depth>
				{placeholder ? (
					<Depth z={1.3}>
						<div style={{position: 'absolute', top: 500, left: 300, width: 600, display: 'flex', justifyContent: 'center'}}>
							<Tag tone="fail">صورة تجريبية</Tag>
						</div>
					</Depth>
				) : null}
				<CuedHamoudi scene={scene} />
			</AbsoluteFill>
		);
	},
	{camera: 'push', previewFrame: 70},
);
