import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CommentCard} from '../../primitives/overlays/CommentCard';
import {SkillCounter} from '../../primitives/overlays/SkillCounter';
import {SpeechBubble} from '../../primitives/overlays/SpeechBubble';
import {ScreenText} from '../../primitives/text/ScreenText';
import {resolveAsset} from '../../primitives/ui/UiBlocks';
import {COLORS, RADIUS, SAFE} from '../../tokens';
import {useScene} from '../../video/SceneContext';
import {CuedHamoudi} from '../shared';
import type {HookScene} from './schema';

/**
 * HOOK (first 1.5 s). The headline card is in the top third and fully readable by ~0.5 s.
 * Hamoudi stays small (badge) on the left; the skill counter sits small in the corner.
 */
export const Hook: React.FC<{scene: HookScene}> = ({scene}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {script} = useScene();
	const {variant, image, comment, showSkillCounter} = scene.props;
	const counter = script.skillCounter;
	const imgIn = spring({frame: frame - 4, fps, config: {damping: 14, stiffness: 140}});
	return (
		<AbsoluteFill>
			{showSkillCounter && counter ? <SkillCounter count={counter.count} total={counter.total} /> : null}
			<div style={{position: 'absolute', top: SAFE.hookZone.top + 90, left: SAFE.text.left}}>
				<ScreenText value={scene.screen} startFrame={1} />
			</div>
			{(variant === 'result' || variant === 'mistake') && image ? (
				<div
					data-qa-box="hook-image"
					style={{
						position: 'absolute',
						left: 380,
						top: 760,
						width: 560,
						height: 700,
						borderRadius: RADIUS.lg,
						overflow: 'hidden',
						border: `4px solid ${variant === 'mistake' ? COLORS.fail : COLORS.accent}`,
						translate: `0px ${interpolate(imgIn, [0, 1], [240, 0])}px`,
						opacity: interpolate(frame, [4, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
						rotate: `${interpolate(imgIn, [0, 1], [6, -2])}deg`,
					}}
				>
					<Img src={resolveAsset(image)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top'}} />
				</div>
			) : null}
			{variant === 'comment' && comment ? (
				<div style={{position: 'absolute', top: 800, left: SAFE.text.left}}>
					<CommentCard text={comment.text} author={comment.author.name} startFrame={2} />
				</div>
			) : null}
			{variant === 'comment' ? (
				<div style={{position: 'absolute', left: 300, top: 1200}}>
					<SpeechBubble text="أبشر" startFrame={24} tail="left" />
				</div>
			) : null}
			<CuedHamoudi scene={scene} />
		</AbsoluteFill>
	);
};
