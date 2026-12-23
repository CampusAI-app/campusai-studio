/**
 * CameraMoves (2026-12-23, from two of Jacob's Muse sends the same afternoon: DAWE's "Your video isn't boring, it's
 * static", note "Love this. Opus 5.6 should be able to do this", and Sasha Faivert's Blender previz reel, note "we should
 * learn from this and try to add this to our studio"). Both reels were watched every 0.5 s and every 0.1 to 0.2 s at the joins.
 *
 * The idea, from DAWE: the camera move is picked by what the sentence means, never for decoration.
 *   push in   come closer, this is the part to read
 *   roll      something in the story is off
 *   orbit     there is a whole world around this
 *   pull out  now see where it really sits
 * The words stand inside the room (behind the subject, round it, on the floor), so they move with the camera.
 *
 * The method, from the previz reel: settle the camera path on grey blocks first, then make the finished shot along the
 * exact same path. Here that is literally one function: `poseAt` drives the finished camera AND the little camera on the
 * grey plan, so the two can never disagree. `view="split"` shows both (plan on top), `view="plan"` is the plan alone,
 * `view="final"` is the shot alone, and `view="guide"` is the grey blocks seen through the shot's own camera with no type:
 * the clip to hand a video model as its camera guide (that hand-off has not been tried; it costs money).
 *
 * Motion in numbers (30 fps), measured on DAWE: a shot holds 2.2 to 2.9 s and the camera never stops inside it; the next
 * room eats in from the edges through the old one in streaks over 0.5 s; big words arrive letter by letter from the left
 * with real motion blur over 0.2 to 0.3 s, small words one at a time; white hand-drawn arcs and arrows draw on after the
 * word and point the way the camera is going. One accent colour, from the previz reel.
 *
 * Motion blur is real: every frame is the average of `samples` moments across a half-open shutter.
 * Render with --gl=angle. Proof: src/trials/muse-1223-proofs-entry.tsx (CameraMoves-Split-4x5, CameraMoves-Proof-16x9),
 * on Jacob's Mac only; the captures it shows are not pushed, so record your own (`npm run flow`) and pass `screen`.
 */
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Easing, cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { brand } from "../brand";

const { fontFamily: INTER, waitUntilDone } = loadFont("normal", { weights: ["600", "900"], subsets: ["latin"] });
const B = brand("campusai");
const RED = "#EE2434"; // the accent, lifted a little so it still reads as CampusAI red under film light
const CREAM = "#FFF1E2";
const INK = "#1C1416";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 0.84, 0.3, 1);
const GLIDE = Easing.bezier(0.3, 0.16, 0.45, 0.94); // never fully still at either end
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ramp = (f: number, a: number, b: number, e: (t: number) => number = OUT) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

export type Move = "push" | "roll" | "orbit" | "pull";
type P3 = [number, number, number];
/** A line of type standing in the room. `cap` is the height of a capital in scene units (the laptop is 3 wide). */
export type SceneWord = {
  text: string;
  /** line: flat, facing front. arch: over the subject. ring: a band all the way round it. floorTop / floorBottom: lying on the ground round it. */
  shape: "line" | "arch" | "ring" | "floorTop" | "floorBottom";
  cap: number;
  at?: P3;
  /** Radius for every shape but line. */
  r?: number;
  color?: string;
  weight?: 600 | 900;
  /** Frames after the shot starts. */
  in: number;
};
/** A white hand-drawn mark: points it passes through, and when it draws on. */
export type SceneMark = { pts: P3[]; width?: number; in: number; for?: number; color?: string; arrow?: boolean };
export type CameraShot = {
  move: Move;
  /** Frames this shot is on, including the join into the next one. */
  frames: number;
  words: SceneWord[];
  marks?: SceneMark[];
  /** A different capture for this shot, same shape: a push in needs one cropped close enough to read. */
  screen?: string;
  /** Is the laptop on? Off reads as "something is wrong". */
  screenOn?: boolean;
};
export type CameraMovesProps = {
  shots: CameraShot[];
  /** A real capture under public/, about 1.55 wide to 1 tall. */
  screen: string;
  view?: "final" | "plan" | "split" | "guide";
  /** Moments averaged per frame. 8 for a real render, 1 for a quick look. */
  samples?: number;
  labels?: [string, string];
};

/** The join, in frames: 0.5 s at 30 fps, as measured. */
export const JOIN = 15;
export const cameraMovesFrames = (shots: CameraShot[]) => shots.reduce((n, s) => n + s.frames, 0) - JOIN * (shots.length - 1);

