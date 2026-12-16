import React from 'react';
import {Composition, Still} from 'remotion';
import {ExpressionsSheet, StagesSheet} from './Sheets';
import {Readability} from './Readability';
import {Solo} from './Solo';
import {Showcase, SHOWCASE_FRAMES} from './Showcase';

export const Root: React.FC = () => (
	<>
		<Still id="ExpressionsSheet" component={ExpressionsSheet} width={1800} height={1560} />
		<Still id="StagesSheet" component={StagesSheet} width={1800} height={1640} />
		<Composition id="Showcase" component={Showcase} width={1080} height={1920} fps={30} durationInFrames={SHOWCASE_FRAMES} />
		<Still id="Readability" component={Readability} width={1080} height={1920} />
		<Still id="Solo" component={Solo} width={700} height={600} defaultProps={{expression: 'cocky' as const}} />
	</>
);
