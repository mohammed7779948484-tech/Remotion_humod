import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, ease, EASE, mix, SAFE, springAt} from '../../brand';
import {CuedHamoudi, defineTemplate, useNeighbours, useScene} from '../../engine/kit';
import {Depth, LightSweep, LowerThird, PHONE, PhoneFrame, ScreenText, Tag, UiBlocks} from '../../primitives';
import schema from './schema';

const SCALE = 0.78;
/** Phone sits right of Hamoudi and left of the Reels/TikTok icon rail (x ≥ 930). */
export const WALK_PHONE = {left: 330, top: 600, scale: SCALE, w: PHONE.width * SCALE, h: PHONE.height * SCALE} as const;

/**
 * WALKTHROUGH: one step per scene. looks: phone · focus (camera zooms to the tap) · tilt (3D phone).
 * The phone only flies in when the previous scene was not a walkthrough (steps match-cut).
 */
const Walkthrough = defineTemplate(
	schema,
	({scene}) => {
		const frame = useCurrentFrame();
		const {fps} = useVideoConfig();
		const {durationInFrames} = useScene();
		const {prev, next} = useNeighbours();
		const {look, app, ui, tap, step, scroll} = scene.props;
		const continuing = prev === 'walkthrough';
		const enter = continuing ? 1 : springAt(frame, fps, 'smooth', 2);
		const scrollPx = mix(ease(frame, fps * 0.8, fps * 1.6, EASE.inOut), 0, scroll);
		const tapFrame = tap ? Math.round(tap.atSec * fps) : null;

		// focus: zoom in at the tap. The zoom is anchored at the phone's top edge, so the phone only grows
		// downward and never climbs into the headline card; the horizontal origin follows the screen centre.
		const zoomP = look === 'focus' && tapFrame !== null ? ease(frame, tapFrame - 10, 16, EASE.inOut) * (1 - ease(frame, durationInFrames - 14, 12, EASE.inOut)) : 0;
		const originY = WALK_PHONE.top;
		const zoom = mix(zoomP, 1, 1.18);

		// tilt: 3D phone settling from a stronger angle
		const tiltP = continuing ? 1 : springAt(frame, fps, 'heavy', 0);
		const tilt = look === 'tilt' ? {rx: mix(tiltP, 14, 5), ry: mix(tiltP, -32, -12)} : {rx: 0, ry: 0};

		return (
			<AbsoluteFill>
				<Depth z={0.8}>
					<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left, width: SAFE.text.right - SAFE.text.left, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
						{step && step.total > 2 ? (
							<Tag tone="accent">
								<span dir="ltr" style={{unicodeBidi: 'isolate'}}>
									{step.n}/{step.total}
								</span>
							</Tag>
						) : null}
						{/* one line only: the phone starts at y=600 (QA fails if the card overlaps it) */}
						<ScreenText value={scene.screen} startFrame={2} maxLines={1} minSize={64} maxSize={92} motion={continuing ? 'mask' : 'rise'} />
					</div>
				</Depth>
				<Depth z={look === 'tilt' ? 1.15 : 1}>
					<div style={{position: 'absolute', inset: 0, scale: String(zoom), transformOrigin: `${WALK_PHONE.left + WALK_PHONE.w / 2}px ${originY}px`}}>
						<div
							style={{
								position: 'absolute',
								left: WALK_PHONE.left,
								top: WALK_PHONE.top,
								width: WALK_PHONE.w,
								height: WALK_PHONE.h,
								translate: `0px ${mix(enter, 900, 0)}px`,
								rotate: continuing || look === 'tilt' ? undefined : `${mix(enter, 8, 0)}deg`,
								perspective: 1600,
							}}
						>
							<div style={{transformOrigin: '0 0', scale: String(WALK_PHONE.scale), transform: look === 'tilt' ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` : undefined, transformStyle: 'preserve-3d', position: 'relative'}}>
								<PhoneFrame>
									<UiBlocks blocks={ui} appColor={app.color ?? COLORS.phoneInk} tap={tapFrame !== null && tap ? {target: tap.target, atFrame: tapFrame} : undefined} scroll={scrollPx} startFrame={continuing ? 0 : 6} />
								</PhoneFrame>
								{!continuing ? (
									<div style={{position: 'absolute', inset: 0, borderRadius: PHONE.radius, overflow: 'hidden', pointerEvents: 'none'}}>
										<LightSweep atFrame={14} strength={0.22} duration={18} />
									</div>
								) : null}
							</div>
						</div>
					</div>
				</Depth>
				<Depth z={1.2}>
					<div style={{position: 'absolute', left: WALK_PHONE.left, width: WALK_PHONE.w, top: 1418, display: 'flex', justifyContent: 'center', opacity: 1 - zoomP}}>
						<LowerThird title={app.name} note={app.note} startFrame={continuing ? 0 : 10} animateIn={!continuing} animateOut={next !== 'walkthrough'} />
					</div>
				</Depth>
				<CuedHamoudi scene={scene} />
			</AbsoluteFill>
		);
	},
	{camera: 'drift', previewFrame: 55},
);
export default Walkthrough;