/* ------------------------------------------------------------ the camera: one function, two pictures */
type Pose = { pos: THREE.Vector3; tgt: THREE.Vector3; roll: number; fov: number };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Where the camera is, `f` frames into a shot of this move. Everything on screen reads this and nothing else. */
export const poseAt = (move: Move, f: number, frames: number): Pose => {
  const k = GLIDE(Math.min(1, Math.max(0, f / frames)));
  if (move === "push") return { pos: v(mix(-0.7, 0.42, k), mix(2.7, 1.72, k), mix(11.2, 5.0, k)), tgt: v(mix(0, 0.26, k), mix(1.5, 1.68, k), 0), roll: 0, fov: 36 };
  if (move === "roll") return { pos: v(mix(2.9, -0.5, k), mix(1.9, 2.5, k), mix(8.3, 7.4, k)), tgt: v(0.1, 1.72, -0.3), roll: mix(-0.03, 0.24, k), fov: 36 };
  if (move === "orbit") {
    const a = mix(-Math.PI * 1.28, Math.PI * 0.03, k), r = mix(10.4, 9.6, k);
    return { pos: v(Math.sin(a) * r, mix(2.0, 4.6, k), Math.cos(a) * r), tgt: v(0, 0.62, 0), roll: 0, fov: 36 };
  }
  const h = mix(4.8, 17, k), z = mix(3.2, 6.6, k);
  return { pos: v(0, h, z), tgt: v(0, 0, mix(0.1, 0.25, k)), roll: mix(-0.14, 0.05, k), fov: 36 };
};
const aim = (cam: THREE.PerspectiveCamera, p: Pose, aspect: number) => {
  cam.fov = p.fov; cam.aspect = aspect; cam.position.copy(p.pos); cam.up.set(0, 1, 0); cam.lookAt(p.tgt); cam.rotateZ(p.roll);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
};
/** Where you stand to watch the plan: far enough to see the whole path. */
const WATCH: Record<Move, { pos: P3; tgt: P3 }> = {
  push: { pos: [14.5, 8.6, 14], tgt: [-0.4, 0.7, 5] },
  roll: { pos: [9.5, 7.6, 13.5], tgt: [0.4, 0.9, 3.4] },
  orbit: { pos: [9, 17.5, 21], tgt: [0, 0.2, 0.4] },
  pull: { pos: [31, 13, 19], tgt: [0, 7.2, 2.4] },
};

/* ------------------------------------------------------------ layers: both pictures / finished only / plan only */
const BOTH = 0, FINAL = 1, PLAN = 2;
const only = <T extends THREE.Object3D>(o: T, layer: number) => { o.traverse((c) => c.layers.set(layer)); return o; };

/* ------------------------------------------------------------ surfaces */
const seeded = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const canvasTex = (w: number, h: number, paint: (g: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const fleck = (lo: number, hi: number, seed: number) => canvasTex(512, 512, (g, w, h) => {
  const r = seeded(seed), d = g.createImageData(w, h);
  for (let i = 0; i < d.data.length; i += 4) { const n = lo + r() * (hi - lo); d.data[i] = d.data[i + 1] = d.data[i + 2] = n; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
}, false);
const wood = () => canvasTex(1024, 512, (g, w, h) => {
  const r = seeded(77); g.fillStyle = "#5A3423"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 520; i++) { g.strokeStyle = r() > 0.5 ? `rgba(28,12,6,${r() * 0.3})` : `rgba(196,122,78,${r() * 0.16})`; g.lineWidth = 0.6 + r() * 2.4; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + r() * 14 - 7, w * 0.6, y + r() * 14 - 7, w, y + r() * 8 - 4); g.stroke(); }
});
/** Rug pile: soft mottling, so a big flat disc reads as cloth. */
const fibre = () => canvasTex(1024, 1024, (g, w, h) => {
  const r = seeded(31); g.fillStyle = "#c9c9c9"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26000; i++) { g.strokeStyle = r() > 0.5 ? `rgba(255,255,255,${r() * 0.28})` : `rgba(0,0,0,${r() * 0.3})`; g.lineWidth = 0.8 + r(); const x = r() * w, y = r() * h, a = r() * 6.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke(); }
});
const std = (color: string, roughness = 0.6, more: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, ...more });
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: P3 = [0, 0, 0], e: P3 = [0, 0, 0]) => {
  const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(...e); o.castShadow = o.receiveShadow = true; return o;
};
const box = (s: P3, r: number, m: THREE.Material, p?: P3, e?: P3) => mesh(new RoundedBoxGeometry(s[0], s[1], s[2], 4, Math.min(r, Math.min(...s) / 2 - 0.001)), m, p, e);

/* ------------------------------------------------------------ the subject: a laptop with the real screen on it */
const laptop = (screen: THREE.Texture, mark: THREE.Texture, on: boolean, lean: number) => {
  const g = new THREE.Group(), body = std("#8E8A8C", 0.32, { metalness: 0.85 }), dark = std("#0B090A", 0.5);
  g.add(box([3, 0.1, 2.02], 0.05, body, [0, 0.05, 0]));
  g.add(mesh(new THREE.PlaneGeometry(2.62, 0.92), dark, [0, 0.102, -0.3], [-Math.PI / 2, 0, 0]));
  const key = new THREE.InstancedMesh(new RoundedBoxGeometry(0.165, 0.02, 0.145, 2, 0.008), std("#1D191B", 0.55), 70), m = new THREE.Matrix4();
  for (let i = 0; i < 70; i++) key.setMatrixAt(i, m.makeTranslation(-1.215 + (i % 14) * 0.187, 0.112, -0.66 + Math.floor(i / 14) * 0.18));
  g.add(key, mesh(new THREE.PlaneGeometry(1.0, 0.56), std("#7D797B", 0.28, { metalness: 0.7 }), [0, 0.1025, 0.58], [-Math.PI / 2, 0, 0]));
  const lid = new THREE.Group(); lid.position.set(0, 0.09, -0.99); lid.rotation.x = -lean;
  lid.add(box([3, 1.98, 0.06], 0.03, body, [0, 0.99, 0]), box([2.95, 1.93, 0.012], 0.005, dark, [0, 0.99, 0.031]));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.86, 1.846), on ? new THREE.MeshBasicMaterial({ map: screen, color: new THREE.Color(0.72, 0.7, 0.68) }) : std("#040304", 0.42));
  face.position.set(0, 1.0, 0.0385); lid.add(face);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05 / B.logo!.ratio), new THREE.MeshBasicMaterial({ map: mark, transparent: true }));
  logo.position.set(0, 1.02, -0.032); logo.rotation.y = Math.PI; lid.add(only(logo, FINAL));
  g.add(lid);
  if (on) { const glow = new THREE.PointLight("#FFE9DC", 5, 5, 2); glow.position.set(0, 1.0, 1.0); g.add(only(glow, FINAL)); }
  return g;
};

