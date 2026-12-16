import {RoundedBox} from '@react-three/drei';
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Screen} from '../face/Screen';
import {COLORS, SKILL_COLORS, type SkillId} from '../tokens';
import type {HandPose} from '../types';
import type {HamoudiMaterials} from './materials';

const TEAL_HDR = (k: number) => new THREE.Color(COLORS.teal).multiplyScalar(k);

/** Signature item placeholder: navy band and cups with glowing teal LED rings. */
export const Headphones: React.FC<{m: HamoudiMaterials}> = ({m}) => (
	<group position={[0, 0.1, 0]}>
		<mesh material={m.gear} scale={[0.96, 0.95, 1]}>
			<torusGeometry args={[1.05, 0.07, 16, 64, Math.PI]} />
		</mesh>
		{[-1, 1].map((s) => (
			<group key={s} position={[s * 0.98, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
				<mesh material={m.gear}>
					<cylinderGeometry args={[0.32, 0.32, 0.16, 48]} />
				</mesh>
				<mesh material={m.gear} position={[0, -s * 0.09, 0]}>
					<cylinderGeometry args={[0.2, 0.24, 0.04, 48]} />
				</mesh>
				<mesh material={m.led} position={[0, -s * 0.095, 0]} rotation={[Math.PI / 2, 0, 0]}>
					<torusGeometry args={[0.2, 0.022, 12, 48]} />
				</mesh>
			</group>
		))}
	</group>
);

/** A floating Rayman-style mitten. `point` extends the index finger. */
export const Hand: React.FC<{m: HamoudiMaterials; side: -1 | 1; pose: HandPose; base: [number, number, number]; bob: number}> = ({m, side, pose, base, bob}) => {
	const pos: [number, number, number] = [base[0] + pose.offset[0], base[1] + pose.offset[1] + bob, base[2] + pose.offset[2]];
	const s = Math.max(pose.scale, 0.0001);
	return (
		<group position={pos} scale={s} rotation={[0.2, side * 0.5, side * -0.25]}>
			<mesh material={m.body} scale={[1, 0.88, 0.8]}>
				<sphereGeometry args={[0.24, 32, 24]} />
			</mesh>
			{/* thumb */}
			<mesh material={m.body} position={[-side * 0.17, 0.1, 0.06]} rotation={[0, 0, side * 0.6]}>
				<capsuleGeometry args={[0.065, 0.1, 6, 16]} />
			</mesh>
			{/* index finger: grows out with point */}
			<group position={[side * 0.16, 0.08, 0.08]} rotation={[0, 0, -side * (Math.PI / 2.4)]} scale={[1, 0.35 + 0.65 * pose.point, 1]}>
				<mesh material={m.body} position={[0, 0.12, 0]}>
					<capsuleGeometry args={[0.065, 0.2, 6, 16]} />
				</mesh>
			</group>
		</group>
	);
};

/** Navy tool pack with 6 cartridge slots that light up in earned skill colours. */
export const Backpack: React.FC<{m: HamoudiMaterials; skills: SkillId[]; pulse: number}> = ({m, skills, pulse}) => {
	const slots = useMemo(() => Array.from({length: 6}, (_, k) => k), []);
	return (
		<group position={[0, -0.05, -1.02]}>
			<RoundedBox args={[1.5, 1.35, 0.55]} radius={0.14} smoothness={4} material={m.gear} />
			{/* straps */}
			{[-0.45, 0.45].map((x) => (
				<RoundedBox key={x} args={[0.16, 1.2, 0.1]} radius={0.04} position={[x, 0.02, 0.3]} material={m.gear} />
			))}
			<RoundedBox args={[0.55, 0.12, 0.14]} radius={0.05} position={[0, 0.72, 0]} material={m.gear} />
			{slots.map((k) => {
				const skill = skills[k];
				const on = Boolean(skill);
				const col = on ? new THREE.Color(SKILL_COLORS[skill]).multiplyScalar(1.6 + pulse * 2) : new THREE.Color(COLORS.bezel);
				return (
					<group key={k} position={[0.76, 0.33 - Math.floor(k / 3) * 0.6, 0.17 - (k % 3) * 0.19]}>
						<RoundedBox args={[0.08, 0.5, 0.17]} radius={0.03} material={m.bezel} />
						<RoundedBox args={[0.06, 0.44, 0.13]} radius={0.03} position={[0.03, 0, 0]}>
							<meshBasicMaterial color={col} toneMapped={!on} />
						</RoundedBox>
					</group>
				);
			})}
		</group>
	);
};

/** Thruster beam: additive cone that fades along its length. */
const beamMaterial = () =>
	new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		blending: THREE.AdditiveBlending,
		side: THREE.DoubleSide,
		toneMapped: false,
		uniforms: {uColor: {value: TEAL_HDR(1.4)}, uTime: {value: 0}, uPower: {value: 1}},
		vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
		fragmentShader: /* glsl */ `
			uniform vec3 uColor; uniform float uTime; uniform float uPower; varying vec2 vUv;
			void main(){
				float fade = pow(1.0 - vUv.y, 3.0);
				float flick = 0.85 + 0.15 * sin(uTime * 40.0 + vUv.x * 30.0);
				gl_FragColor = vec4(uColor * fade * flick * 0.12 * uPower, 1.0);
			}`,
	});

