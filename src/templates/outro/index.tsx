import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, mix, RADIUS, SAFE, springAt} from '../../brand';
import {CuedHamoudi, defineTemplate} from '../../engine/kit';
import {Depth, glowShadow, KineticText, LightSweep, ScreenText, SkillUnlockedBadge, Tag} from '../../primitives';
import schema from './schema';

const GIFT = {whatsapp: 'الطريقة كاملة توصلك واتساب', email: 'الطريقة كاملة توصلك إيميل', none: null} as const;

/** OUTRO / CTA. looks: celebrate · minimal · keyword. */
const Outro = defineTemplate(
	schema,
	({scene}) => {
		const frame = useCurrentFrame();
		const {fps} = useVideoConfig();
		const {look, skill, gift, keyword} = scene.props;
		const ctaAt = skill && look === 'celebrate' ? Math.round(0.9 * fps) : 2;
		const chip = springAt(frame, fps, 'bouncy', ctaAt + 10);
		return (
			<AbsoluteFill>
				{skill && look === 'celebrate' ? (
					<Depth z={1.15}>
						<div style={{position: 'absolute', top: SAFE.text.top + 30, left: SAFE.text.left, right: SAFE.text.left, display: 'flex', justifyContent: 'center'}}>
							<div style={{position: 'relative', borderRadius: RADIUS.lg, boxShadow: glowShadow(frame, 14)}}>
								<SkillUnlockedBadge name={skill.name} category={skill.category} count={skill.count} total={skill.total} requester={skill.requester?.name} stars={skill.stars} startFrame={2} />
								<div style={{position: 'absolute', inset: 0, borderRadius: RADIUS.lg, overflow: 'hidden', pointerEvents: 'none'}}>
									<LightSweep atFrame={16} strength={0.3} />
								</div>
							</div>
						</div>
					</Depth>
				) : null}
				<Depth z={1}>
					<div style={{position: 'absolute', top: look === 'minimal' ? 420 : skill && look === 'celebrate' ? 560 : 360, left: SAFE.text.left, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
						<ScreenText value={scene.screen} startFrame={ctaAt} surface={look === 'minimal' ? 'bare' : 'card'} motion={look === 'minimal' ? 'slam' : look === 'keyword' ? 'rise' : 'pop'} maxSize={look === 'minimal' ? 140 : undefined} />
						{keyword && look === 'keyword' ? (
							<div data-qa-text="keyword" dir="rtl" style={{padding: '18px 54px', borderRadius: RADIUS.pill, background: COLORS.accent, color: COLORS.navy, fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: 96, scale: String(mix(chip, 0.3, 1)), boxShadow: glowShadow(frame, ctaAt + 12, undefined, 0.25, 0.7, 60)}}>
								<KineticText text={keyword} style="pop" startFrame={ctaAt + 12} fontSize={96} color={COLORS.navy} glowAccent={false} />
							</div>
						) : keyword ? (
							<Tag tone="accent">{keyword}</Tag>
						) : null}
						{GIFT[gift] ? <Tag tone="muted">{GIFT[gift]}</Tag> : null}
					</div>
				</Depth>
				<CuedHamoudi scene={scene} />
			</AbsoluteFill>
		);
	},
	{camera: 'pull', previewFrame: 70},
);
export default Outro;
