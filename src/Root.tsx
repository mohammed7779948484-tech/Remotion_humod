import React from 'react';
import {Composition, Folder, Still} from 'remotion';
import sampleScript from '../episodes/0001-arabic-cv/script';
import {VIDEO} from './brand';
import './brand/fonts';
import {ComponentPreview, ComponentPreviewSchema, HamoudiVideo, previewDuration, ProofPlaceholder, TemplatePreview, TemplatePreviewSchema} from './engine';
import {COMPONENT_SCHEMAS} from './library/_registry/schemas';
import {buildTimeline, propsFromScript, ScriptSchema, TEMPLATE_SCHEMAS, VideoPropsSchema, type VideoProps} from './schema';

/**
 * HamoudiVideo: the only composition episodes render through (the pipeline passes real props).
 * Templates/*: one preview per registered template (its example); Looks/*: every look of every template.
 */
const looksOf = (t: (typeof TEMPLATE_SCHEMAS)[number]) => (t.looks ?? []).map((look) => ({look, scene: {...t.example, id: `${t.example.id}-${look}`, template: t.id, props: {...(t.example.props as object), look}}}));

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
			{TEMPLATE_SCHEMAS.map((t) => {
				const scene = {...t.example, template: t.id};
				return <Composition key={t.id} id={`Template-${t.id}`} component={TemplatePreview} schema={TemplatePreviewSchema} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={previewDuration(scene)} defaultProps={{scene}} />;
			})}
		</Folder>
		<Folder name="Looks">
			{TEMPLATE_SCHEMAS.flatMap((t) =>
				looksOf(t).map(({look, scene}) => (
					<Composition key={`${t.id}-${look}`} id={`Look-${t.id}-${look}`} component={TemplatePreview} schema={TemplatePreviewSchema} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={previewDuration(scene)} defaultProps={{scene}} />
				)),
			)}
		</Folder>
		<Folder name="Library">
			{COMPONENT_SCHEMAS.map((c) => (
				<Composition
					key={c.id}
					id={`Component-${c.id}`}
					component={ComponentPreview}
					schema={ComponentPreviewSchema}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={Math.max(30, Math.round(c.defaultSec * VIDEO.fps))}
					defaultProps={{id: c.id, props: c.example as Record<string, unknown>}}
				/>
			))}
		</Folder>
		<Folder name="Assets">
			<Still id="ProofPlaceholder" component={ProofPlaceholder} width={1080} height={2340} />
		</Folder>
	</>
);
