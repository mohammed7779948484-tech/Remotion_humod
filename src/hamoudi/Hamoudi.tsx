import {RoundedBox} from '@react-three/drei';
import React, {useEffect, useMemo} from 'react';
import {Screen} from './face/Screen';
import {BlobShadow, BurstFx, Backpack, Hand, Headphones, Helper, HoverRig} from './parts/Parts';
import {makeBezelGeometry, useHamoudiMaterials} from './parts/materials';
import {mergePoses} from './pose';
import {BODY, SCREEN, VIEW_ROTATION} from './tokens';
import type {HamoudiProps} from './types';

const HALF = BODY.h / 2;
const HAND_REST: Record<'L' | 'R', [number, number, number]> = {L: [-1.4, -0.35, 0.55], R: [1.05, -0.62, 1.05]};

/**
 * حمّودي: a parametric character. Pure function of its props, so it renders identically
 * in Remotion (props from useCurrentFrame) and in a live R3F scene (props from a clock).
 * World units: the body is 1.8 wide, 1.75 tall; its feet rest on y = -0.875.
 */
export const Hamoudi: React.FC<HamoudiProps> = ({
	stage = 1,
	expression = 'neutral',
	mouthOpen,
	lookAt,
	skills = [],
	signatureItem = 'headphones',
	work = null,
	pose: poseIn,
	time = 0,
	position = [0, 0, 0],
	rotation = VIEW_ROTATION,
	scale = 1,
	screenSlot,
}) => {
	const m = useHamoudiMaterials();
	const bezelGeo = useMemo(() => makeBezelGeometry(1.5, 1.3, SCREEN.w, SCREEN.h, 0.06), []);
	useEffect(
		() => () => {
			Object.values(m).forEach((x) => x.dispose());
			bezelGeo.dispose();
		},
		[m, bezelGeo],
	);

	const pose = mergePoses(
		{exprFrom: expression, exprTo: expression, exprMix: 1},
		poseIn ?? {},
		mouthOpen !== undefined ? {mouthOpen} : {},
		lookAt ? {lookX: lookAt[0], lookY: lookAt[1]} : {},
	);

	const flying = stage >= 5;
	const lift = flying ? 0.45 + Math.sin(time * 2.2) * 0.05 : 0;
	const sq = pose.squash;
	const shakeX = pose.shake ? Math.sin(time * 91) * pose.shake : 0;
	const shakeY = pose.shake ? Math.cos(time * 77) * pose.shake * 0.6 : 0;
	m.body.emissiveIntensity = 0.035 + pose.glow * 0.9;
	m.body.emissive.set(pose.glow > 0.01 ? '#2DD4BF' : '#FFE9D2');
	const handBob = Math.sin(time * 2.4) * 0.04;
	const showHands = stage >= 2;

	return (
		<group position={position} rotation={rotation} scale={scale}>
			<group position={[pose.position[0], 0, pose.position[2]]}>
				<BlobShadow y={-HALF * pose.scale + 0.003} air={Math.max(0, pose.hop + lift + pose.position[1])} scale={pose.scale * Math.sqrt(1 / pose.squash)} />
			</group>
			<group position={[pose.position[0] + shakeX, pose.position[1] + shakeY, pose.position[2]]} scale={pose.scale}>
				<group position={[0, pose.hop + lift, 0]}>
					{/* squash/lean pivot sits on the floor under the body */}
					<group position={[0, -HALF, 0]} rotation={[pose.lean, pose.turn, -pose.sway]} scale={[1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)]}>
						<group position={[0, HALF, 0]}>
							<RoundedBox args={[BODY.w, BODY.h, BODY.d]} radius={BODY.r} smoothness={6} creaseAngle={0.5} material={m.body} castShadow />
							<mesh geometry={bezelGeo} material={m.bezel} position={[0, 0, BODY.d / 2 + 0.02]} />
							<mesh position={[0, 0, BODY.d / 2 + 0.006]} material={m.bezel}>
								<planeGeometry args={[SCREEN.w + 0.02, SCREEN.h + 0.02]} />
							</mesh>
							<Screen
								width={SCREEN.w}
								height={SCREEN.h}
								position={[0, 0, BODY.d / 2 + 0.014]}
								exprFrom={pose.exprFrom}
								exprTo={pose.exprTo}
								exprMix={pose.exprMix}
								lookX={pose.lookX}
								lookY={pose.lookY}
								blink={pose.blink}
								mouthOpen={pose.mouthOpen}
								time={time}
								hasMouth={stage >= 1}
								pixel={stage === 0 ? 1 : Math.min(pose.glitch, 1)}
								work={work === null ? 0 : 1}
								progress={work ?? 0}
								accents={stage >= 5 ? 1 : 0}
								fail={pose.fail}
								flash={pose.flash}
							/>
							{screenSlot ? <group position={[0, 0, BODY.d / 2 + 0.022]}>{screenSlot}</group> : null}
							{signatureItem === 'headphones' && <Headphones m={m} />}
							{stage >= 3 && <Backpack m={m} skills={skills.slice(0, 6)} pulse={pose.glow} />}
						</group>
					</group>
					{showHands && (
						<>
							<Hand m={m} side={-1} pose={pose.handL} base={HAND_REST.L} bob={handBob} />
							<Hand m={m} side={1} pose={pose.handR} base={HAND_REST.R} bob={-handBob} />
						</>
					)}
				</group>
				{flying && <HoverRig m={m} time={time} y={-HALF - 0.18 + lift} />}
				{flying && <Helper m={m} time={time} lookX={0.6} blink={pose.blink} />}
				<BurstFx p={pose.burst} />
			</group>
		</group>
	);
};
