# حمّودي: the 3D character (React Three Fiber)

A parametric, code-built version of the approved screen-face cube. One component renders every
expression and every growth stage. It runs inside Remotion videos (`@remotion/three`) and in any
plain R3F app.

## Stack

| Package | Version | Used for |
|---|---|---|
| three | 0.187 | renderer, physical materials |
| @react-three/fiber | 9.8 | React renderer for three |
| @react-three/drei | 10.7 | RoundedBox, Environment + Lightformer, ContactShadows, shaderMaterial |
| @react-three/postprocessing | 3.2 | selective Bloom (HDR emissives only), tone mapping |
| remotion / @remotion/three | 4.0.548 | frame-driven video |

WebGL2, not WebGPU: Remotion's headless Chrome renders WebGL reliably, and the postprocessing
stack is WebGL-only. The face is a GLSL SDF shader, so moving to WebGPU later means porting that
one shader to TSL.

## Folder layout

```
src/hamoudi/            the reusable character (copy this folder into any project)
  Hamoudi.tsx           the component
  Studio.tsx            lights, reflections, contact shadow, bloom, tone mapping
  FrameSync.tsx         makes Remotion capture complete frames (see "Remotion notes")
  CameraRig.tsx         3/4 hero camera
  face/FaceMaterial.ts  SDF screen-face shader (eyes, brows, mouth, dots, pixel mode, work UI)
  face/faceParams.ts    the 6 expressions as numbers (blendable)
  parts/                headphones, hands, backpack, hover rig, helper, level-up burst
  anim/presets.ts       animation library (pure functions of the frame)
  pose.ts, types.ts, tokens.ts
src/remotion/           Showcase video, the two reference sheets, readability test
src/standalone/         HamoudiLive: preview in a plain R3F <Canvas>
```

## Quick start

```bash
npm i
npm run studio                                   # Remotion Studio preview
npx remotion render Showcase out/showcase.mp4    # full showcase video
npx remotion still ExpressionsSheet out/expressions.png
npx remotion still StagesSheet out/stages.png
```

`remotion.config.ts` points at the pre-installed headless Chrome and sets the ANGLE GL backend.
Change `setBrowserExecutable` (or delete it) on another machine.

## Using the component in a Remotion composition

```tsx
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig, AbsoluteFill} from 'remotion';
import {Hamoudi, Studio, CameraRig, combinePoses, idle, abshirPop} from './hamoudi';

export const Scene = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#0E1B2C'}}>   {/* brand navy lives in DOM, stays exact */}
      <ThreeCanvas width={width} height={height} gl={{alpha: true}} camera={{fov: 30, position: [0, 1.3, 14]}}>
        <CameraRig position={[0, 1.3, 14]} target={[0, 0.2, 0]} />
        <Studio>
          <Hamoudi
            stage={3}
            skills={['study', 'code']}
            time={frame / fps}
            pose={combinePoses(idle(frame, fps), abshirPop(frame - 30, fps))}
          />
        </Studio>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
```

Rule: in Remotion, never animate with `useFrame`. Every preset is a pure function of the frame.

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `stage` | `0..5` | `1` | Growth stage. Body and face never change; stages only add items. |
| `expression` | `'neutral' \| 'cocky' \| 'think' \| 'oops' \| 'happy' \| 'smug'` | `'neutral'` | Static face. A pose can blend between two faces instead. |
| `mouthOpen` | `0..1` | `0` | Speech mouth. Drive it with voice amplitude (below). |
| `lookAt` | `[x, y]`, each `-1..1` | `[0, 0]` | Pupil direction on the screen. |
| `skills` | `SkillId[]` | `[]` | Lights the backpack slots (stage 3+) in order. |
| `signatureItem` | `'headphones' \| 'none'` | `'headphones'` | Placeholder until Mohammed picks his item. |
| `work` | `number \| null` | `null` | Stage-4 work UI: progress bar, `</>`, live %. `null` hides it. |
| `pose` | `Partial<Pose>` | | Output of the animation presets (see below). |
| `time` | seconds | `0` | Drives shader motion: thinking dots, glitch, thruster, helper bob. |
| `position`, `rotation`, `scale` | | 3/4 view | Placement. The default rotation is the approved 3/4 angle. |

