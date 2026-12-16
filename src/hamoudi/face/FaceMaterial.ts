import {shaderMaterial} from '@react-three/drei';
import {extend} from '@react-three/fiber';
import * as THREE from 'three';
import {COLORS, SKILL_COLORS, SKILL_ORDER} from '../tokens';

/**
 * The screen face. Every feature is a signed-distance shape evaluated per pixel,
 * so the face is razor sharp at any size, blends smoothly between expressions,
 * and outputs HDR teal (values above 1) that only the selective Bloom picks up.
 */
const vertex = /* glsl */ `
varying vec2 vUv;
void main() {
	vUv = uv;
	gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragment = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform vec3 uTeal;
uniform vec3 uCoral;
uniform vec3 uBg;
uniform float uIntensity;
uniform float uFail;
uniform float uFlash;

uniform vec4 uEyeL;
uniform vec4 uEyeR;
uniform float uEyeX;
uniform float uEyeArc;
uniform vec4 uBrowL;
uniform vec4 uBrowR;
uniform float uBrowW;
uniform vec2 uMouth[5];
uniform float uMouthFill;
uniform float uMouthW;
uniform float uDots;
uniform float uTalk;

uniform vec2 uLook;
uniform float uBlink;
uniform float uMouthOpen;
uniform float uHasMouth;
uniform float uPixel;
uniform float uWork;
uniform float uProgress;
uniform float uAccents;
uniform vec3 uSkill[6];

const float PI = 3.14159265;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float sdSeg(vec2 p, vec2 a, vec2 b) {
	vec2 pa = p - a, ba = b - a;
	float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
	return length(pa - ba * h);
}
float sdRBox(vec2 p, vec2 c, vec2 hs, float r) {
	vec2 q = abs(p - c) - hs + r;
	return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec2 bez(vec2 a, vec2 b, vec2 c, float t) {
	float s = 1.0 - t;
	return s * s * a + 2.0 * s * t * b + t * t * c;
}

/* Coverage and glow accumulators. */
float cov = 0.0;
float halo = 0.0;
float aa = 1.5;
void addShape(float d, float w) {
	cov = max(cov, w * (1.0 - smoothstep(-aa, aa, d)));
	halo = max(halo, w * exp(-max(d, 0.0) / 20.0));
}
void addStroke(float d, float lw, float w) { addShape(d - lw * 0.5, w); }

/* Ring arc open at the bottom, as the happy eyes. Angles follow the y-down canvas convention. */
float sdArc(vec2 p, vec2 c, float r, float a0, float a1) {
	vec2 q = p - c;
	float a = atan(q.y, q.x);
	if (a < 0.0) a += 2.0 * PI;
	if (a >= a0 && a <= a1) return abs(length(q) - r);
	vec2 e0 = c + r * vec2(cos(a0), sin(a0));
	vec2 e1 = c + r * vec2(cos(a1), sin(a1));
	return min(length(p - e0), length(p - e1));
}

void eye(vec2 p, vec4 e, vec2 look) {
	vec2 c = e.xy + look;
	float open = max(0.07, 1.0 - uBlink);
	float pill = 1.0 - uEyeX - uEyeArc;
	vec2 hs = vec2(e.z * 0.5, e.w * 0.5 * open);
	addShape(sdRBox(p, c, hs, min(hs.x, hs.y)), max(pill, 0.0));
	if (uEyeX > 0.001) {
		float d = min(sdSeg(p, c + vec2(-30.0, -30.0) * open, c + vec2(30.0, 30.0) * open), sdSeg(p, c + vec2(30.0, -30.0) * open, c + vec2(-30.0, 30.0) * open));
		addStroke(d, 18.0, uEyeX);
	}
	if (uEyeArc > 0.001) {
		addStroke(sdArc(p, c + vec2(0.0, 25.0), 44.0, PI * 1.1, PI * 1.9), 20.0, uEyeArc);
	}
}

/* Seven-segment digit inside a 28x48 box at o (top-left). */
float seg7(vec2 p, vec2 o, int dgt) {
	int m[10] = int[10](63, 6, 91, 79, 102, 109, 125, 7, 127, 111);
	int bits = m[dgt];
	vec2 q = p - o;
	float d = 1e5;
	vec2 A0 = vec2(4.0, 0.0), A1 = vec2(24.0, 0.0);
	if ((bits & 1) != 0) d = min(d, sdSeg(q, A0, A1));
	if ((bits & 2) != 0) d = min(d, sdSeg(q, vec2(28.0, 3.0), vec2(28.0, 21.0)));
	if ((bits & 4) != 0) d = min(d, sdSeg(q, vec2(28.0, 27.0), vec2(28.0, 45.0)));
	if ((bits & 8) != 0) d = min(d, sdSeg(q, vec2(4.0, 48.0), vec2(24.0, 48.0)));
	if ((bits & 16) != 0) d = min(d, sdSeg(q, vec2(0.0, 27.0), vec2(0.0, 45.0)));
	if ((bits & 32) != 0) d = min(d, sdSeg(q, vec2(0.0, 3.0), vec2(0.0, 21.0)));
	if ((bits & 64) != 0) d = min(d, sdSeg(q, vec2(4.0, 24.0), vec2(24.0, 24.0)));
	return d;
}

void main() {
	/* Face space: 512 x 512, y down, stretched over the screen like the approved renders. */
	vec2 p = vec2(vUv.x, 1.0 - vUv.y) * 512.0;
	vec2 raw = p;

	/* Stage 0: chunky pixels, rolling glitch bands. */
	float tStep = floor(uTime * 12.0);
	if (uPixel > 0.001) {
		float band = step(0.82, hash(vec2(floor(p.y / 40.0), tStep)));
		p.x += band * (hash(vec2(tStep, floor(p.y / 40.0))) - 0.5) * 60.0 * uPixel;
		float cell = mix(1.0, 24.0, uPixel);
		p = (floor(p / cell) + 0.5) * cell;
	}

	/* Stage 4: work UI pushes the face up and smaller. */
	float s = mix(1.0, 0.83, uWork);
	vec2 fp = vec2(256.0 + (p.x - 256.0) / s, p.y / s);
	aa = 1.5 / s;

	vec2 look = uLook * vec2(22.0, 14.0);
	eye(fp, uEyeL, look);
	eye(fp, uEyeR, look);

	if (uBrowW > 0.001) {
		vec2 bl = look * 0.5;
		addStroke(sdSeg(fp, uBrowL.xy + bl, uBrowL.zw + bl), 18.0, uBrowW);
		addStroke(sdSeg(fp, uBrowR.xy + bl, uBrowR.zw + bl), 18.0, uBrowW);
	}

	float mouthOn = uHasMouth;
	float talkK = smoothstep(0.02, 0.15, uMouthOpen) * uTalk;
	if (mouthOn > 0.001) {
		/* Happy mouth opens wider with speech instead of switching shape. */
		vec2 m[5];
		for (int i = 0; i < 5; i++) m[i] = uMouth[i];
		float grow = uMouthOpen * 34.0 * uMouthFill;
		m[1].y += grow * 0.5; m[2].y += grow; m[3].y += grow * 0.5;

		float dm = 1e5;
		float crossings = 0.0;
		vec2 prev = m[0];
		for (int k = 0; k < 2; k++) {
			vec2 a = m[k * 2], b = m[k * 2 + 1], c = m[k * 2 + 2];
			for (int i = 1; i <= 12; i++) {
				vec2 q = bez(a, b, c, float(i) / 12.0);
				dm = min(dm, sdSeg(fp, prev, q));
				if (((prev.y > fp.y) != (q.y > fp.y)) && (fp.x < (q.x - prev.x) * (fp.y - prev.y) / (q.y - prev.y) + prev.x)) crossings += 1.0;
				prev = q;
			}
		}
		/* Close the shape with the chord for the filled variant. */
		vec2 e0 = m[4], e1 = m[0];
		if (((e0.y > fp.y) != (e1.y > fp.y)) && (fp.x < (e1.x - e0.x) * (fp.y - e0.y) / (e1.y - e0.y) + e0.x)) crossings += 1.0;
		float inside = mod(crossings, 2.0);
		float dFill = inside > 0.5 ? -min(dm, sdSeg(fp, e0, e1)) : min(dm, sdSeg(fp, e0, e1));

		float curveW = uMouthW * (1.0 - talkK) * mouthOn;
		addStroke(dm, 18.0, curveW * (1.0 - uMouthFill));
		addShape(dFill - 3.0, curveW * uMouthFill);

		/* Talking mouth: a rounded slot whose height follows the voice. */
		float h = 14.0 + uMouthOpen * 60.0;
		addShape(sdRBox(fp, vec2(256.0, 372.0), vec2(46.0, h * 0.5), min(46.0, h * 0.5)), talkK * mouthOn);

		/* Thinking dots ripple left to right. */
		if (uDots > 0.001) {
			for (int i = 0; i < 3; i++) {
				float a = 0.3 + 0.7 * (0.5 + 0.5 * sin(uTime * 7.0 - float(i) * 1.2));
				addShape(length(fp - vec2(200.0 + float(i) * 56.0, 370.0)) - 16.0, uDots * (1.0 - talkK) * a * mouthOn);
			}
		}
	}

	vec3 ink = mix(uTeal, uCoral, uFail);
	vec3 col = uBg;
	/* Subtle teal haze in the glass. */
	col += uTeal * 0.06 * (1.0 - smoothstep(0.0, 0.75, length(vUv - vec2(0.5, 0.55))));

	vec3 extra = vec3(0.0);
	float extraCov = 0.0;

	/* Stage 4 work UI: progress bar, a code glyph and a live percentage. */
	if (uWork > 0.001) {
		float prog = clamp(uProgress, 0.0, 1.0);
		float frame = abs(sdRBox(raw, vec2(256.0, 390.0), vec2(146.0, 20.0), 8.0)) - 3.0;
		float fill = sdRBox(raw, vec2(118.0 + 142.0 * prog, 390.0), vec2(max(142.0 * prog - 4.0, 0.0), 12.0), 4.0);
		float code = min(min(sdSeg(raw, vec2(132.0, 436.0), vec2(116.0, 452.0)), sdSeg(raw, vec2(116.0, 452.0), vec2(132.0, 468.0))),
			min(sdSeg(raw, vec2(146.0, 470.0), vec2(160.0, 434.0)), min(sdSeg(raw, vec2(174.0, 436.0), vec2(190.0, 452.0)), sdSeg(raw, vec2(190.0, 452.0), vec2(174.0, 468.0)))));
		int pc = min(int(floor(prog * 100.0 + 0.5)), 99);
		float dg = min(seg7(raw, vec2(318.0, 428.0), pc / 10), seg7(raw, vec2(352.0, 428.0), pc - (pc / 10) * 10));
		float pct = min(sdSeg(raw, vec2(388.0, 474.0), vec2(408.0, 428.0)), min(length(raw - vec2(388.0, 436.0)) - 5.0, length(raw - vec2(408.0, 466.0)) - 5.0));
		float d = min(min(frame, fill), min(code - 3.5, min(dg - 3.0, pct - 2.5)));
		addShape(d, uWork);
	}

	/* Stage 5 multi-colour accents along the bottom of the screen. */
	if (uAccents > 0.001) {
		for (int k = 0; k < 6; k++) {
			float d = sdRBox(raw, vec2(118.0 + float(k) * 55.0, 462.0), vec2(22.0, 7.0), 3.0);
			float c = (1.0 - smoothstep(-1.5, 1.5, d)) * uAccents;
			extra = mix(extra, uSkill[k], c);
			extraCov = max(extraCov, c);
		}
	}

	col = mix(col, ink * uIntensity, cov);
	col += ink * halo * 0.22 * uIntensity;
	col = mix(col, extra * uIntensity, extraCov);

	/* Stage 0: scanlines, flicker, static. */
	if (uPixel > 0.001) {
		float scan = 0.55 + 0.45 * step(0.5, fract(raw.y / 10.0));
		float flicker = 0.75 + 0.25 * hash(vec2(tStep, 3.0));
		float grain = hash(floor(raw / 6.0) + tStep) * 0.05;
		col = mix(col, col * scan * flicker + uTeal * grain, uPixel);
	}

	/* Glass edge vignette. */
	vec2 v = abs(vUv - 0.5) * 2.0;
	col *= 1.0 - 0.35 * pow(max(v.x, v.y), 6.0);
	col = mix(col, vec3(2.0), uFlash);

	gl_FragColor = vec4(col, 1.0);
	#include <colorspace_fragment>
}
`;

