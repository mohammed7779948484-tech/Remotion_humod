import {AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, ease, EASE, mix, RADIUS, SAFE, springAt, TYPE} from '../../brand';
import {CuedHamoudi, defineTemplate, useScene} from '../../engine/kit';
import {CommentCard, Depth, LightSweep, resolveAsset, ScreenText, SkillCounter, SpeechBubble} from '../../primitives';
import schema from './schema';

/**
 * HOOK. Everything lands inside ~0.5 s (QA caps the scene at 1.5 s).
 * looks: card · slam · split
 */
const Hook = defineTemplate(
	schema,
	({scene}) => {
		const frame = useCurrentFrame();
		const {fps} = useVideoConfig();
		const {script} = useScene();
		const {look, variant, image, comment, showSkillCounter} = scene.props;
		const counter = script.skillCounter;
		const flip = variant === 'flip';
		const value = {...scene.screen, motion: scene.screen.motion ?? (look === 'slam' ? 'slam' : flip ? 'blur' : 'rise')} as const;
		const imgIn = springAt(frame, fps, 'snappy', 2);
		const hasImage = (variant === 'result' || variant === 'mistake' || look === 'split') && image;
		return (
			<AbsoluteFill>
				{showSkillCounter && counter ? (
					<Depth z={0.6}>
						<SkillCounter count={counter.count} total={counter.total} />
					</Depth>
				) : null}
				<Depth z={1}>
					{look === 'slam' ? (
						<div style={{position: 'absolute', top: SAFE.hookZone.top + 110, left: SAFE.text.left}}>
							<ScreenText value={value} surface="bare" startFrame={0} maxSize={150} minSize={96} />
							<div style={{height: 10, borderRadius: 6, marginTop: 18, marginInline: 'auto', width: `${mix(ease(frame, 8, 10, EASE.snap), 0, 60)}%`, background: COLORS.accent, boxShadow: '0 0 30px rgba(45,212,191,0.5)'}} />
						</div>
					) : look === 'split' && hasImage ? (
						<div style={{position: 'absolute', top: SAFE.hookZone.top + 100, left: SAFE.text.left, right: SAFE.text.left, display: 'flex', gap: 28, alignItems: 'center'}}>
							<div style={{flex: 1}}>
								<ScreenText value={value} surface="bare" startFrame={0} width={480} maxSize={110} minSize={72} maxLines={3} />
							</div>
							<div data-qa-box="hook-image" style={{position: 'relative', width: 400, height: 560, borderRadius: RADIUS.lg, overflow: 'hidden', border: `4px solid ${variant === 'mistake' ? COLORS.fail : COLORS.accent}`, translate: `${mix(imgIn, -260, 0)}px 0px`, rotate: `${mix(imgIn, -8, -2)}deg`}}>
								<Img src={resolveAsset(image!)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top'}} />
								<LightSweep atFrame={12} />
							</div>
						</div>
					) : (
						<div style={{position: 'absolute', top: SAFE.hookZone.top + 90, left: SAFE.text.left}}>
							<ScreenText value={value} surface={flip ? 'glass' : 'card'} startFrame={0} />
						</div>
					)}
					{look !== 'split' && hasImage ? (
						<div
							data-qa-box="hook-image"
							style={{
								position: 'absolute',
								left: 360,
								top: 720,
								width: 540,
								height: 680,
								borderRadius: RADIUS.lg,
								overflow: 'hidden',
								border: `4px solid ${variant === 'mistake' ? COLORS.fail : COLORS.accent}`,
								translate: `0px ${mix(imgIn, 260, 0)}px`,
								opacity: interpolate(frame, [2, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
								rotate: `${mix(imgIn, 6, -2)}deg`,
							}}
						>
							<Img src={resolveAsset(image!)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top'}} />
						</div>
					) : null}
					{variant === 'comment' && comment ? (
						<div style={{position: 'absolute', top: 760, left: SAFE.text.left + 40}}>
							<CommentCard text={comment.text} author={comment.author.name} startFrame={2} width={840} />
						</div>
					) : null}
				</Depth>
				{variant === 'comment' ? (
					<Depth z={1.3}>
						<div style={{position: 'absolute', left: 300, top: 1210}}>
							<SpeechBubble text="أبشر" startFrame={20} tail="left" fontSize={TYPE.headline.min} />
						</div>
					</Depth>
				) : null}
				<CuedHamoudi scene={scene} />
			</AbsoluteFill>
		);
	},
	{camera: 'push', previewFrame: 30},
);
export default Hook;
