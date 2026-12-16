import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CUSTOM_SHOTS} from '../custom-shots/registry';
import type {Scene} from '../schema/script';
import {COLORS, FONT_FAMILY} from '../tokens';
import {Hook} from './hook/Hook';
import {Outro} from './outro/Outro';
import {Proof} from './proof/Proof';
import {Request} from './request/Request';
import {Walkthrough} from './walkthrough/Walkthrough';

/** template id → component. The only place that knows every template. */
export const SceneRenderer: React.FC<{scene: Scene}> = ({scene}) => {
	switch (scene.template) {
		case 'hook':
			return <Hook scene={scene} />;
		case 'request':
			return <Request scene={scene} />;
		case 'walkthrough':
			return <Walkthrough scene={scene} />;
		case 'proof':
			return <Proof scene={scene} />;
		case 'outro':
			return <Outro scene={scene} />;
		case 'custom': {
			const Shot = CUSTOM_SHOTS[scene.props.shotId];
			if (!Shot) {
				return (
					<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', color: COLORS.fail, fontFamily: FONT_FAMILY, fontSize: 48}}>
						custom shot «{scene.props.shotId}» is not registered in src/custom-shots/registry.ts
					</AbsoluteFill>
				);
			}
			return <Shot scene={scene} props={scene.props.props} />;
		}
	}
};
