import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {LowerThird} from '../../primitives/overlays/LowerThird';
import {Tag} from '../../primitives/overlays/Tag';
import {ScreenText} from '../../primitives/text/ScreenText';
import {PHONE, PhoneFrame} from '../../primitives/ui/PhoneFrame';
import {UiBlocks} from '../../primitives/ui/UiBlocks';
import {COLORS, SAFE} from '../../tokens';
import {useScene} from '../../video/SceneContext';
import {CuedHamoudi, usePrevTemplate} from '../shared';
import type {WalkthroughScene} from './schema';

const SCALE = 0.78;
/** Phone sits right of Hamoudi and left of the Reels/TikTok icon rail (x ≥ 930). */
export const WALK_PHONE = {left: 330, top: 600, scale: SCALE} as const;

/**
 * STEP-BY-STEP WALKTHROUGH: one step per scene. Top: step counter + the imperative step in a card.
 * Middle: the app, drawn as motion-graphics UI inside a phone, with an optional tap.
 * The phone only animates in when the previous scene was not a walkthrough, so steps feel continuous.
 */
export const Walkthrough: React.FC<{scene: WalkthroughScene}> = ({scene}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const prev = usePrevTemplate();
	const {app, ui, tap, step, scroll} = scene.props;
	const {script, sceneIndex} = useScene();
	const nextIsWalk = script.scenes[sceneIndex + 1]?.template === 'walkthrough';
	const continuing = prev === 'walkthrough';
	const enter = continuing ? 1 : spring({frame, fps, config: {damping: 16, stiffness: 120}});
	const scrollPx = interpolate(frame, [fps * 0.8, fps * 2.4], [0, scroll], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left, width: SAFE.text.right - SAFE.text.left, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
				{step && step.total > 2 ? (
					<Tag tone="accent">
						<span dir="ltr" style={{unicodeBidi: 'isolate'}}>
							{step.n}/{step.total}
						</span>
					</Tag>
				) : null}
				{/* one line only: the phone starts at y=600 (QA fails if the card would overlap it) */}
				<ScreenText value={scene.screen} startFrame={2} maxLines={1} minSize={68} />
			</div>
			<div
				style={{
					position: 'absolute',
					left: WALK_PHONE.left,
					top: WALK_PHONE.top,
					transformOrigin: '0 0',
					scale: String(WALK_PHONE.scale),
					translate: `0px ${interpolate(enter, [0, 1], [900, 0])}px`,
				}}
			>
				<PhoneFrame>
					<UiBlocks blocks={ui} appColor={app.color ?? COLORS.phoneInk} tap={tap ? {target: tap.target, atFrame: Math.round(tap.atSec * fps)} : undefined} scroll={scrollPx} startFrame={continuing ? 0 : 6} />
				</PhoneFrame>
			</div>
			<div style={{position: 'absolute', left: WALK_PHONE.left, width: PHONE.width * WALK_PHONE.scale, top: 1418, display: 'flex', justifyContent: 'center'}}>
				<LowerThird title={app.name} note={app.note} startFrame={continuing ? 0 : 10} animateIn={!continuing} animateOut={!nextIsWalk} />
			</div>
			<CuedHamoudi scene={scene} />
		</AbsoluteFill>
	);
};
