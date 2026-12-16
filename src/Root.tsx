import React from 'react';
import {Composition, Folder, Still} from 'remotion';
import sampleScript from '../episodes/0001-arabic-cv/script';
import './primitives/text/font';
import {buildTimeline, propsFromScript, VideoPropsSchema, type VideoProps} from './schema/timeline';
import {ScriptSchema} from './schema/script';
import {TEMPLATE_EXAMPLES} from './templates/examples';
import {VIDEO} from './tokens';
import {HamoudiVideo} from './video/HamoudiVideo';
import {ProofPlaceholder} from './video/ProofPlaceholder';
import {previewDuration, TemplatePreview, TemplatePreviewSchema} from './video/TemplatePreview';

/**
 * HamoudiVideo: the only composition episodes render through (the pipeline passes real props).
 * In Studio it shows the sample episode with estimated timing; edit the props on the right to try scripts.
 * Templates/*: one preview per template, from its catalog example.
 */
export const RemotionRoot: React.FC = () => (
	<>
		<Composition
			id="HamoudiVideo"
			component={HamoudiVideo}
			schema={VideoPropsSchema}
			width={VIDEO.width}
			height={VIDEO.height}
			fps={VIDEO.fps}
			durationInFrames={300}
			defaultProps={propsFromScript(sampleScript) as VideoProps}
			calculateMetadata={({props}) => {
				// keep the timeline in sync when the script is edited in Studio (voices are kept when present)
				const script = ScriptSchema.parse(props.script);
				const voices = Object.fromEntries(props.timeline.scenes.map((s) => [s.id, s.voice]));
				const timeline = buildTimeline(script, voices);
				return {durationInFrames: timeline.totalFrames, props: {...props, script, timeline}, defaultOutName: script.meta.id};
			}}
		/>
		<Folder name="Templates">
			{Object.entries(TEMPLATE_EXAMPLES).map(([id, scene]) => (
				<Composition
					key={id}
					id={`Template-${id}`}
					component={TemplatePreview}
					schema={TemplatePreviewSchema}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={previewDuration(scene)}
					defaultProps={{scene: scene as never}}
				/>
			))}
		</Folder>
		<Folder name="Assets">
			<Still id="ProofPlaceholder" component={ProofPlaceholder} width={1080} height={2340} />
		</Folder>
	</>
);
