import type {CustomScene} from '../schema/custom';

/** Every custom shot component receives exactly this. Read timing/voice with useScene(). */
export type CustomShotProps = {
	scene: CustomScene;
	/** The scene's `props.props`, already validated by the shot's schema in the pipeline. */
	props: Record<string, unknown>;
};
