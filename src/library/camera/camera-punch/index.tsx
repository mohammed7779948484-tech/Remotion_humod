import {defineComponent} from '../../../engine/kit';
import schema from './schema';

/** Renders nothing: the engine turns camera layers into a snap focus key (brand/camera.ts focusAt). */
export default defineComponent(schema, () => null);
