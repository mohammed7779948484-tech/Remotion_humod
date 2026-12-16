import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {SkillUnlockedBadge} from '../../primitives/overlays/SkillUnlockedBadge';
import {Tag} from '../../primitives/overlays/Tag';
import {ScreenText} from '../../primitives/text/ScreenText';
import {SAFE} from '../../tokens';
import {CuedHamoudi} from '../shared';
import type {OutroScene} from './schema';

const GIFT = {whatsapp: 'الطريقة كاملة توصلك واتساب', email: 'الطريقة كاملة توصلك إيميل', none: null} as const;

/**
 * OUTRO / CTA (last ~5 s): «Skill جديد انفتح ✓ N/100» (missions), then the call to action card,
 * Hamoudi happy in the centre. The CTA wording is `screen.headline` (e.g. «اكتب مهمتي الجاية»).
 */
export const Outro: React.FC<{scene: OutroScene}> = ({scene}) => {
	const {fps} = useVideoConfig();
	const {skill, gift, keyword} = scene.props;
	const ctaAt = skill ? Math.round(0.9 * fps) : 2;
	return (
		<AbsoluteFill>
			{skill ? (
				<div style={{position: 'absolute', top: SAFE.text.top + 30, left: SAFE.text.left, right: SAFE.text.left, display: 'flex', justifyContent: 'center'}}>
					<SkillUnlockedBadge name={skill.name} category={skill.category} count={skill.count} total={skill.total} requester={skill.requester?.name} stars={skill.stars} startFrame={2} />
				</div>
			) : null}
			<div style={{position: 'absolute', top: skill ? 560 : 360, left: SAFE.text.left, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
				<ScreenText value={scene.screen} startFrame={ctaAt} />
				{keyword ? <Tag tone="accent">{keyword}</Tag> : null}
				{GIFT[gift] ? <Tag tone="muted">{GIFT[gift]}</Tag> : null}
			</div>
			<CuedHamoudi scene={scene} />
		</AbsoluteFill>
	);
};