/* ------------------------------------------------------------ the four rooms */
const spot = (color: string, power: number, p: P3, t: P3, angle: number, pen = 0.6) => {
  const l = new THREE.SpotLight(color, power, 0, angle, pen, 2); l.position.set(...p); l.target.position.set(...t); l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0003; l.shadow.normalBias = 0.02; l.shadow.radius = 6;
  const g = new THREE.Group(); g.add(l, l.target); return only(g, FINAL);
};
const shaft = (top: number, r: number, power: number) => {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { p: { value: power }, h: { value: top } },
    vertexShader: "varying float y; varying vec3 n; varying vec3 e; void main(){ y=position.y; vec4 mv=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); e=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
    fragmentShader: "uniform float p; uniform float h; varying float y; varying vec3 n; varying vec3 e; void main(){ float edge=pow(abs(dot(normalize(n),normalize(e))),2.2); float fall=smoothstep(-h*.5,h*.5,y); gl_FragColor=vec4(vec3(1.,.72,.5)*p*edge*fall*fall,1.); }" });
  const o = new THREE.Mesh(new THREE.CylinderGeometry(0.5, r, top, 64, 1, true), m); o.position.y = top / 2; return only(o, FINAL);
};
const floorOf = (color: string, rough: number, size = 60) => mesh(new THREE.PlaneGeometry(size, size), std(color, rough, { roughnessMap: fleck(222, 255, 5) }), [0, 0, 0], [-Math.PI / 2, 0, 0]);

