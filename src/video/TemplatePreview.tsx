import React from 'react';
import {AbsoluteFill} from 'remotion';
import {z} from 'zod';
import {Background} from '../primitives/Background';
import {ScriptSchema, SceneSchema, type Script} from '../schema/script';
import {buildTimeline} from '../schema/timeline';
import {SceneRenderer} from '../templates';
import {FONT_FAMILY} from '../tokens';
import {SceneProvider} from './SceneContext';

export const TemplatePreviewSchema = z.object({scene: SceneSchema});

/** Wrap one scene in a minimal valid script (hook + scene + outro) for previews and catalog stills. */
export const previewScript = (scene: z.input<typeof SceneSchema>): Script => {
	const parsed = SceneSchema.parse(scene);
	return ScriptSchema.parse({
		meta: {id: `preview-${parsed.id}`, title: 'preview', kind: 'discovery'},
		hamoudi: {stage: 3, skills: ['study', 'work']},
		skillCounter: {count: 13, total: 100},
		scenes: [
			parsed.template === 'hook' ? parsed : {id: 'p-hook', template: 'hook', screen: {headline: 'معاينة'}},
			...(parsed.template === 'hook' ? [] : [parsed]),
			{id: 'p-a', template: 'outro', screen: {headline: 'معاينة'}},
			{id: 'p-b', template: 'outro', screen: {headline: 'معاينة'}},
		],
	});
};

/** Studio preview of ONE template with its catalog example (no audio, estimated timing). */
export const TemplatePreview: React.FC<z.infer<typeof TemplatePreviewSchema>> = ({scene}) => {
	const script = previewScript(scene);
	const index = script.scenes.findIndex((s) => s.id === scene.id);
	const t = buildTimeline(script).scenes[index];
	return (
		<AbsoluteFill style={{fontFamily: FONT_FAMILY}}>
			<Background />
			<SceneProvider value={{script, sceneIndex: index, voice: null, voiceStartFrame: 0, durationInFrames: t.durationInFrames, qa: false}}>
				<SceneRenderer scene={script.scenes[index]} />
			</SceneProvider>
		</AbsoluteFill>
	);
};

export const previewDuration = (scene: z.input<typeof SceneSchema>) => {
	const script = previewScript(scene);
	const index = script.scenes.findIndex((s) => s.id === scene.id);
	return buildTimeline(script).scenes[index].durationInFrames;
};
