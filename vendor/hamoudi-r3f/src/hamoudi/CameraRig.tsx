import {useThree} from '@react-three/fiber';
import {useLayoutEffect} from 'react';

/** Points the default camera at a target (used for the 3/4 hero framing). */
export const CameraRig: React.FC<{position?: [number, number, number]; target?: [number, number, number]; fov?: number}> = ({position = [0, 0.8, 8.4], target = [0, 0.25, 0], fov = 30}) => {
	const camera = useThree((s) => s.camera);
	useLayoutEffect(() => {
		camera.position.set(...position);
		if ('fov' in camera) {
			camera.fov = fov;
		}
		camera.lookAt(...target);
		camera.updateProjectionMatrix();
	}, [camera, position[0], position[1], position[2], target[0], target[1], target[2], fov]);
	return null;
};