const room = (move: Move, scr: THREE.Texture, mark: THREE.Texture, on: boolean) => {
  const g = new THREE.Group();
  if (move === "push" || move === "orbit") {
    g.add(only(floorOf("#1A0F0F", 0.55), FINAL));
    const nap = fleck(60, 255, 9); nap.wrapS = nap.wrapT = THREE.RepeatWrapping; nap.repeat.set(5, 5);
    const r = move === "push" ? 4.1 : 2.55;
    g.add(mesh(new THREE.CylinderGeometry(r, r, 0.07, 128), std(move === "push" ? "#4A1015" : "#241417", 0.98, { map: fibre(), bumpMap: nap, bumpScale: 3 }), [0, 0.035, 0]));
    const l = laptop(scr, mark, on, 0.3); l.position.y = 0.07; g.add(l);
    g.add(spot("#FFD9B0", move === "push" ? 520 : 620, [0, 11, 1.4], [0, 0, 0], move === "push" ? 0.46 : 0.5), shaft(11, 4.4, move === "push" ? 0.5 : 0.36));
    g.add(spot("#FF6A55", 90, [-7, 4, -6], [0, 1, 0], 0.5, 1));
  }
  if (move === "roll") {
    const top = std("#FFFFFF", 0.5, { map: wood(), clearcoat: 0.25, clearcoatRoughness: 0.4 });
    g.add(box([11, 0.24, 4.6], 0.05, top, [0, -0.12, 0.1]));
    g.add(only(mesh(new THREE.PlaneGeometry(40, 16), std("#54484B", 0.95), [0, 4, -3.4]), FINAL));
    const l = laptop(scr, mark, on, 0.3); l.rotation.y = -0.16; g.add(l);
    // lamp, left of the laptop; books and a mug, right
    const brass = std("#A8803F", 0.3, { metalness: 0.9 });
    g.add(mesh(new THREE.CylinderGeometry(0.4, 0.44, 0.07, 48), brass, [-2.9, 0.035, -1]), mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 16), brass, [-2.9, 0.78, -1]));
    g.add(mesh(new THREE.CylinderGeometry(0.42, 0.68, 0.82, 64, 1, true), new THREE.MeshStandardMaterial({ color: "#FFE2B8", emissive: "#FFB45E", emissiveIntensity: 1.7, side: THREE.DoubleSide, roughness: 1 }), [-2.9, 1.82, -1]));
    const bulb = new THREE.PointLight("#FFA24D", 26, 14, 2); bulb.position.set(-2.9, 1.7, -0.8); g.add(only(bulb, FINAL));
    ([["#7B1E26", 1.5, 0.2, 0.05], ["#D8C7AE", 1.36, 0.16, -0.12], ["#33363F", 1.42, 0.22, 0.16]] as [string, number, number, number][]).reduce((y, [c, w, h, e]) => {
      g.add(box([w, h, 1.02], 0.02, std(c, 0.75), [2.75, y + h / 2, -0.85], [0, e, 0]), box([w - 0.05, h - 0.05, 1.0], 0.01, std("#EFE4D2", 0.95), [2.78, y + h / 2, -0.83], [0, e, 0])); return y + h;
    }, 0);
    const cup = [[0, 0], [0.25, 0], [0.28, 0.05], [0.29, 0.55], [0.265, 0.55], [0.25, 0.08], [0, 0.07]].map(([x, y]) => new THREE.Vector2(x, y));
    g.add(mesh(new THREE.LatheGeometry(cup, 48), std("#E9DCCB", 0.35, { clearcoat: 0.6, side: THREE.DoubleSide }), [2.2, 0, 0.7]), mesh(new THREE.TorusGeometry(0.15, 0.034, 12, 32, Math.PI), std("#E9DCCB", 0.35), [2.48, 0.29, 0.7], [0, 0, -Math.PI / 2]));
    // moonlight through a blind: a striped light, so the stripes fall over everything
    const moon = spot("#8FB2EC", 2600, [7.5, 6.2, 7.5], [0.4, 1.3, -1.6], 0.4, 0.3), light = moon.children[0] as THREE.SpotLight;
    light.map = canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; for (let y = 60; y < h - 40; y += 40) c.fillRect(50, y, w - 100, 21); });
    g.add(moon);
  }
  if (move === "pull") {
    g.add(only(floorOf("#0C090A", 0.8, 90), FINAL));
    // a paper sweep: flat, then curling up at the back
    const s = new THREE.Shape(); s.moveTo(6.5, 0.03); s.lineTo(-6.6, 0.03); s.bezierCurveTo(-8.8, 0.03, -9.4, 0.8, -9.4, 3); s.lineTo(-9.4, 6); s.lineTo(-9.46, 6); s.lineTo(-9.46, 3); s.bezierCurveTo(-9.46, 0.7, -8.8, 0, -6.6, 0); s.lineTo(6.5, 0);
    const sweep = new THREE.ExtrudeGeometry(s, { depth: 12, bevelEnabled: false, curveSegments: 24 }); sweep.translate(0, 0, -6); sweep.rotateY(-Math.PI / 2);
    g.add(mesh(sweep, std("#F2ECE6", 0.92)));
    const l = laptop(scr, mark, on, 0.72); l.position.set(0, 0.035, 0.35); g.add(l);
    for (const x of [-7.0, 7.0]) {
      const lamp = new THREE.Group(); lamp.position.set(x, 0, 1.6); lamp.rotation.y = x > 0 ? -1.25 : 1.25;
      const pole = std("#171314", 0.5);
      lamp.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 12), pole, [0, 1.5, -0.2]), box([1.9, 2.6, 0.3], 0.05, pole, [0, 3.3, 0], [-0.35, 0, 0]));
      for (const a of [0, 2.1, 4.2]) lamp.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), pole, [Math.sin(a) * 0.55, 0.42, Math.cos(a) * 0.55 - 0.2], [Math.cos(a) * 0.95, 0, -Math.sin(a) * 0.95]));
      const soft = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.45), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.1, 2.95) })); soft.position.set(0, 3.3 + 0.055, 0.155); soft.rotation.x = -0.35 + 0.0; lamp.add(soft);
      g.add(lamp);
    }
    g.add(spot("#FFF1E4", 470, [-4.5, 13, 5], [0, 0, 0.2], 0.42, 1), spot("#DCE7FF", 130, [8, 8, 4], [0, 0, 0], 0.55, 1));
  }
  const fill = new THREE.HemisphereLight("#FFE8DA", "#2A1210", move === "pull" ? 0.12 : 0.16); g.add(only(fill, FINAL));
  return g;
};

