/**
 * SketchToObject (2026-12-22, from Jacob's Muse send of Nocta Digital's studio film: "This is sick and we need to make one of
 * these for campusAI app"). BUILT FROM MUSE'S BEAT NOTES, NOT FROM FRAMES: the reel would not open logged out and his
 * Chrome was not connected, so timing and look have never been checked against the original.
 *
 * The idea: one unbroken 3D camera move where the pointer is the character. Questions land on a desk, the pointer presses
 * a chunky button, then draws a single line; the line folds up off the page into an object, colour rises through it, and
 * the object takes off with the camera going with it. Theirs is a paper plane. Ours is the cap a student leaves with,
 * CampusAI red for the pointer and the ribbon only, warm desk and dusk sky instead of their purple room.
 *
 * It folds for real: the drawn shape is the cap's flat pattern (a board and four tabs), each tab turns on its own hinge.
 *
 * Motion in numbers (30 fps): questions pop 11 frames apart (spring 13/190); the press is 5 frames down, spring back; the
 * line draws over 46 frames at a steady hand speed; tabs fold over 22 frames, 3 apart, on (0.45, 0, 0.2, 1); colour rises
 * over 16 frames as the notes scatter; an 9 frame dip before the toss; the toss is 46 frames, fast out, slowing at the top.
 *
 * Render with --gl=angle. Proof: src/trials/muse-1222-proofs-entry.tsx (SketchToObject-Proof-9x16).
 */
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Easing, Img, cancelRender, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { loadFont } from "@remotion/google-fonts/Inter";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { brand } from "../brand";

const { fontFamily: INTER, waitUntilDone } = loadFont("normal", { weights: ["600", "700"], subsets: ["latin"] });
const B = brand("campusai");
const RED = B.color.accent;
const CAP = "#221A1D";
const GOLD = "#F0B23A";
const PAPER = "#FFFDF9";
const INK = "#241A1C";
const FOLD = Easing.bezier(0.45, 0, 0.2, 1);
const OUT = Easing.bezier(0.16, 0.84, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ramp = (f: number, a: number, b: number, e: (t: number) => number = FOLD) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

export type SketchToObjectProps = {
  /** Two or three questions a student really asks, short. */
  questions: string[];
  /** What the button says. */
  button: string;
  /** The real capture on the laptop at the back of the desk, under public/, 16:10. */
  screen: string;
};

export const SKETCH = { press: 46, draw: [58, 104], fold: [108, 139], colour: [140, 156], dip: 160, toss: 169, top: 215, end: 262 } as const;

/* ------------------------------------------------------------ the flat pattern, one stroke */
const HALF_B = 0.86;
const HINGE = 0.5;
const TAB = 0.74;
const TAB_IN = 0.5;
const TAB_OUT = 0.6;
const YAW = Math.PI / 4;
type P2 = [number, number];
const rot = ([x, z]: P2, q: number): P2 => {
  const c = Math.cos((q * Math.PI) / 2), s = Math.sin((q * Math.PI) / 2);
  return [x * c - z * s, x * s + z * c];
};
/** The pen's path: along each side of the board, out round its tab and on. Then corner to centre, the tassel. */
const STROKE: P2[] = (() => {
  const out: P2[] = [[HALF_B, -HALF_B]];
  const reach = HINGE + TAB;
  for (let q = 0; q < 4; q++) {
    for (const p of [[HALF_B, -TAB_IN - 0.03], [reach, -TAB_OUT], [reach, TAB_OUT], [HALF_B, TAB_IN + 0.03], [HALF_B, -TAB_IN - 0.03], [HALF_B, HALF_B]] as P2[]) out.push(rot(p, q));
  }
  out.push([0, 0]);
  return out;
})();
const LENS = STROKE.slice(1).map((p, i) => Math.hypot(p[0] - STROKE[i][0], p[1] - STROKE[i][1]));
const TOTAL = LENS.reduce((a, b) => a + b, 0);
const alongStroke = (k: number) => {
  let d = k * TOTAL;
  for (let i = 0; i < LENS.length; i++) {
    if (d <= LENS[i] || i === LENS.length - 1) {
      const t = Math.min(1, d / LENS[i]);
      return { i, t, p: [STROKE[i][0] + (STROKE[i + 1][0] - STROKE[i][0]) * t, STROKE[i][1] + (STROKE[i + 1][1] - STROKE[i][1]) * t] as P2 };
    }
    d -= LENS[i];
  }
  return { i: 0, t: 0, p: STROKE[0] };
};

/* ------------------------------------------------------------ small parts */
const UNIT = new THREE.SphereGeometry(1, 40, 28);
export const Mat: React.FC<{ color: string; rough?: number; coat?: number; clip?: THREE.Plane[] }> = ({ color, rough = 0.62, coat = 0, clip }) => (
  <meshPhysicalMaterial color={color} roughness={rough} clearcoat={coat} clearcoatRoughness={0.25} metalness={0} side={THREE.DoubleSide} clippingPlanes={clip ?? null} clipShadows />
);
export const Box: React.FC<{ s: [number, number, number]; r?: number; p?: [number, number, number]; e?: [number, number, number]; color: string; rough?: number; coat?: number; clip?: THREE.Plane[] }> = ({ s, r = 0.05, p, e, color, rough, coat, clip }) => {
  const g = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 5, Math.min(r, Math.min(...s) / 2 - 0.0005)), [s[0], s[1], s[2], r]);
  return <mesh geometry={g} position={p} rotation={e} castShadow receiveShadow><Mat color={color} rough={rough} coat={coat} clip={clip} /></mesh>;
};
/** An inked line between two points on a flat sheet. */
const Line: React.FC<{ a: P2; b: P2; y?: number; w?: number; clip?: THREE.Plane[] }> = ({ a, b, y = 0.016, w = 0.026, clip }) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len < 0.002) return null;
  return (
    <group position={[(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2]} rotation={[0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0]}>
      <mesh><boxGeometry args={[len + w * 0.9, 0.012, w]} /><meshBasicMaterial color={INK} clippingPlanes={clip ?? null} /></mesh>
    </group>
  );
};

