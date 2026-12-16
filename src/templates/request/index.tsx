import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, ease, FONT_FAMILY, mix, RADIUS, SAFE, springAt} from '../../brand';
import {CuedHamoudi, defineTemplate} from '../../engine/kit';
import {CommentCard, Depth, KineticText, LightSweep, ScreenText, SpeechBubble, Tag} from '../../primitives';
import schema from './schema';

const PLATFORM = {tiktok: 'تيك توك', instagram: 'انستقرام', youtube: 'يوتيوب', whatsapp: 'واتساب', x: 'X', web: 'من الإنترنت'} as const;

/** A DM-style message bubble (look "thread"). */
const ThreadBubble: React.FC<{text: string; name: string; platform: keyof typeof PLATFORM; at: number}> = ({text, name, platform, at}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = springAt(f, fps, 'smooth', at);
	return (
		<div dir="rtl" data-qa-text="comment-card" style={{maxWidth: 820, padding: '26px 34px', borderRadius: `${RADIUS.lg}px ${RADIUS.lg}px ${RADIUS.sm}px ${RADIUS.lg}px`, background: COLORS.surfaceRaised, boxShadow: '0 18px 40px rgba(2,8,16,0.35)', fontFamily: FONT_FAMILY, opacity: ease(f, at, 6), translate: `0px ${mix(s, 60, 0)}px`, scale: String(mix(s, 0.92, 1)), transformOrigin: '100% 100%'}}>
			<div style={{fontSize: 28, fontWeight: 800, color: COLORS.textMuted, marginBottom: 6}}>
				{name} · {PLATFORM[platform]}
			</div>
			<KineticText text={text} style="rise" stagger={2} startFrame={at + 6} fontSize={44} fontWeight={700} lineHeight={1.45} color="#E6EDF5" />
		</div>
	);
};

/**
 * PROBLEM / REQUEST. looks: card · thread · spotlight. Hamoudi pops «أبشر» at replyAtSec.
 */
const Request = defineTemplate(
	schema,
	({scene}) => {
		const {fps} = useVideoConfig();
		const {look, request, reply, replyAtSec, missionNo} = scene.props;
		const replyAt = Math.round(replyAtSec * fps);
		const name = request.from?.name ?? 'من الناس على الإنترنت';
		return (
			<AbsoluteFill>
				<Depth z={0.85}>
					<div style={{position: 'absolute', top: SAFE.text.top + 30, left: SAFE.text.left}}>
						<ScreenText value={scene.screen} surface={look === 'spotlight' ? 'bare' : 'card'} motion={look === 'spotlight' ? 'mask' : 'rise'} maxSize={look === 'spotlight' ? 96 : undefined} />
					</div>
				</Depth>
				<Depth z={1}>
					{look === 'thread' ? (
						<div style={{position: 'absolute', top: 660, left: SAFE.text.left, right: SAFE.text.left, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 18}}>
							{missionNo ? <Tag tone="muted">مهمة رقم {missionNo}</Tag> : null}
							<ThreadBubble text={request.text} name={name} platform={request.platform} at={6} />
						</div>
					) : look === 'spotlight' ? (
						<div style={{position: 'absolute', top: 600, left: SAFE.text.left + 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, width: 900}}>
							{missionNo ? <Tag tone="accent">مهمة رقم {missionNo}</Tag> : null}
							<div style={{position: 'relative', borderRadius: RADIUS.lg, overflow: 'hidden', scale: '1.04'}}>
								<CommentCard text={request.text} author={request.from?.name} platform={request.platform} startFrame={4} width={860} />
								<LightSweep atFrame={30} />
							</div>
						</div>
					) : (
						<div style={{position: 'absolute', top: 690, left: SAFE.text.left, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center', width: SAFE.text.right - SAFE.text.left}}>
							{missionNo ? <Tag tone="muted">مهمة رقم {missionNo}</Tag> : null}
							<CommentCard text={request.text} author={request.from?.name} platform={request.platform} startFrame={6} width={840} />
						</div>
					)}
				</Depth>
				<Depth z={1.3}>
					<div style={{position: 'absolute', left: 320, top: 1280}}>
						<SpeechBubble text={reply} startFrame={replyAt + 8} tail="left" />
					</div>
				</Depth>
				<CuedHamoudi scene={scene} actionFrame={replyAt} />
			</AbsoluteFill>
		);
	},
	{camera: 'drift', previewFrame: 60},
);
export default Request;