/* ------------------------------------------------------------ type that stands in the room */
const EM = 256, CAP = 0.727;
const glyphs = new Map<string, THREE.Texture>();
const glyph = (ch: string, weight: number, color: string, w: number) => {
  const id = `${ch}|${weight}|${color}`; let t = glyphs.get(id);
  if (!t) glyphs.set(id, (t = canvasTex(Math.ceil(w + 48), Math.ceil(EM * 1.7), (g, cw, ch2) => {
    g.font = `${weight} ${EM}px ${INTER}`; g.textAlign = "center"; const base = ch2 / 2 + (EM * CAP) / 2, c = new THREE.Color(color), hi = `#${c.clone().lerp(new THREE.Color("#fff"), c.r + c.g + c.b < 0.2 ? 0 : 0.16).getHexString()}`, lo = `#${c.clone().multiplyScalar(0.78).getHexString()}`;
    const fill = g.createLinearGradient(0, base - EM * CAP, 0, base); fill.addColorStop(0, hi); fill.addColorStop(0.45, color); fill.addColorStop(1, lo); g.fillStyle = fill; g.fillText(ch, cw / 2, base);
  })));
  return t;
};
type Letter = { o: THREE.Group; p: THREE.Vector3; q: THREE.Quaternion; mats: THREE.MeshBasicMaterial[]; at: number; slide: number };
const setWord = (w: SceneWord): Letter[] => {
  const weight = w.weight ?? 900, color = w.color ?? CREAM, em = w.cap / CAP, m = document.createElement("canvas").getContext("2d")!; m.font = `${weight} ${EM}px ${INTER}`;
  const chars = [...w.text], xs = chars.map((_, i) => m.measureText(chars.slice(0, i).join("")).width), ws = chars.map((c) => m.measureText(c).width), total = m.measureText(w.text).width, k = em / EM;
  const r = w.r ?? 4, [ax, ay, az] = w.at ?? [0, 0, 0], X = v(1, 0, 0), Y = v(0, 1, 0), Z = v(0, 0, 1), out: Letter[] = [];
  let word = 0;
  chars.forEach((c, i) => {
    if (c === " ") { word++; return; }
    const s = (xs[i] + ws[i] / 2 - total / 2) * k, lead = m.measureText(w.text.split(" ")[0]).width / 2, a = w.shape === "ring" ? ((xs[i] + ws[i] / 2 - lead) / total) * Math.PI * 2 : s / r, p = v(ax, ay, az), q = new THREE.Quaternion();
    if (w.shape === "line") p.x += s;
    if (w.shape === "arch") { p.add(v(r * Math.sin(a), r * Math.cos(a) - r, 0)); q.setFromAxisAngle(Z, -a); }
    if (w.shape === "ring") { p.add(v(r * Math.sin(a), 0, r * Math.cos(a))); q.setFromAxisAngle(Y, a).multiply(new THREE.Quaternion().setFromAxisAngle(X, -0.62)); }
    if (w.shape === "floorTop") { p.add(v(r * Math.sin(a), 0, -r * Math.cos(a))); q.setFromAxisAngle(Y, -a).multiply(new THREE.Quaternion().setFromAxisAngle(X, -Math.PI / 2)); }
    if (w.shape === "floorBottom") { p.add(v(r * Math.sin(a), 0, r * Math.cos(a))); q.setFromAxisAngle(Y, a).multiply(new THREE.Quaternion().setFromAxisAngle(X, -Math.PI / 2)); }
    const t = glyph(c, weight, color, ws[i]), img = t.image as HTMLCanvasElement, geo = new THREE.PlaneGeometry(img.width * k, img.height * k), o = new THREE.Group(), mats: THREE.MeshBasicMaterial[] = [];
    // a few darker copies behind give the letter an edge as the camera comes round it
    const flat = w.shape.startsWith("floor") || w.cap < 0.3, back = flat ? 0 : 7;
    for (let j = back; j >= 0; j--) {
      const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: w.shape === "ring" && !j ? THREE.FrontSide : THREE.DoubleSide, color: j ? new THREE.Color(0.34, 0.3, 0.32) : new THREE.Color(1, 1, 1) });
      const l = new THREE.Mesh(geo, mat); l.position.z = -j * w.cap * 0.016; l.renderOrder = 10 - j * 0.1; o.add(l); mats.push(mat);
    }
    out.push({ o: only(o, FINAL), p, q, mats, at: w.in + (w.cap < 0.3 ? word * 4 : i * (w.shape === "ring" ? 0.35 : 1.1)), slide: w.cap * (w.shape === "ring" ? 0 : 2.2) });
  });
  return out;
};
const setMark = (m: SceneMark) => {
  const pts = m.pts.map((p) => v(...p)), curve = new THREE.CatmullRomCurve3(pts), mat = new THREE.MeshBasicMaterial({ color: m.color ?? CREAM }), o = new THREE.Group(), line = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, m.width ?? 0.017, 6), mat), total = line.geometry.index!.count;
  o.add(line); let head: THREE.Mesh | null = null;
  if (m.arrow) {
    const e = curve.getPoint(1), d = curve.getTangent(1), n = v(0, 1, 0).cross(d).normalize(), side = Math.abs(d.y) > 0.9 || Math.abs(pts[0].y - e.y) > 0.4 ? v(0, 0, 1).cross(d).normalize() : n;
    const wing = (s: number) => e.clone().addScaledVector(d, -0.24).addScaledVector(side, s * 0.17);
    head = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([wing(1), e, wing(-1)], false, "catmullrom", 0), 24, 0.017, 6), mat); o.add(head);
  }
  only(o, FINAL);
  return (f: number) => { const k = ramp(f, m.in, m.in + (m.for ?? 14), Easing.bezier(0.4, 0, 0.3, 1)); line.geometry.setDrawRange(0, Math.floor((total * k) / 36) * 36); o.visible = k > 0; if (head) head.visible = k > 0.96; return o; };
};