const makeText = (text: string, color: string, size: number) => {
  const c = document.createElement("canvas");
  const g = c.getContext("2d")!;
  const font = `700 ${size}px ${INTER}`;
  g.font = font;
  c.width = Math.ceil(g.measureText(text).width) + 20;
  c.height = Math.ceil(size * 1.4);
  g.font = font;
  g.fillStyle = color;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, c.width / 2, c.height / 2 + size * 0.04);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return { t, ratio: c.width / c.height };
};
/** A puffy pill with real type on its face. `h` is its height, the width follows the words. */
export const Pill: React.FC<{ text: string; h: number; depth: number; color: string; ink: string; pad?: number }> = ({ text, h, depth, color, ink, pad = 0.9 }) => {
  const { t, ratio } = useMemo(() => makeText(text, ink, 120), [text, ink]);
  const th = h * 0.6;
  const w = th * ratio + h * pad;
  return (
    <group>
      <Box s={[w, h, depth]} r={Math.min(h, depth) * 0.48} color={color} rough={0.38} coat={0.7} />
      <mesh position={[0, 0, depth / 2 + 0.004]}><planeGeometry args={[th * ratio, th]} /><meshBasicMaterial map={t} transparent toneMapped={false} /></mesh>
    </group>
  );
};

export const ARROW = (() => {
  const s = new THREE.Shape();
  // tip at the origin, body falling away to the lower right, as a pointer does
  const pts: P2[] = [[0, 0], [0, -1.0], [0.24, -0.78], [0.41, -1.16], [0.6, -1.08], [0.43, -0.7], [0.74, -0.68]];
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 8, curveSegments: 8 });
  g.translate(0.06, -0.09, -0.08);
  return g;
})();

