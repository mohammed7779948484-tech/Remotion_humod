import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {CommentCard} from '../../primitives/overlays/CommentCard';
import {SpeechBubble} from '../../primitives/overlays/SpeechBubble';
import {Tag} from '../../primitives/overlays/Tag';
import {ScreenText} from '../../primitives/text/ScreenText';
import {SAFE} from '../../tokens';
import {CuedHamoudi} from '../shared';
import type {RequestScene} from './schema';

/**
 * PROBLEM / REQUEST (1.5 → 6 s): the problem line on top, the follower's comment card in the middle,
 * then Hamoudi pops «أبشر» with his reply bubble. Names only with consent (schema enforces it).
 */
export const Request: React.FC<{scene: RequestScene}> = ({scene}) => {
	const {fps} = useVideoConfig();
	const {request, reply, replyAtSec, missionNo} = scene.props;
	const replyAt = Math.round(replyAtSec * fps);
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', top: SAFE.text.top + 40, left: SAFE.text.left}}>
				<ScreenText value={scene.screen} />
			</div>
			<div style={{position: 'absolute', top: 690, left: SAFE.text.left, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center', width: SAFE.text.right - SAFE.text.left}}>
				{missionNo ? <Tag tone="muted">مهمة رقم {missionNo}</Tag> : null}
				<CommentCard text={request.text} author={request.from?.name} platform={request.platform} startFrame={6} width={840} />
			</div>
			<div style={{position: 'absolute', left: 320, top: 1290}}>
				<SpeechBubble text={reply} startFrame={replyAt + 8} tail="left" />
			</div>
			<CuedHamoudi scene={scene} actionFrame={replyAt} />
		</AbsoluteFill>
	);
};