/* ------------------------------------------------------------ the plan: path, camera, what it sees */
const planKit = (shot: CameraShot) => {
  const g = new THREE.Group(), pts = Array.from({ length: 49 }, (_, i) => poseAt(shot.move, (i / 48) * shot.frames, shot.frames).pos), col = (c: string) => new THREE.MeshBasicMaterial({ color: c });
  const path = new THREE.CatmullRomCurve3(pts); g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 160, 0.055, 8), col("#FF4552")));
  for (const e of [pts[0], pts[48]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), col("#FF4552")); b.position.copy(e); g.add(b); }
  const cam = new THREE.Group(), dark = new THREE.MeshLambertMaterial({ color: "#151315" });
  cam.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.78), dark)); const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.23, 0.4, 24), dark); lens.rotation.x = Math.PI / 2; lens.position.z = -0.56; cam.add(lens);
  const reel = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.4), dark); reel.position.y = 0.32; cam.add(reel);
  const sees = new THREE.Group(); cam.add(sees); g.add(cam);
  const grid = new THREE.GridHelper(72, 36, "#6D6970", "#625E65"); grid.position.y = -0.02; g.add(grid);
  only(g, PLAN);
  const rod = (a: THREE.Vector3, b: THREE.Vector3) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, a.distanceTo(b), 6), col("#FFC04A")); o.position.copy(a).lerp(b, 0.5); o.quaternion.setFromUnitVectors(v(0, 1, 0), b.clone().sub(a).normalize()); return o; };
  let built = 0;
  return { g, set: (real: THREE.PerspectiveCamera) => {
    cam.position.copy(real.position); cam.quaternion.copy(real.quaternion);
    if (built !== real.aspect) { built = real.aspect; sees.clear(); const d = 1.75, h = Math.tan((real.fov * Math.PI) / 360) * d, w = h * real.aspect, c = [v(-w, h, -d), v(w, h, -d), v(w, -h, -d), v(-w, -h, -d)], o = v(0, 0, -0.5); c.forEach((p, i) => sees.add(rod(o, p), rod(p, c[(i + 1) % 4]))); only(sees, PLAN); }
  } };
};

/* ------------------------------------------------------------ the join and the finish */
const QUAD = "varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }";
const FINISH = /* glsl */ `
uniform sampler2D a; uniform sampler2D b; uniform float k; uniform float aspect; uniform float seed; varying vec2 u;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return n(p)*.5+n(p*2.1+7.)*.3+n(p*4.3+3.)*.2; }
vec3 soft(sampler2D t, vec2 p, float l){ vec2 e=exp2(l)/vec2(textureSize(t,0)); vec3 s=vec3(0.); float w=0.; for(int x=-2;x<=2;x++) for(int y=-2;y<=2;y++){ float q=exp(-float(x*x+y*y)*.42); s+=min(textureLod(t,p+vec2(x,y)*e*.8,l).rgb,vec3(1.6))*q; w+=q; } return s/w; }
vec3 look(sampler2D t, vec2 p){ vec3 c=texture2D(t,p).rgb; vec3 g=soft(t,p,3.)*.4+soft(t,p,4.5)*.35+soft(t,p,6.)*.25; return c+max(g-.42,0.)*.34; }
void main(){
  vec3 c;
  if(k<=0.) c=look(a,u); else if(k>=1.) c=look(b,u); else {
    // the next room eats in from the edges, in streaks that fly outward from the middle
    vec2 d=(u-.5)*vec2(aspect,1.); float r=length(d), an=atan(d.y,d.x); vec2 dir=normalize(d+1e-4)/vec2(aspect,1.);
    float blob=fbm(d*3.1+11.), torn=fbm(d*15.+3.), wisp=fbm(vec2(an*13.+blob*3.,r*3.4-k*1.4)), fine=fbm(vec2(an*46.+torn*2.5,r*10.-k*4.)), mid=smoothstep(.06,.34,r); wisp=mix(torn,wisp,mid); fine=mix(torn,fine,mid);
    float m=r*.5+blob*.62+torn*.2+wisp*.24+fine*.1, th=mix(1.4,.3,k), e=smoothstep(th-.035,th+.035,m), near=1.-smoothstep(0.,.3,abs(m-th));
    vec2 push=dir*near*(.03+wisp*.13)*smoothstep(0.,.25,r);
    vec3 A=vec3(0.),Bb=vec3(0.); for(int i=0;i<10;i++){ float s=float(i)/10.; A+=texture2D(a,u-push*(.2+s)).rgb; Bb+=texture2D(b,u-push*.7*s).rgb; }
    c=mix(A/10.,Bb/10.,e); c*=1.-near*.35*smoothstep(.45,.62,torn);
    c+=near*smoothstep(.6,.72,fine)*smoothstep(.4,.6,wisp)*(A+Bb)*.05;
  }
  float vig=1.-smoothstep(.45,1.05,length((u-.5)*vec2(1.05,1.)))*.55; c*=vig;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(h(u*vec2(1913.,1071.)+seed)-.5)*.028;
}`;

