import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS, SKILL_COLORS, SKILL_LABELS_AR, type SkillId} from '../../tokens';

/**
 * «Skill جديد انفتح ✓ 14/100» — the mark of Hamoudi's own growth (16 Dec decision).
 * The category colour appears only as the small chip (skill colours belong to Hamoudi).
 */
export const SkillUnlockedBadge: React.FC<{
	name: string;
	category: SkillId;
	count: number;
	total: number;
	requester?: string;
	stars?: number;
	startFrame?: number;
}> = ({name, category, count, total, requester, stars = 0, startFrame = 0}) => {
	const f = useCurrentFrame() - startFrame;
	const {fps} = useVideoConfig();
	const pop = spring({frame: f, fps, config: {damping: 11, stiffness: 170}});
	const check = interpolate(f, [8, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
	const counted = Math.round(interpolate(f, [10, 26], [count - 1, count], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
	return (
		<div
			dir="rtl"
			data-qa-text="skill-badge"
			style={{
				scale: String(interpolate(pop, [0, 1], [0.6, 1])),
				opacity: interpolate(f, [0, 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: 14,
				padding: '30px 44px',
				borderRadius: RADIUS.lg,
				background: COLORS.surface,
				border: `3px solid ${COLORS.accent}`,
				boxShadow: `0 0 0 10px ${COLORS.accentSoft}`,
				fontFamily: FONT_FAMILY,
				color: COLORS.text,
			}}
		>
			<div style={{display: 'flex', alignItems: 'center', gap: 16, fontSize: 54, fontWeight: 900}}>
				<svg width={52} height={52} viewBox="0 0 52 52">
					<circle cx={26} cy={26} r={24} fill={COLORS.accent} />
					<path d="M15 27 l8 8 l15 -17" fill="none" stroke={COLORS.navy} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - check)} />
				</svg>
				<span>
					<span dir="ltr" style={{unicodeBidi: 'isolate'}}>Skill</span> جديد انفتح
				</span>
				<span dir="ltr" style={{color: COLORS.accent, fontVariantNumeric: 'tabular-nums', unicodeBidi: 'isolate'}}>
					{counted}/{total}
				</span>
			</div>
			<div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 36, fontWeight: 700, color: COLORS.textMuted}}>
				<span style={{width: 16, height: 16, borderRadius: 999, background: SKILL_COLORS[category]}} />
				<span>{name}</span>
				<span style={{fontSize: 26}}>· {SKILL_LABELS_AR[category]}</span>
				{stars > 0 ? <span style={{color: COLORS.accent}}>{'★'.repeat(stars)}</span> : null}
			</div>
			{requester ? <div style={{fontSize: 30, color: COLORS.textMuted}}>بطلب من {requester}</div> : null}
		</div>
	);
};