Skill colours: study `#60A5FA`, work `#4ADE80`, design `#A78BFA`, media `#FB923C`,
business `#FACC15`, code `#2DD4BF`.

### Examples per prop

```tsx
<Hamoudi stage={0} />                                  // pixel screen, glitch, no mouth
<Hamoudi stage={1} expression="cocky" />               // «أبشر» face
<Hamoudi expression="neutral" mouthOpen={0.7} />       // talking
<Hamoudi lookAt={[0.8, 0.3]} />                        // looks right and down
<Hamoudi stage={2} pose={{handR: {offset: [0.4, 0.7, 0.3], point: 1, scale: 1}}} />  // points
<Hamoudi stage={3} skills={['study', 'work', 'design']} />
<Hamoudi stage={4} skills={allSkills} work={0.68} />   // screen shows 68 %
<Hamoudi stage={5} skills={allSkills} expression="happy" />  // hover ring, thruster, helper
<Hamoudi signatureItem="none" />
```

## Animation presets (`anim/presets.ts`)

Each takes `(frame, fps, options)` and returns a partial pose. Layer them with
`combinePoses(...)`: offsets (hop, lean, sway, turn, shake, look) add up, squash/scale multiply,
blink/glow/mouth take the max. Keep `idle` at the bottom of every stack.

| Preset | Use |
|---|---|
| `idle(frame, fps, seed)` | 2.5 % breathing squash, weight shift, random blinks, wandering gaze |
| `enter(frame, fps, {height, landAt})` | drops in, heavy landing squash, springs back |
| `hopStep(frame, fps, {steps, stride, height, dir, startX})` | locomotion, 16 frames per hop |
| `lookAt(x, y)` | eyes plus a slight body turn toward a point |
| `pointTap(frame, fps, {target, taps})` | stage 2+: right hand reaches, points and taps |
| `abshirPop(frame, fps, {popScale, hold})` | «أبشر»: anticipation, grows, says it (2 syllables), settles |
| `struggling(frame, fps)` | thinking dots, leans in, jitter, the odd glitch |
| `oopsFail(frame, fps, {from})` | flinch, X eyes, coral face, dizzy wobble |
| `levelUp(frame, fps)` | 4 s: anticipation, charge, burst, reform, awaken, settle. Returns `swapped` = when to switch `stage` |
| `exprChange(frame, from, to, start, dur)` | smooth blend between any two faces |
| `blinkAt(frame, fps, seed)` | the blink curve on its own |

Level-up between two stages:

```tsx
const l = levelUp(frame, fps);
<Hamoudi stage={l.swapped ? 2 : 1} pose={combinePoses(idle(frame, fps), l)} />
```

## Lip-sync to Mohammed's voice (later)

```tsx
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
const audio = useAudioData(staticFile('voice.mp3'));
const bins = audio ? visualizeAudio({audioData: audio, frame, fps, numberOfSamples: 16}) : [];
const mouthOpen = Math.min(1, (bins[1] + bins[2] + bins[3]) * 2.2);  // speech band
<Hamoudi mouthOpen={mouthOpen} />
```

## Standalone R3F

```tsx
import {HamoudiLive} from './standalone/HamoudiLive';
import {pointTap} from './hamoudi';
<HamoudiLive stage={2} expression="cocky" action={(f, fps) => pointTap(f % 60, fps)} />
```

In a plain `<Canvas>`, pass `remotion={false}` to `<Studio>`.

## Remotion notes

- Background: the canvas is transparent and the brand navy sits in the DOM behind it, so tone
  mapping never shifts it. `Studio background="#..."` puts a colour in 3D if you need one.
- Glow: only HDR emissives glow (face, LED rings, lit slots, burst). Bloom threshold 0.72.
- Tone mapping: Khronos PBR Neutral by default because it keeps the brand teal and coral true.
  `toneMapping="agx"` or `"aces"` for a filmic look.
- `FrameSync`: `ThreeCanvas` renders once per frame before child effects run, and the bloom
  composer is built over several React commits. Without it the first frame is blank and the face
  lags by a frame. `Studio` mounts it automatically.
- Render speed here (software WebGL, 4 cores): about 0.5 to 1 s per 1080×1920 frame.

## Rules kept

- No Yemeni or cultural motifs.
- The name «حمّودي» is never rendered as live text.