class Engine {
  r: THREE.WebGLRenderer; cam = new THREE.PerspectiveCamera(36, 1, 0.1, 200); watch = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  shots: { scene: THREE.Scene; letters: Letter[]; marks: ((f: number) => THREE.Object3D)[]; plan: ReturnType<typeof planKit>; spec: CameraShot; from: number }[] = [];
  quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); stage = new THREE.Scene();
  finish: THREE.ShaderMaterial; sum: THREE.ShaderMaterial; one: THREE.WebGLRenderTarget; acc: THREE.WebGLRenderTarget[]; grey = new THREE.MeshLambertMaterial({ color: "#B9B4B8", side: THREE.DoubleSide }); planLights = new THREE.Group();
  constructor(canvas: HTMLCanvasElement, W: number, H: number, readonly p: CameraMovesProps, screen: THREE.Texture, closer: Record<string, THREE.Texture>, mark: THREE.Texture, readonly pane: { w: number; h: number }) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })); r.setPixelRatio(1); r.setSize(W, H, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.06;
    const env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture, half = { type: THREE.HalfFloatType };
    this.one = new THREE.WebGLRenderTarget(pane.w, pane.h, { ...half, samples: 4 });
    this.acc = [0, 1].map(() => new THREE.WebGLRenderTarget(pane.w, pane.h, { ...half, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }));
    this.sum = new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader: "uniform sampler2D t; uniform float w; varying vec2 u; void main(){ gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(12.))*w,1.); }", uniforms: { t: { value: this.one.texture }, w: { value: 1 } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false });
    this.finish = new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader: FINISH, uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 }, aspect: { value: pane.w / pane.h }, seed: { value: 0 } }, depthTest: false, depthWrite: false });
    this.quad.frustumCulled = false; this.stage.add(this.quad);
    let from = 0;
    for (const spec of p.shots) {
      const scene = new THREE.Scene(); scene.background = new THREE.Color(spec.move === "roll" ? "#0B0809" : "#070405"); scene.environment = env; scene.environmentIntensity = spec.move === "pull" ? 0.16 : 0.1;
      scene.add(room(spec.move, spec.screen ? closer[spec.screen] : screen, mark, spec.screenOn !== false));
      const letters = spec.words.flatMap(setWord); letters.forEach((l) => scene.add(l.o));
      const marks = (spec.marks ?? []).map(setMark); marks.forEach((m) => scene.add(m(0)));
      const plan = planKit(spec); scene.add(plan.g);
      const sun = new THREE.DirectionalLight("#fff", 1.9), sky = new THREE.HemisphereLight("#fff", "#6b676c", 1.5); sun.position.set(6, 12, 8); scene.add(only(sun, PLAN), only(sky, PLAN));
      this.shots.push({ scene, letters, marks, plan, spec, from }); from += spec.frames - JOIN;
    }
  }
  private place(s: Engine["shots"][number], f: number) {
    for (const l of s.letters) {
      const k = ramp(f, l.at, l.at + 9); l.o.visible = k > 0.002; l.o.quaternion.copy(l.q); l.o.position.copy(l.p).add(v(-(1 - k) * l.slide, 0, 0).applyQuaternion(l.q)); l.mats.forEach((m) => (m.opacity = Math.min(1, k * 1.15)));
    }
    s.marks.forEach((m) => m(f)); aim(this.cam, poseAt(s.spec.move, f, s.spec.frames), this.pane.w / this.pane.h);
  }
  private shoot(s: Engine["shots"][number], frame: number, into: THREE.WebGLRenderTarget) {
    const n = Math.max(1, this.p.samples ?? 8), { r } = this;
    r.setRenderTarget(into); r.setClearColor(0, 1); r.clear();
    this.cam.layers.set(BOTH); this.cam.layers.enable(FINAL); r.shadowMap.needsUpdate = true;
    for (let i = 0; i < n; i++) {
      this.place(s, frame - s.from + (n > 1 ? (i / n - 0.5) * 0.5 : 0));
      r.setRenderTarget(this.one); r.render(s.scene, this.cam);
      this.sum.uniforms.w.value = 1 / n; this.quad.material = this.sum; r.autoClear = false; r.setRenderTarget(into); r.render(this.stage, this.flat); r.autoClear = true;
    }
  }
  private drawPlan(s: Engine["shots"][number], frame: number, y: number, through = false) {
    const { r, watch, pane } = this, w = WATCH[s.spec.move], bg = s.scene.background, env = s.scene.environment;
    this.place(s, frame - s.from); s.plan.set(this.cam);
    watch.aspect = pane.w / pane.h; watch.position.set(...w.pos); watch.lookAt(...w.tgt); watch.updateProjectionMatrix();
    r.setRenderTarget(null); r.setViewport(0, y, pane.w, pane.h); r.setScissor(0, y, pane.w, pane.h); r.setScissorTest(true);
    s.scene.background = new THREE.Color("#4A474D"); s.scene.environment = null; s.scene.overrideMaterial = this.grey;
    // the grey pass needs the plan's lights but not its path, so the path sits out the first go
    const eye = through ? this.cam : watch; s.plan.g.visible = false; eye.layers.set(BOTH); eye.layers.enable(PLAN); r.render(s.scene, eye);
    s.plan.g.visible = true; s.scene.overrideMaterial = null; s.scene.background = null; if (!through) { watch.layers.set(PLAN); r.autoClear = false; r.render(s.scene, watch); r.autoClear = true; }
    s.scene.background = bg; s.scene.environment = env; r.setScissorTest(false);
  }
  draw(frame: number) {
    const { r, pane } = this, view = this.p.view ?? "final", i = this.shots.reduce((n, s, j) => (frame >= s.from ? j : n), 0), cur = this.shots[i], prev = this.shots[i - 1], into = frame - cur.from;
    const joining = prev && into < JOIN;
    if (view === "final" || view === "split") {
      this.shoot(joining ? prev : cur, frame, this.acc[0]); if (joining) this.shoot(cur, frame, this.acc[1]);
      const m = this.finish.uniforms; m.a.value = this.acc[0].texture; m.b.value = this.acc[1].texture; m.k.value = joining ? (into + 1) / (JOIN + 1) : 0; m.seed.value = (frame % 61) * 0.37;
      this.quad.material = this.finish; r.setRenderTarget(null); r.setViewport(0, 0, pane.w, pane.h); r.setScissorTest(true); r.setScissor(0, 0, pane.w, pane.h); r.render(this.stage, this.flat); r.setScissorTest(false);
    }
    // the plan cuts cleanly halfway through the join, the way the previz reel does
    if (view !== "final") this.drawPlan(joining && into < JOIN / 2 ? prev : cur, frame, view === "split" ? r.domElement.height - pane.h : 0, view === "guide");
  }
}

