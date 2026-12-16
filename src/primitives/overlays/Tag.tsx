import React from 'react';
import {COLORS, FONT_FAMILY, RADIUS} from '../../tokens';

/** Small pill: step counter «2/3», «مهمة رقم 14», «صورة تجريبية», «دليل». */
export const Tag: React.FC<{children: React.ReactNode; tone?: 'accent' | 'muted' | 'fail'; style?: React.CSSProperties}> = ({children, tone = 'muted', style}) => (
	<div
		dir="rtl"
		data-qa-text="tag"
		style={{
			display: 'inline-flex',
			alignItems: 'center',
			gap: 8,
			padding: '8px 22px',
			borderRadius: RADIUS.pill,
			fontFamily: FONT_FAMILY,
			fontSize: 30,
			fontWeight: 800,
			background: tone === 'accent' ? COLORS.accent : tone === 'fail' ? COLORS.fail : COLORS.surfaceRaised,
			color: tone === 'muted' ? COLORS.textMuted : COLORS.navy,
			...style,
		}}
	>
		{children}
	</div>
);
