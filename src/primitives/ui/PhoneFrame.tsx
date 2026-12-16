import React from 'react';
import {COLORS, FONT_FAMILY} from '../../tokens';

export const PHONE = {width: 600, height: 1130, bezel: 18, radius: 76} as const;

/**
 * A neutral, brand-free phone (no real device or OS branding). Pure CSS so it renders fast and crisp.
 * Children are the screen content; `screenBg` defaults to a light app screen.
 * New code: no ready-made Remotion phone mockup with RTL app UI existed (see agent/05-reuse-first).
 */
export const PhoneFrame: React.FC<{children?: React.ReactNode; screenBg?: string; style?: React.CSSProperties; time?: string}> = ({children, screenBg = COLORS.phoneScreen, style, time = '9:41'}) => (
	<div
		data-qa-box="phone"
		style={{
			width: PHONE.width,
			height: PHONE.height,
			borderRadius: PHONE.radius,
			background: COLORS.phoneBody,
			padding: PHONE.bezel,
			boxSizing: 'border-box',
			boxShadow: '0 40px 90px rgba(2, 8, 16, 0.55), inset 0 0 0 2px rgba(159,176,198,0.25)',
			position: 'relative',
			...style,
		}}
	>
		<div style={{width: '100%', height: '100%', borderRadius: PHONE.radius - PHONE.bezel, background: screenBg, overflow: 'hidden', position: 'relative', fontFamily: FONT_FAMILY}}>
			<div style={{height: 58, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', direction: 'ltr', fontSize: 24, fontWeight: 700, color: COLORS.phoneInk}}>
				<span>{time}</span>
				<span style={{width: 120, height: 32, borderRadius: 20, background: COLORS.phoneBody}} />
				<span style={{display: 'flex', gap: 6, alignItems: 'center'}}>
					<span style={{width: 26, height: 14, borderRadius: 4, border: `2px solid ${COLORS.phoneInk}`}} />
				</span>
			</div>
			<div style={{position: 'absolute', inset: '58px 0 0 0'}}>{children}</div>
		</div>
	</div>
);
