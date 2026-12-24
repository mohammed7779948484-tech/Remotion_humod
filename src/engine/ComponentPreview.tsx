import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {z} from 'zod';
import {FONT_FAMILY} from '../brand';
import {LIBRARY_COMPONENTS} from '../library/_registry/components';
import {Background} from '../primitives';
import {componentMeta} from '../schema';
import type {ComponentDef} from './component';

export const ComponentPreviewSchema = z.object({id: z.string(), props: z.record(z.string(), z.unknown())});

/** One library component alone on the brand background with its example props (Studio folder «Library», `npm run library-sheet`). */
export const ComponentPreview: React.FC<z.infer<typeof ComponentPreviewSchema>> = ({id, props}) => {
	const {durationInFrames} = useVideoConfig();
	const def = (LIBRARY_COMPONENTS as Record<string, ComponentDef>)[id];
	const meta = componentMeta(id);
	if (!def || !meta) return null;
	const parsed = meta.props.parse(props);
	const C = def.Component as React.FC<{props: unknown; durationInFrames: number}>;
	return (
		<AbsoluteFill style={{fontFamily: FONT_FAMILY}}>
			<Background />
			<C props={parsed} durationInFrames={durationInFrames} />
		</AbsoluteFill>
	);
};
