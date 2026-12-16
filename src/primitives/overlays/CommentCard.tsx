import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS} from '../../tokens';
import {ArabicWordReveal} from '../text/ArabicWordReveal';

const PLATFORM_LABEL = {tiktok: 'تيك توك', instagram: 'انستقرام', youtube: 'يوتيوب', whatsapp: 'واتساب', x: 'X', web: 'من الإنترنت'} as const;

/**
 * A follower's request / comment card. Adapted from the official Remotion Element
 * "YouTube Comment Highlight": same spring-in from below and gentle 3D sway, rebuilt for RTL Arabic,
 * the navy card palette, a letter avatar (never a photo), and a platform tag.
 * Without `author` it shows «من الناس على الإنترنت» (no name, per the consent rule).
 */
export const CommentCard: React.FC<{
	text: string;
	author?: string;
	platform?: keyof typeof PLATFORM_LABEL;
	startFrame?: number;
	width?: number;
}> = ({text, author, platform = 'instagram', startFrame = 0, width = 920}) => {
	const f = useCurrentFrame() - startFrame;
	const spring = Easing.spring({damping: 14, mass: 0.8, stiffness: 110, allowTail: true});
	const name = author ?? 'من الناس على الإنترنت';
	return (
		<div style={{width, perspective: 1500}}>
			<div
				dir="rtl"
				data-qa-text="comment-card"
				style={{
					translate: interpolate(f, [0, 30], ['0px 420px', '0px 0px'], {easing: spring, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
					opacity: interpolate(f, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
					rotate: interpolate(f, [0, 90, 180], ['y 4deg', 'y -2deg', 'y 2deg'], {easing: Easing.inOut(Easing.sin), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
					background: COLORS.surface,
					border: `2px solid ${COLORS.stroke}`,
					borderRadius: RADIUS.lg,
					boxShadow: '0 18px 40px rgba(2, 8, 16, 0.35)',
					padding: '30px 36px',
					display: 'grid',
					gridTemplateColumns: '84px minmax(0, 1fr)',
					columnGap: 22,
					fontFamily: FONT_FAMILY,
				}}
			>
				<div style={{width: 84, height: 84, borderRadius: 999, background: COLORS.surfaceRaised, color: COLORS.textMuted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800}}>
					{author ? author.replace(/^(أبو|ابو|أم|ام)\s+/, '').trim().charAt(0) : '؟'}
				</div>
				<div>
					<div style={{display: 'flex', gap: 14, alignItems: 'baseline'}}>
						<span style={{color: COLORS.text, fontSize: 32, fontWeight: 800}}>{name}</span>
						{author || platform !== 'web' ? <span style={{color: COLORS.textMuted, fontSize: 24, fontWeight: 600}}>{PLATFORM_LABEL[platform]}</span> : null}
					</div>
					<div style={{marginTop: 8, color: COLORS.textMuted}}>
						<ArabicWordReveal text={text} startFrame={startFrame + 10} stagger={2} fontSize={42} fontWeight={700} lineHeight={1.4} color="#E6EDF5" />
					</div>
				</div>
			</div>
		</div>
	);
};
