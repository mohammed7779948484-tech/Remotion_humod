import {defineComponent} from '../../../engine/kit';
import schema from './schema';

/** Renders nothing: the engine turns camera layers into focus keys for the scene <Camera>. */
export default defineComponent(schema, () => null);