/* ------------------------------------------------------------ the cap, in paper and then for real */
const tabShape = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -TAB_IN); s.lineTo(TAB, -TAB_OUT); s.lineTo(TAB, TAB_OUT); s.lineTo(0, TAB_IN); s.closePath();
  const g = new THREE.ShapeGeometry(s);
  g.rotateX(Math.PI / 2);
  return g;
})();
const PaperCap: React.FC<{ fold: (q: number) => number; clip?: THREE.Plane[] }> = ({ fold, clip }) => (
  <group>
    <mesh castShadow receiveShadow><boxGeometry args={[HALF_B * 2, 0.012, HALF_B * 2]} /><Mat color={PAPER} rough={0.9} clip={clip} /></mesh>
    {[0, 1, 2, 3].map((q) => <Line key={q} a={rot([HALF_B, -HALF_B], q)} b={rot([HALF_B, HALF_B], q)} clip={clip} />)}
    <Line a={[HALF_B, -HALF_B]} b={[0, 0]} clip={clip} />
    {[0, 1, 2, 3].map((q) => (
      <group key={q} rotation={[0, (-q * Math.PI) / 2, 0]}>
        <group position={[HINGE, -0.04, 0]} rotation={[0, 0, -fold(q) * 1.5]}>
          <mesh geometry={tabShape} castShadow receiveShadow><Mat color={PAPER} rough={0.9} clip={clip} /></mesh>
          <Line a={[0, -TAB_IN]} b={[TAB, -TAB_OUT]} clip={clip} />
          <Line a={[TAB, -TAB_OUT]} b={[TAB, TAB_OUT]} clip={clip} />
          <Line a={[TAB, TAB_OUT]} b={[0, TAB_IN]} clip={clip} />
        </group>
      </group>
    ))}
  </group>
);
const SKULL = (() => {
  const pts = [[0.0, -0.02], [0.52, -0.02], [0.58, -0.08], [0.655, -0.56], [0.65, -0.62], [0.62, -0.62], [0.6, -0.56], [0.54, -0.1], [0, -0.08]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(60), 72);
})();
/** `swing` leans the hanging tassel, in radians, x then z. */
export const RealCap: React.FC<{ swing: [number, number]; clip?: THREE.Plane[] }> = ({ swing, clip }) => {
  const cord = useMemo(() => {
    const e = HALF_B - 0.02;
    const c = new THREE.CatmullRomCurve3([v(0, 0.1, 0), v(e * 0.35, 0.085, -e * 0.4), v(e * 0.75, 0.08, -e * 0.78), v(e, 0.07, -e), v(e + 0.045, 0.01, -e - 0.045)]);
    return new THREE.TubeGeometry(c, 40, 0.022, 10);
  }, []);
  const e = HALF_B + 0.025;
  return (
    <group>
      <Box s={[HALF_B * 2, 0.1, HALF_B * 2]} r={0.045} color={CAP} rough={0.5} coat={0.35} clip={clip} />
      <mesh geometry={SKULL} castShadow receiveShadow><Mat color={CAP} rough={0.55} coat={0.25} clip={clip} /></mesh>
      <mesh geometry={UNIT} position={[0, 0.07, 0]} scale={[0.085, 0.05, 0.085]} castShadow><Mat color={GOLD} rough={0.35} coat={0.6} clip={clip} /></mesh>
      <mesh geometry={cord} castShadow><Mat color={GOLD} rough={0.45} coat={0.3} clip={clip} /></mesh>
      <group position={[e, 0.01, -e]} rotation={[swing[0], 0, swing[1]]}>
        <mesh position={[0, -0.13, 0]} castShadow><cylinderGeometry args={[0.02, 0.02, 0.27, 10]} /><Mat color={GOLD} clip={clip} /></mesh>
        <mesh geometry={UNIT} position={[0, -0.28, 0]} scale={0.062} castShadow><Mat color={GOLD} rough={0.35} coat={0.5} clip={clip} /></mesh>
        <mesh position={[0, -0.47, 0]} castShadow><cylinderGeometry args={[0.05, 0.1, 0.36, 24]} /><Mat color={GOLD} rough={0.7} clip={clip} /></mesh>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------ where everything is, as functions of the frame */
const PAPER_Y = 0.05;
const HOVER = 1.55;
const TOP_Y = 10.4;
const capPos = (f: number) => {
  const rise = ramp(f, SKETCH.fold[0] - 4, SKETCH.fold[1], FOLD);
  const float = Math.sin((f - SKETCH.fold[1]) * 0.12) * 0.03 * ramp(f, SKETCH.fold[1], SKETCH.fold[1] + 10);
  const dip = 0.34 * ramp(f, SKETCH.dip, SKETCH.toss - 1);
  const up = ramp(f, SKETCH.toss, SKETCH.top, OUT);
  const hold = Math.sin(Math.max(0, f - SKETCH.top) * 0.07) * 0.06;
  const y = PAPER_Y + 0.02 + (HOVER - PAPER_Y) * rise + float - dip + (TOP_Y - HOVER + 0.34) * up + hold;
  return v(Math.sin(up * Math.PI) * 0.55, y, 0.1 - up * 0.5);
};
const capTurn = (f: number): [number, number, number] => {
  const up = ramp(f, SKETCH.toss, SKETCH.top + 6, OUT);
  const show = ramp(f, SKETCH.fold[0], SKETCH.fold[1]);
  return [0.16 * show + 0.24 * up + Math.sin(up * Math.PI) * 0.45, YAW + 0.28 * show + up * Math.PI * 2.5 + (f > SKETCH.top ? (f - SKETCH.top) * 0.009 : 0), -0.1 * show + Math.sin(up * Math.PI * 2) * 0.22];
};
/** Smooth keys with no stop at each one (Hermite over uneven times). */
export const through = (f: number, keys: { t: number; p: THREE.Vector3 }[]) => {
  if (f <= keys[0].t) return keys[0].p.clone();
  const n = keys.length;
  if (f >= keys[n - 1].t) return keys[n - 1].p.clone();
  const i = keys.findIndex((k, j) => j < n - 1 && f < keys[j + 1].t && f >= k.t);
  const slope = (j: number) => (j <= 0 || j >= n - 1 ? v(0, 0, 0) : keys[j + 1].p.clone().sub(keys[j - 1].p).divideScalar(keys[j + 1].t - keys[j - 1].t));
  const a = keys[i], b = keys[i + 1], h = b.t - a.t, s = (f - a.t) / h, s2 = s * s, s3 = s2 * s;
  return a.p.clone().multiplyScalar(2 * s3 - 3 * s2 + 1).add(slope(i).multiplyScalar((s3 - 2 * s2 + s) * h)).add(b.p.clone().multiplyScalar(3 * s2 - 2 * s3)).add(slope(i + 1).multiplyScalar((s3 - s2) * h));
};
const camera = (f: number) => {
  const pos = through(f, [
    { t: 0, p: v(0, 10.4, 3.6) }, { t: 46, p: v(0, 9.2, 4.2) }, { t: 82, p: v(-0.12, 7.6, 4.0) }, { t: 112, p: v(-0.6, 6.0, 5.8) },
    { t: 142, p: v(0.3, 3.9, 7.7) }, { t: 166, p: v(0.55, 3.2, 8.0) },
  ]);
  const tgt = through(f, [
    { t: 0, p: v(0, 0, 0.35) }, { t: 46, p: v(0, 0, 0.5) }, { t: 82, p: v(0, 0, 0) }, { t: 112, p: v(0, 0.5, 0) }, { t: 142, p: v(0, 1.25, 0) }, { t: 166, p: v(0, 1.35, 0) },
  ]);
  // on the toss the camera goes with it, a few frames behind
  const follow = Math.max(0, capPos(f - 1.5).y - HOVER) * ramp(f, SKETCH.toss, SKETCH.toss + 3);
  const settle = ramp(f, SKETCH.toss + 10, SKETCH.top + 10);
  pos.y += follow - 0.9 * settle;
  pos.z -= 0.3 * settle;
  tgt.y += follow - 0.75 * settle;
  return { pos, tgt };
};
const world2 = (p: P2, y: number) => {
  const c = Math.cos(YAW), s = Math.sin(YAW);
  return v(p[0] * c + p[1] * s, y, -p[0] * s + p[1] * c + 0.1);
};
const BUTTON = v(0, 0.2, 2.0);
const pointer = (f: number) => {
  const press = 0.13 * (ramp(f, SKETCH.press - 5, SKETCH.press) - ramp(f, SKETCH.press + 1, SKETCH.press + 8));
  const onButton = BUTTON.clone().add(v(0.42, 0.3 - press, 0.1));
  if (f < SKETCH.press + 5) {
    const k = ramp(f, 6, 40, Easing.bezier(0.3, 0, 0.15, 1));
    return v(2.6, 1.6, 4.2).lerp(onButton, k).add(v(Math.sin(k * Math.PI) * -0.5, Math.sin(k * Math.PI) * 0.6, 0));
  }
  const start = world2(STROKE[0], PAPER_Y + 0.05);
  if (f < SKETCH.draw[0]) {
    const k = ramp(f, SKETCH.press + 5, SKETCH.draw[0]);
    return onButton.clone().lerp(start, k).add(v(0, Math.sin(k * Math.PI) * 0.7, 0));
  }
  const pen = world2(alongStroke(drawn(f)).p, PAPER_Y + 0.05);
  if (f < SKETCH.draw[1]) return pen;
  // lifts off, waits beside the cap, dips under it and flicks it up
  const wait = v(1.35, 1.25, 1.0), under = v(0.35, 0.5, 0.75);
  const k1 = ramp(f, SKETCH.draw[1], SKETCH.fold[1] - 4), k2 = ramp(f, SKETCH.dip - 6, SKETCH.toss - 1), k3 = ramp(f, SKETCH.toss - 1, SKETCH.toss + 14, OUT);
  return pen.lerp(wait, k1).lerp(under, k2).add(v(0.2 * k3, 1.5 * k3, 0));
};
const drawn = (f: number) => interpolate(f, SKETCH.draw as unknown as number[], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.06, 0.6, 0.96) });

