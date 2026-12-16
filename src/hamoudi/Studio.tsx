import {ContactShadows, Environment, Lightformer} from '@react-three/drei';
import {Bloom, EffectComposer, ToneMapping} from '@react-three/postprocessing';
import {type EffectComposer as EffectComposerImpl, ToneMappingMode} from 'postprocessing';
import React, {useRef} from 'react';
import * as THREE from 'three';
import {FrameSync} from './FrameSync';
import {COLORS} from './tokens';

export type StudioProps = {
	/** Scene background. Default null = transparent: put the brand navy behind the canvas in DOM so it stays exact (tone mapping would shift a 3D background). */
	background?: string | null;
	bloom?: boolean;
	/** Optional drei ContactShadows floor at this y (off by default: each Hamoudi draws its own soft contact shadow). */
	floorY?: number | null;
	shadowScale?: number;
	/** neutral (Khronos PBR Neutral) keeps brand hues exact; agx/aces are filmic. */
	toneMapping?: 'neutral' | 'agx' | 'aces';
	/** Inside Remotion's <ThreeCanvas> (default). Set false in a plain R3F <Canvas>. */
	remotion?: boolean;
	children?: React.ReactNode;
};

/**
 * Studio look for حمّودي: warm key, teal rim, a procedural light-former environment
 * used for reflections only, contact shadows, selective bloom (only HDR emissives glow),
 * and AgX/ACES tone mapping as the final pass.
 */
export const Studio: React.FC<StudioProps> = ({background = null, bloom = true, floorY = null, shadowScale = 6, toneMapping = 'neutral', remotion = true, children}) => {
	const composer = useRef<EffectComposerImpl>(null);
	return (
	<>
		{background ? <color attach="background" args={[background]} /> : null}
		<ambientLight intensity={0.25} color="#FFF6EA" />
		<directionalLight position={[-3, 5, 5]} intensity={2.1} color="#FFF4E8" />
		<directionalLight position={[4, 2, -4]} intensity={2.2} color={COLORS.teal} />
		<directionalLight position={[3, -1, 4]} intensity={0.35} color="#9FB0C6" />
		{/* reflections only: soft box overhead, strip lights at the sides, teal kicker behind */}
		<Environment resolution={256} frames={1} environmentIntensity={0.7}>
			<Lightformer form="rect" intensity={1.3} position={[0, 5, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 4, 1]} />
			<Lightformer form="rect" intensity={1.2} position={[-5, 1, 2]} rotation={[0, Math.PI / 2, 0]} scale={[2, 6, 1]} />
			<Lightformer form="rect" intensity={0.8} position={[5, 1, 3]} rotation={[0, -Math.PI / 2, 0]} scale={[2, 6, 1]} />
			<Lightformer form="ring" intensity={1.5} color={COLORS.teal} position={[3, 1, -5]} scale={3} />
			<Lightformer form="rect" intensity={0.6} color="#18304A" position={[0, -4, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[10, 10, 1]} />
		</Environment>
		{floorY !== null ? <ContactShadows position={[0, floorY, 0]} scale={shadowScale} blur={2.6} far={3} opacity={0.55} resolution={512} color="#02060B" /> : null}
		{children}
		<EffectComposer ref={composer} multisampling={0} frameBufferType={THREE.HalfFloatType}>
			<Bloom mipmapBlur luminanceThreshold={0.72} luminanceSmoothing={0.25} intensity={bloom ? 1.1 : 0} radius={0.65} />
			<ToneMapping mode={toneMapping === 'agx' ? ToneMappingMode.AGX : toneMapping === 'aces' ? ToneMappingMode.ACES_FILMIC : ToneMappingMode.NEUTRAL} />
		</EffectComposer>
		{remotion ? <FrameSync isReady={() => (composer.current?.passes.length ?? 0) >= 2} /> : null}
	</>
	);
};
