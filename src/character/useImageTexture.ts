import {useEffect, useState} from 'react';
import {cancelRender, useDelayRender} from 'remotion';
import * as THREE from 'three';

/** Loads an image as a three.js texture and holds the render until it is ready (no blank proof frames). */
export const useImageTexture = (url: string | null): THREE.Texture | null => {
	const [tex, setTex] = useState<THREE.Texture | null>(null);
	const {delayRender, continueRender} = useDelayRender();
	useEffect(() => {
		if (!url) return;
		const handle = delayRender(`texture ${url}`);
		let t: THREE.Texture | null = null;
		new THREE.TextureLoader().load(
			url,
			(loaded) => {
				loaded.colorSpace = THREE.SRGBColorSpace;
				loaded.anisotropy = 4;
				t = loaded;
				setTex(loaded);
				continueRender(handle);
			},
			undefined,
			(err) => cancelRender(err instanceof Error ? err : new Error(`Could not load ${url}`)),
		);
		return () => {
			t?.dispose();
		};
	}, [url, delayRender, continueRender]);
	return tex;
};