/** Stage 5: hover ring + teal thruster under the body. */
export const HoverRig: React.FC<{m: HamoudiMaterials; time: number; y: number}> = ({m, time, y}) => {
	const beam = useMemo(beamMaterial, []);
	beam.uniforms.uTime.value = time;
	return (
		<group position={[0, y, 0]}>
			<mesh material={m.gear} rotation={[Math.PI / 2, 0, 0]}>
				<torusGeometry args={[0.85, 0.09, 20, 64]} />
			</mesh>
			<mesh material={m.led} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
				<torusGeometry args={[0.85, 0.035, 12, 64]} />
			</mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]}>
				<circleGeometry args={[0.74, 48]} />
				<meshBasicMaterial color={TEAL_HDR(0.9)} transparent opacity={0.6} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
			</mesh>
			<mesh position={[0, -0.34, 0]} rotation={[Math.PI, 0, 0]} material={beam}>
				<coneGeometry args={[0.7, 0.6, 48, 1, true]} />
			</mesh>
		</group>
	);
};

/** Stage 5 mini helper: a tiny cube with its own screen face. */
export const Helper: React.FC<{m: HamoudiMaterials; time: number; lookX: number; blink: number}> = ({m, time, lookX, blink}) => {
	const bob = Math.sin(time * 2.6) * 0.07;
	return (
		<group position={[-1.75, 0.95 + bob, 0.3]} rotation={[0.1, 0.25 + Math.sin(time * 1.3) * 0.15, 0.1 + Math.sin(time * 2.6) * 0.05]}>
			<RoundedBox args={[0.52, 0.48, 0.44]} radius={0.11} smoothness={4} material={m.body} />
			<RoundedBox args={[0.42, 0.36, 0.03]} radius={0.04} position={[0, 0, 0.215]} material={m.bezel} />
			<Screen width={0.36} height={0.3} position={[0, 0, 0.232]} exprFrom="mini" exprTo="mini" exprMix={1} lookX={lookX} lookY={0} blink={blink} mouthOpen={0} time={time} hasMouth={false} intensity={1.8} />
			<mesh material={m.led} position={[0, 0.3, 0]}>
				<sphereGeometry args={[0.035, 16, 12]} />
			</mesh>
			<mesh material={m.gear} position={[0, 0.27, 0]}>
				<cylinderGeometry args={[0.012, 0.012, 0.08, 8]} />
			</mesh>
		</group>
	);
};

/** Level-up burst: expanding rings and a deterministic spray of skill-coloured cubes. */
export const BurstFx: React.FC<{p: number}> = ({p}) => {
	const bits = useMemo(() => {
		const cols = Object.values(SKILL_COLORS);
		return Array.from({length: 36}, (_, i) => {
			const h = (n: number) => {
				const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
				return x - Math.floor(x);
			};
			const theta = h(1) * Math.PI * 2;
			const phi = (h(2) - 0.3) * 1.2;
			return {
				dir: new THREE.Vector3(Math.cos(theta) * Math.cos(phi), Math.sin(phi) + 0.3, Math.sin(theta) * Math.cos(phi)).normalize(),
				speed: 1.6 + h(3) * 1.8,
				size: 0.05 + h(4) * 0.07,
				spin: h(5) * 10,
				color: new THREE.Color(cols[i % cols.length]).multiplyScalar(2.2),
			};
		});
	}, []);
	if (p <= 0 || p >= 1) return null;
	const e = 1 - Math.pow(1 - p, 3);
	const fade = 1 - p;
	return (
		<group position={[0, 0, 0]}>
			{[0, 0.12].map((d, i) => {
				const q = Math.min(Math.max((p - d) / (1 - d), 0), 1);
				const r = 0.6 + 2.6 * (1 - Math.pow(1 - q, 2));
				return (
					<mesh key={i} rotation={[Math.PI / 2 - 0.55, 0, 0]} scale={[r, r, 1]}>
						<torusGeometry args={[1, 0.012, 8, 128]} />
						<meshBasicMaterial color={TEAL_HDR(2.5)} transparent opacity={(1 - q) * 0.7} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
					</mesh>
				);
			})}
			{bits.map((b, i) => (
				<mesh key={i} position={b.dir.clone().multiplyScalar(0.7 + b.speed * e)} rotation={[b.spin * p, b.spin * p * 0.7, 0]} scale={b.size * Math.min(1, fade * 2)}>
					<boxGeometry />
					<meshBasicMaterial color={b.color} toneMapped={false} />
				</mesh>
			))}
		</group>
	);
};

/** Soft contact shadow on the floor. Shrinks and fades as the body leaves the ground. */
export const BlobShadow: React.FC<{y: number; air: number; scale: number}> = ({y, air, scale}) => {
	const tex = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = c.height = 128;
		const x = c.getContext('2d')!;
		const g = x.createRadialGradient(64, 64, 2, 64, 64, 64);
		g.addColorStop(0, 'rgba(2,6,11,0.85)');
		g.addColorStop(0.45, 'rgba(2,6,11,0.45)');
		g.addColorStop(1, 'rgba(2,6,11,0)');
		x.fillStyle = g;
		x.fillRect(0, 0, 128, 128);
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;
		return t;
	}, []);
	const k = 1 / (1 + air * 0.9);
	return (
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} scale={[2.6 * scale * k, 2.2 * scale * k, 1]} renderOrder={-1}>
			<planeGeometry />
			<meshBasicMaterial map={tex} transparent opacity={0.75 * k} depthWrite={false} toneMapped={false} />
		</mesh>
	);
};
