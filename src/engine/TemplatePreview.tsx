import React from 'react';
import {AbsoluteFill} from 'remotion';
import {z} from 'zod';
import {FONT_FAMILY} from '../brand';
import {Background} from '../primitives';
import {buildTimeline, ScriptSchema, SceneSchema, type Script} from '../schema';
import {SceneProvider} from './SceneContext';
import {SceneRenderer} from './SceneRenderer';

export const TemplatePreviewSchema = z.object({scene: z.record(z.string(), z.unknown())});

/** Wrap one scene in a minimal valid script for previews, catalog stills and `hamoudi preview-scene`. */
export const previewScript = (scene: unknown): Script => {
	const parsed = SceneSchema.parse(scene);
	return ScriptSchema.parse({
		meta: {id: `preview-${parsed.id}`, title: 'preview', kind: 'discovery'},
		hamoudi: {stage: 3, skills: ['study', 'work']},
		skillCounter: {count: 13, total: 100},
		sound: {music: 'none', sfx: false},
		scenes: [
			parsed.template === 'hook' ? parsed : {id: 'p-hook', template: 'hook', screen: {headline: 'معاينة'}},
			...(parsed.template === 'hook' ? [] : [parsed]),
			{id: 'p-a', template: 'outro', screen: {headline: 'معاينة'}},
			{id: 'p-b', template: 'outro', screen: {headline: 'معاينة'}},
		],
	});
};

const indexOf = (script: Script, id: string) => script.scenes.findIndex((s) => s.id === id);

/** Studio preview of ONE template with its catalog example (no audio, estimated timing). */
export const TemplatePreview: React.FC<z.infer<typeof TemplatePreviewSchema>> = ({scene}) => {
	const script = previewScript(scene);
	const index = indexOf(script, String(scene.id));
	const t = buildTimeline(script).scenes[index];
	return (
		<AbsoluteFill style={{fontFamily: FONT_FAMILY}}>
			<Background />
			<SceneProvider value={{script, sceneIndex: index, voice: null, voiceStartFrame: 0, durationInFrames: t.durationInFrames, qa: false, quality: 'final'}}>
				<SceneRenderer scene={script.scenes[index]} />
			</SceneProvider>
		</AbsoluteFill>
	);
};

export const previewDuration = (scene: unknown) => {
	const script = previewScript(scene);
	return buildTimeline(script).scenes[indexOf(script, String((scene as {id: string}).id))].durationInFrames;
};