/* ------------------------------------------------------------ the desk and what is on it */
const NOTES: { p: [number, number, number]; r: number; c: string; out: [number, number, number] }[] = [
  { p: [-1.62, 0.03, -0.95], r: 0.16, c: "#F7C76B", out: [-2.6, 3.4, -0.4] },
  { p: [-1.72, 0.03, 0.05], r: -0.1, c: "#F4A9A0", out: [-3.0, 2.6, 0.7] },
  { p: [-1.6, 0.03, 1.0], r: 0.08, c: "#FBE3B4", out: [-2.4, 3.0, 1.5] },
  { p: [1.64, 0.03, -0.85], r: -0.14, c: "#F4A9A0", out: [2.7, 3.2, -0.5] },
  { p: [1.72, 0.03, 0.2], r: 0.12, c: "#F7C76B", out: [3.1, 2.7, 0.5] },
  { p: [1.58, 0.03, 1.2], r: -0.06, c: "#FBE3B4", out: [2.3, 3.1, 1.6] },
];
const Notes: React.FC<{ f: number }> = ({ f }) => (
  <>
    {NOTES.map((n, i) => {
      const s = Math.max(0, f - SKETCH.colour[0] - 1 - (i % 3)) / 30;
      const y = Math.max(0.03, n.p[1] + n.out[1] * 1.5 * s - 5.2 * s * s);
      const fly = y > 0.031 ? s : 0.55;
      return (
        <group key={i} position={[n.p[0] + n.out[0] * Math.min(s, 0.95), y, n.p[2] + n.out[2] * Math.min(s, 0.95)]} rotation={[y > 0.04 ? fly * 5 : 0, n.r + (s ? fly * 2.4 : 0), y > 0.04 ? fly * -4 : 0]}>
          <Box s={[0.72, 0.018, 0.72]} r={0.008} color={n.c} rough={0.92} />
          {[-0.14, 0, 0.14].map((z, j) => <mesh key={z} position={[-0.05 * j, 0.0105, z]}><boxGeometry args={[0.46 - 0.1 * j, 0.004, 0.035]} /><meshBasicMaterial color="#7A4A3C" transparent opacity={0.45} /></mesh>)}
        </group>
      );
    })}
  </>
);
export const Laptop: React.FC<{ map: THREE.Texture }> = ({ map }) => (
  <group position={[0, 0.06, -2.15]}>
    <Box s={[3.0, 0.11, 1.9]} r={0.05} color="#E9E2DF" rough={0.4} coat={0.4} />
    <Box s={[2.6, 0.012, 1.0]} r={0.005} p={[0, 0.058, -0.25]} color="#CFC6C3" rough={0.8} />
    <group position={[0, 0.05, -0.95]} rotation={[-0.22, 0, 0]}>
      <Box s={[3.0, 1.98, 0.09]} r={0.04} p={[0, 0.99, 0]} color="#2A2224" rough={0.4} coat={0.4} />
      <mesh position={[0, 1.0, 0.048]}><planeGeometry args={[2.84, 1.775]} /><meshBasicMaterial map={map} toneMapped={false} /></mesh>
    </group>
  </group>
);
export const Mug: React.FC = () => (
  <group position={[2.25, 0, -1.55]}>
    <mesh position={[0, 0.36, 0]} castShadow receiveShadow><cylinderGeometry args={[0.36, 0.33, 0.72, 48, 1, true]} /><Mat color="#FFF4EA" rough={0.35} coat={0.6} /></mesh>
    <mesh position={[0, 0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.35, 48]} /><Mat color="#5A3426" rough={0.3} /></mesh>
    <mesh position={[0.42, 0.36, 0]} castShadow><torusGeometry args={[0.18, 0.05, 14, 40]} /><Mat color="#FFF4EA" rough={0.35} coat={0.6} /></mesh>
  </group>
);
export const Books: React.FC = () => (
  <group position={[-2.35, 0, -1.7]} rotation={[0, 0.18, 0]}>
    <Box s={[1.2, 0.2, 1.6]} r={0.04} p={[0, 0.1, 0]} color="#B9525A" />
    <Box s={[1.1, 0.16, 1.5]} r={0.04} p={[0.04, 0.28, 0]} e={[0, 0.12, 0]} color="#F0D9C4" />
    <Box s={[1.0, 0.18, 1.35]} r={0.04} p={[0, 0.45, 0]} e={[0, -0.1, 0]} color="#E7A24F" />
  </group>
);
const CLOUDS: { p: [number, number, number]; s: number }[] = [
  { p: [-3.3, 8.4, -5.5], s: 1.1 }, { p: [3.4, 10.3, -6.5], s: 1.25 }, { p: [-3.0, 12.4, -7.5], s: 1.0 }, { p: [3.5, 6.6, -4.5], s: 0.7 },
];
export const Cloud: React.FC<{ p: [number, number, number]; s: number; f: number }> = ({ p, s, f }) => (
  <group position={[p[0] + f * 0.0018, p[1], p[2]]} scale={s}>
    {([[0, 0, 0, 0.8], [0.8, -0.12, 0.1, 0.6], [-0.8, -0.14, 0, 0.58], [0.35, 0.42, -0.1, 0.56], [-0.35, 0.34, 0.1, 0.5], [1.35, -0.28, 0, 0.36], [-1.3, -0.3, 0, 0.36]] as const).map(([x, y, z, r], i) => (
      <mesh key={i} geometry={UNIT} position={[x, y, z]} scale={r}><meshStandardMaterial color="#FFFFFF" roughness={1} emissive="#FFE3D6" emissiveIntensity={0.5} /></mesh>
    ))}
  </group>
);
/** The red ribbon the cap pulls out of the page on the way up. */
const Ribbon: React.FC<{ f: number }> = ({ f }) => {
  const geo = useMemo(() => {
    if (f < SKETCH.toss + 2) return null;
    const tail = SKETCH.toss + Math.max(0, f - SKETCH.toss - 16);
    if (f - tail < 1) return null;
    const pts = Array.from({ length: 26 }, (_, i) => {
      const t = tail + ((f - 1.2 - tail) * i) / 25;
      const p = capPos(t), a = t * 0.42, r = 0.3 * Math.min(1, (f - t) / 8);
      return p.add(v(Math.cos(a) * r, -0.45, Math.sin(a) * r));
    });
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 110, 0.03, 10);
    return g;
  }, [f]);
  const gone = 1 - ramp(f, SKETCH.top - 6, SKETCH.top + 10);
  if (!geo || gone < 0.02) return null;
  return <mesh geometry={geo}><meshPhysicalMaterial color={RED} roughness={0.35} clearcoat={0.6} transparent opacity={gone} /></mesh>;
};