const BAR = 54;
export const CameraMoves: React.FC<CameraMovesProps> = (p) => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), ref = useRef<HTMLCanvasElement>(null), eng = useRef<Engine | null>(null), split = p.view === "split";
  const [ready, setReady] = useState(false), [wait] = useState(() => delayRender("camera moves: capture, logo and font"));
  const pane = { w: width, h: split ? (height - BAR) / 2 : height };
  useLayoutEffect(() => {
    const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = staticFile(src); });
    const extra = [...new Set(p.shots.flatMap((s) => (s.screen ? [s.screen] : [])))];
    Promise.all([load(p.screen), load(B.logo!.onDark), Promise.all(extra.map(load)), waitUntilDone()]).then(async ([s, l, xs]) => {
      await Promise.all(["600", "900"].map((w) => document.fonts.load(`${w} 40px ${INTER}`)));
      const tex = (i: HTMLImageElement) => canvasTex(i.naturalWidth, i.naturalHeight, (g) => g.drawImage(i, 0, 0)), scr = tex(s), closer = Object.fromEntries(extra.map((e, i) => [e, tex(xs[i])])), mark = canvasTex(1024, Math.round(1024 / B.logo!.ratio), (g, w, h) => g.drawImage(l, 0, 0, w, h));
      eng.current = new Engine(ref.current!, width, height, p, scr, closer, mark, pane); setReady(true); continueRender(wait);
    }).catch((e) => cancelRender(new Error(`camera moves: could not load ${e.message ?? e}`)));
    return () => { eng.current?.r.dispose(); eng.current = null; };
    // built once: change a prop and remount
  }, []);
  useLayoutEffect(() => { if (ready) eng.current?.draw(f); }, [f, ready]);
  const label: React.CSSProperties = { fontFamily: INTER, fontWeight: 600, fontSize: 25, color: CREAM };
  return (
    <AbsoluteFill style={{ background: "#0B0809" }}>
      <canvas ref={ref} width={width} height={height} style={{ width, height }} />
      {split ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: pane.h, height: BAR, background: "#0B0809", display: "flex", alignItems: "center", justifyContent: "center", gap: 64 }}>
          <span style={label}>{"↑ "}{p.labels?.[0] ?? "The plan"}</span><span style={label}>{p.labels?.[1] ?? "The shot"}{" ↓"}</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** The worked example: one student story, each move picked by what its line means. */
export const CAMERA_MOVES_DEMO: CameraShot[] = [
  { move: "roll", frames: 84, screenOn: false,
    words: [{ text: "your quiz", shape: "line", cap: 0.27, at: [-0.1, 3.32, -1.5], in: 4, weight: 600 }, { text: "MOVED", shape: "arch", cap: 0.92, at: [0, 2.62, -1.5], r: 7, color: RED, in: 12 }],
    marks: [{ pts: [[-2.6, 3.25, -1.4], [-1.2, 3.85, -1.4], [0.6, 3.95, -1.4], [2.2, 3.5, -1.4], [2.9, 2.8, -1.4]], in: 30, for: 20, arrow: true }] },
  { move: "push", frames: 96, screen: "camera-moves/close.jpg",
    words: [{ text: "CampusAI", shape: "line", cap: 0.27, at: [0, 3.3, -1.3], in: 18, weight: 600 }, { text: "CAUGHT IT", shape: "arch", cap: 0.74, at: [0, 2.62, -1.3], r: 11, color: RED, in: 25 }],
    marks: [{ pts: [[-2.7, 0.09, 2.5], [-2.35, 0.09, 1.9], [-1.85, 0.09, 1.35]], in: 15, for: 10, width: 0.022, arrow: true }, { pts: [[2.7, 0.09, 2.5], [2.35, 0.09, 1.9], [1.85, 0.09, 1.35]], in: 19, for: 10, width: 0.022, arrow: true }] },
  { move: "orbit", frames: 122,
    words: [{ text: "CLASSES • CLUBS • EVENTS • JOBS • ", shape: "ring", cap: 0.78, at: [0, 0.36, 0], r: 3.75, color: RED, in: 8 }],
    marks: [] },
  { move: "pull", frames: 104,
    words: [{ text: "ONE PLACE", shape: "floorTop", cap: 1.12, at: [0, 0.05, 0.6], r: 4.75, color: RED, in: 16 }, { text: "for everything UMD", shape: "floorBottom", cap: 0.56, at: [0, 0.05, 0.4], r: 3.0, color: INK, weight: 900, in: 36 }],
    marks: ([[[-2.5, 0.8], [-3.3, 0.72], [-4.1, 0.8]], [[2.5, 0.8], [3.3, 0.72], [4.1, 0.8]], [[-2.7, 3.2], [-3.2, 3.8], [-3.5, 4.5]], [[2.7, 3.2], [3.2, 3.8], [3.5, 4.5]]] as [number, number][][]).map((line, i) => ({ pts: line.map(([x, z]) => [x, 0.06, z] as P3), in: 44 + i * 3, width: 0.03, color: INK, arrow: true })) },
];