const lin = (hex: string) => new THREE.Color(hex);

export const FaceMaterialImpl = shaderMaterial(
	{
		uTime: 0,
		uTeal: lin(COLORS.teal),
		uCoral: lin(COLORS.coral),
		uBg: lin(COLORS.screen),
		uIntensity: 1.6,
		uFail: 0,
		uFlash: 0,
		uEyeL: new THREE.Vector4(),
		uEyeR: new THREE.Vector4(),
		uEyeX: 0,
		uEyeArc: 0,
		uBrowL: new THREE.Vector4(),
		uBrowR: new THREE.Vector4(),
		uBrowW: 1,
		uMouth: Array.from({length: 5}, () => new THREE.Vector2()),
		uMouthFill: 0,
		uMouthW: 1,
		uDots: 0,
		uTalk: 1,
		uLook: new THREE.Vector2(),
		uBlink: 0,
		uMouthOpen: 0,
		uHasMouth: 1,
		uPixel: 0,
		uWork: 0,
		uProgress: 0,
		uAccents: 0,
		uSkill: SKILL_ORDER.map((k) => lin(SKILL_COLORS[k])),
	},
	vertex,
	fragment,
);

export type FaceMaterialType = InstanceType<typeof FaceMaterialImpl>;
export const FaceMaterial = extend(FaceMaterialImpl);
