import {useMemo} from 'react';
import * as THREE from 'three';
import {COLORS} from '../tokens';

/** One shared set of materials per character instance (R3F does not own these, so we dispose them). */
export const useHamoudiMaterials = () => {
	const mats = useMemo(() => {
		const body = new THREE.MeshPhysicalMaterial({
			color: COLORS.body,
			roughness: 0.52,
			clearcoat: 0.35,
			clearcoatRoughness: 0.28,
			sheen: 0.6,
			sheenRoughness: 0.55,
			sheenColor: new THREE.Color('#FFF3E2'),
			// a faint warm self-light fakes the soft subsurface look of ceramic/vinyl
			emissive: new THREE.Color('#FFE9D2'),
			emissiveIntensity: 0.035,
		});
		const gear = new THREE.MeshPhysicalMaterial({color: COLORS.gear, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.2});
		const bezel = new THREE.MeshPhysicalMaterial({color: COLORS.bezel, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08});
		// glass: black + additive, so only reflections/specular add on top of the screen
		const glass = new THREE.MeshPhysicalMaterial({
			color: '#000000',
			roughness: 0.06,
			metalness: 0,
			clearcoat: 1,
			clearcoatRoughness: 0.02,
			transparent: true,
			blending: THREE.AdditiveBlending,
			depthWrite: false,
		});
		const led = new THREE.MeshBasicMaterial({color: new THREE.Color(COLORS.teal).multiplyScalar(2.2), toneMapped: false});
		return {body, gear, bezel, glass, led};
	}, []);
	return mats;
};

export type HamoudiMaterials = ReturnType<typeof useHamoudiMaterials>;

/** Rounded-rectangle frame with a rounded hole, extruded: the recessed screen bezel. */
export const makeBezelGeometry = (ow: number, oh: number, iw: number, ih: number, depth: number) => {
	const rr = (s: THREE.Shape | THREE.Path, w: number, h: number, r: number) => {
		const x = -w / 2;
		const y = -h / 2;
		s.moveTo(x + r, y);
		s.lineTo(x + w - r, y);
		s.quadraticCurveTo(x + w, y, x + w, y + r);
		s.lineTo(x + w, y + h - r);
		s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
		s.lineTo(x + r, y + h);
		s.quadraticCurveTo(x, y + h, x, y + h - r);
		s.lineTo(x, y + r);
		s.quadraticCurveTo(x, y, x + r, y);
		return s;
	};
	const shape = rr(new THREE.Shape(), ow, oh, 0.12) as THREE.Shape;
	shape.holes.push(rr(new THREE.Path(), iw, ih, 0.07) as THREE.Path);
	const g = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 4, curveSegments: 24});
	g.translate(0, 0, -depth / 2);
	return g;
};