export const Env: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    gl.localClippingEnabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.3;
    pm.dispose();
  }, [gl, scene]);
  return null;
};
/** The first frame a render tab draws can miss the scene; draw it once more after mount. */
export const Kick: React.FC = () => {
  const { advance } = useThree();
  useEffect(() => {
    const h = delayRender("sketch-to-object first frame");
    const t = setTimeout(() => { advance(performance.now()); continueRender(h); }, 120);
    return () => clearTimeout(t);
  }, [advance]);
  return null;
};

const Scene: React.FC<{ p: SketchToObjectProps; map: THREE.Texture }> = ({ p, map }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const three = useThree();
  const cam = three.camera as THREE.PerspectiveCamera;
  const c = camera(f);
  cam.position.copy(c.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(c.tgt);
  cam.updateMatrixWorld();
  const face = cam.quaternion.clone();
  const cp = capPos(f), ct = capTurn(f);
  const done = drawn(f);
  const at = alongStroke(done);
  const folding = f >= SKETCH.fold[0] - 4;
  const col = ramp(f, SKETCH.colour[0], SKETCH.colour[1], Easing.inOut(Easing.quad));
  const level = cp.y - 0.95 + 1.35 * col;
  const above = [new THREE.Plane(v(0, 1, 0), -level)], below = [new THREE.Plane(v(0, -1, 0), level)];
  const pop = f >= SKETCH.colour[0] ? 1 + 0.12 * Math.sin(Math.min(1, (f - SKETCH.colour[0]) / 18) * Math.PI) : 1;
  const vel = (capPos(f).y - capPos(f - 3).y) / 3;
  const swing: [number, number] = [vel * 0.9 + Math.sin(f * 0.17) * 0.07, Math.sin(f * 0.13 + 1) * 0.08 - vel * 0.8];
  const ptr = pointer(f);
  const ptrGone = 1 - ramp(f, SKETCH.toss + 8, SKETCH.toss + 16);
  const press = ramp(f, SKETCH.press - 3, SKETCH.press) - spring({ frame: f - SKETCH.press - 1, fps, config: { damping: 9, stiffness: 220 } });
  const btn = spring({ frame: f - 14, fps, config: { damping: 13, stiffness: 170 } }) * (1 - ramp(f, SKETCH.press + 12, SKETCH.press + 22));
  return (
    <>
      <Env />
      <hemisphereLight args={["#FFF6EE", "#E2A08F", 0.62]} />
      <directionalLight position={[-4.5, 9 + Math.max(0, cp.y - 2), 5]} target-position={[0, 0, 0]} intensity={1.55} color="#FFE9D2" castShadow shadow-mapSize={[4096, 4096]} shadow-radius={7}
        shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-bias={-0.0004} shadow-normalBias={0.02} />
      <Box s={[9, 0.3, 6.4]} r={0.14} p={[0, -0.15, 0]} color="#E3AE92" rough={0.6} />
      <mesh position={[0, 1.2 - 6 * ramp(f, SKETCH.toss + 6, SKETCH.top - 8), -4.4]} receiveShadow><planeGeometry args={[40, 7]} /><meshStandardMaterial color="#EBA898" roughness={1} /></mesh>
      <mesh position={[0, -2.6, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 30]} /><meshStandardMaterial color="#D98F84" roughness={1} /></mesh>
      <Laptop map={map} />
      <Mug />
      <Books />
      <Box s={[3.0, 0.02, 3.1]} r={0.008} p={[0, PAPER_Y - 0.015, 0.1]} e={[0, -0.02, 0]} color="#FBF1E4" rough={0.95} />
      <Notes f={f} />
      {CLOUDS.map((k, i) => <Cloud key={i} {...k} f={f} />)}
      <Ribbon f={f} />
      {/* the drawn line, growing under the pointer's tip */}
      {!folding && f >= SKETCH.draw[0] ? (
        <group position={[0, PAPER_Y, 0.1]} rotation={[0, YAW, 0]}>
          {STROKE.slice(0, at.i + 1).map((a, i) => <Line key={i} a={a} b={i < at.i ? STROKE[i + 1] : at.p} />)}
        </group>
      ) : null}
      {folding ? (
        <group position={cp} rotation={ct} scale={pop}>
          {col < 1 ? <PaperCap fold={(q) => ramp(f, SKETCH.fold[0] + q * 3, SKETCH.fold[0] + 22 + q * 3)} clip={col > 0 ? above : undefined} /> : null}
          {col > 0 ? <RealCap swing={swing} clip={col < 1 ? below : undefined} /> : null}
        </group>
      ) : null}
      {p.questions.map((q, i) => {
        const k = spring({ frame: f - 4 - i * 11, fps, config: { damping: 13, stiffness: 190 } }) * (1 - ramp(f, SKETCH.press + 1 + i * 2, SKETCH.press + 9 + i * 2, Easing.in(Easing.cubic)));
        return k > 0.01 ? (
          <group key={q} position={[i % 2 ? 0.16 : -0.24, 0.55 + Math.sin(f * 0.09 + i * 2) * 0.03, -1.15 + i * 0.62]} quaternion={face} scale={k}>
            <Pill text={q} h={0.37} depth={0.2} color={i % 2 ? "#FFE3D8" : "#FFFFFF"} ink={INK} />
          </group>
        ) : null;
      })}
      {btn > 0.01 ? (
        <group position={BUTTON} quaternion={face} scale={[btn * (1 + press * 0.05), btn * (1 - press * 0.06), Math.max(0.05, btn * (1 - press * 0.55))]}>
          <Pill text={p.button} h={0.58} depth={0.4} color={RED} ink="#FFFFFF" pad={1.1} />
        </group>
      ) : null}
      {ptrGone > 0.01 ? (
        <group position={ptr} quaternion={face} scale={0.78 * ptrGone}>
          <mesh geometry={ARROW} rotation={[-0.62, -0.3, 0.04]} castShadow><Mat color={RED} rough={0.28} coat={0.9} /></mesh>
        </group>
      ) : null}
    </>
  );
};

export const SketchToObject: React.FC<SketchToObjectProps> = (p) => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const [map, setMap] = useState<THREE.Texture | null>(null);
  const [wait] = useState(() => delayRender("sketch-to-object capture and font"));
  useEffect(() => {
    const tex = new Promise<THREE.Texture>((res, rej) => new THREE.TextureLoader().load(staticFile(p.screen), res, undefined, rej));
    Promise.all([tex, waitUntilDone()]).then(([t]) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      setMap(t);
      continueRender(wait);
    }).catch(() => cancelRender(new Error(`sketch-to-object: could not load ${p.screen}`)));
  }, [p.screen, wait]);
  const logo = spring({ frame: f - SKETCH.top + 6, fps, config: { damping: 15, stiffness: 110 } });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #F6A892 0%, #FBCDB4 42%, #FFE9D6 100%)" }}>
      {map ? (
        <ThreeCanvas width={width} height={height} shadows flat camera={{ fov: 36, position: [0, 8, 3], near: 0.1, far: 80 }} gl={{ antialias: true, alpha: true }}>
          <Scene p={p} map={map} />
          <Kick />
        </ThreeCanvas>
      ) : null}
      <div style={{ position: "absolute", left: "50%", top: height * 0.69, width: width * 0.56, transform: `translate(-50%, ${(1 - logo) * 40}px) scale(${0.92 + 0.08 * logo})`, opacity: Math.min(1, logo * 1.3) }}>
        <Img src={staticFile(B.logo!.onLight)} style={{ width: "100%", display: "block" }} />
      </div>
    </AbsoluteFill>
  );
};
