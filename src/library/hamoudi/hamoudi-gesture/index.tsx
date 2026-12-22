import {defineComponent} from '../../../engine/kit';
import schema from './schema';

/** Draws nothing: CuedHamoudi reads hamoudi-* layers and turns them into pose beats. */
export default defineComponent(schema, () => null);
