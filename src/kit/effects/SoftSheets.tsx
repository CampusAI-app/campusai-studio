/**
 * SoftSheets: the product's real cards as soft physical objects on a paper set. Cards bend when something passes, buttons
 * stand up off the card and press, a press sends a ring through the sheet, ribbons unroll, stacks settle.
 *
 * WHERE IT CAME FROM (Muse pass 2026-12-24, three sends that point the same way)
 *   - NotReal's "Click, Click, Click" for Windows 11 (Instagram DgaafDhNXID, watched every 0.5 s; Jacob: "This is SICK"):
 *     interface as paper, clay and acrylic on pastel tables, a solid cursor flying through, one idea per shot, about 1.9 s each.
 *   - Graphy Arshad's three render fixes (DhSETtNuYYt; Jacob: "Need this to be applied to our stuff"): big soft lights, an
 *     edge that catches light, a surface that is not perfect. All three are the default here, not options.
 *   - Ali's twelve words (DhVKMwOzeMP): name the technique, never "make it realistic".
 *
 * THE THREE FIXES, AS CODE
 *   SoftLight    a big softbox reflected in everything, plus one wide area light made of 9 lamps, so a shadow is tight where
 *                things touch and opens up as they lift.
 *   slab()       every sheet is rounded at the edge (never a sharp box) and has enough points to bend.
 *   Paper        fibre in the bump and the gloss, so no reflection is even.
 *
 * World is z up: the table is the xy plane. Use real captures for the faces. Render with --gl=angle.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Warp = (x: number, y: number, z: number) => [number, number, number];
type Notch = { at: number; r: number };
export type SlabSpec = { w: number; h: number; th: number; r?: number; bevel?: number; along?: "x" | "y"; steps?: number; across?: number; notch?: Notch };

/** A rounded, pillow-edged sheet, cut fine enough to bend. `along` is the way it bends best (ribbons roll along x). */
export const slab = ({ w, h, th, r = 0.12, bevel, along = "y", steps = 72, across = 36, notch }: SlabSpec) => {
  const L = along === "y" ? h : w, W = along === "y" ? w : h, T = th / 2, b = Math.min(bevel ?? T, L / 4, W / 4), P = 2.6;
  const R = Math.min(r, W / 2 - 1e-3, L / 2 - 1e-3);
  const ds = new Set<number>();
  for (let i = 0; i <= 7; i++) ds.add(b * (1 - Math.cos((i / 7) * (Math.PI / 2))));
  for (let i = 0; i <= 14; i++) ds.add(R * (1 - Math.cos((i / 14) * (Math.PI / 2))));
  const vs = new Set<number>();
  for (const d of ds) { vs.add(+(-L / 2 + d).toFixed(5)); vs.add(+(L / 2 - d).toFixed(5)); }
  for (let i = 1; i < steps; i++) { const y = -L / 2 + (L * i) / steps; if (Math.abs(y) < L / 2 - Math.max(R, b)) vs.add(+y.toFixed(5)); }
  if (notch) for (let i = 0; i <= 16; i++) vs.add(+(notch.at - notch.r * Math.cos((i / 16) * Math.PI)).toFixed(5));
  const V = [...vs].sort((p, q) => p - q);
  const arc = Array.from({ length: 9 }, (_, i) => { const a = Math.PI / 2 - ((i + 0.5) / 9) * Math.PI; return [Math.pow(Math.abs(Math.cos(a)), 2 / P), Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 2 / P)]; });
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const put = (u: number, v: number, z: number) => {
    const [x, y] = along === "y" ? [u, v] : [v, -u];
    pos.push(x, y, z); uv.push(x / w + 0.5, y / h + 0.5);
  };
  for (const v of V) {
    const d = L / 2 - Math.abs(v);
    const t = d >= b ? T : Math.max(1e-4, T * Math.pow(1 - Math.pow(1 - d / b, P), 1 / P));
    let hw = W / 2 - (d < R ? R - Math.sqrt(Math.max(0, R * R - (R - d) ** 2)) : 0);
    if (notch) { const k = notch.r ** 2 - (v - notch.at) ** 2; if (k > 0) hw -= Math.sqrt(k); }
    const inn = Math.max(1e-3, hw - b);
    for (let i = 0; i <= across; i++) put(-inn + (2 * inn * i) / across, v, t);
    for (const [c, s] of arc) put(inn + b * c, v, t * s);
    for (let i = 0; i <= across; i++) put(inn - (2 * inn * i) / across, v, -t);
    for (const [c, s] of [...arc].reverse()) put(-inn - b * c, v, t * s);
  }
  const n = pos.length / 3 / V.length;
  for (let i = 0; i < V.length - 1; i++) for (let j = 0; j < n; j++) {
    const a = i * n + j, e = i * n + ((j + 1) % n), c = a + n, f = e + n;
    idx.push(a, e, f, a, f, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/* ------------------------------------------------------------ surfaces */
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
/** Tiling fibre and grain, 0 to 1 around a middle grey. `kind`: paper fibres, or fine grain for metal and plastic. */
export const grain = (kind: "paper" | "fine" = "paper", seed = 7) => {
  const S = 512, c = document.createElement("canvas"); c.width = c.height = S;
  const g = c.getContext("2d")!, r = rng(seed);
  g.fillStyle = "#808080"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < (kind === "paper" ? 60 : 24); i++) {
    const x = r() * S, y = r() * S, q = 50 + r() * 90, up = r() > 0.5;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, q);
      gr.addColorStop(0, up ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.12)"); gr.addColorStop(1, "rgba(128,128,128,0)");
      g.fillStyle = gr; g.fillRect(x + ox - q, y + oy - q, q * 2, q * 2);
    }
  }
  if (kind === "paper") for (let i = 0; i < 2600; i++) {
    const x = r() * S, y = r() * S, a = r() * Math.PI * 2, l = 5 + r() * 16;
    g.strokeStyle = r() > 0.5 ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.16)"; g.lineWidth = 0.7 + r() * 0.7;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 4, y + Math.sin(a) * l * 0.5, x + Math.cos(a + 0.5) * l, y + Math.sin(a + 0.5) * l); g.stroke();
  }
  const d = g.getImageData(0, 0, S, S);
  for (let i = 0; i < d.data.length; i += 4) { const k = (r() - 0.5) * (kind === "paper" ? 26 : 46); d.data[i] += k; d.data[i + 1] += k; d.data[i + 2] += k; }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
};

type Paint = { x: number; y: number; w: number; h: number; color: string };
/** Cut a face out of a capture, in the capture's own pixels, on a solid base. `paint` hides what will stand up on its own. */
export const cut = (img: HTMLImageElement, box: { x: number; y: number; w: number; h: number }, base = "#FFFFFF", paint: Paint[] = []) => {
  const c = document.createElement("canvas"); c.width = Math.round(box.w); c.height = Math.round(box.h);
  const g = c.getContext("2d")!;
  g.fillStyle = base; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, -box.x, -box.y);
  for (const p of paint) { g.fillStyle = p.color; g.fillRect(p.x - box.x, p.y - box.y, p.w, p.h); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  return t;
};

export type Finish = "paper" | "card" | "clay" | "gloss";
const FINISH: Record<Finish, { rough: number; coat: number; coatRough: number; bump: number }> = {
  paper: { rough: 0.86, coat: 0, coatRough: 0.5, bump: 1.1 },
  card: { rough: 0.74, coat: 0.12, coatRough: 0.55, bump: 0.3 },
  clay: { rough: 0.5, coat: 0.45, coatRough: 0.35, bump: 0.6 },
  gloss: { rough: 0.24, coat: 1, coatRough: 0.12, bump: 0.12 },
};

export const Sheet: React.FC<{
  spec: SlabSpec; color?: string; face?: THREE.Texture | null; finish?: Finish; warp?: Warp;
  p?: [number, number, number]; turn?: number; grainTex: THREE.Texture; shadow?: boolean;
}> = ({ spec, color = "#FFFFFF", face, finish = "paper", warp, p = [0, 0, 0], turn = 0, grainTex, shadow = true }) => {
  const key = JSON.stringify(spec);
  const { geo, rest } = useMemo(() => { const geo = slab(spec); return { geo, rest: Float32Array.from(geo.attributes.position.array) }; }, [key]);
  const tex = useMemo(() => { const t = grainTex.clone(); t.repeat.set(spec.w / 1.5, spec.h / 1.5); t.needsUpdate = true; return t; }, [grainTex, key]);
  const F = FINISH[finish];
  if (warp) {
    const a = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < rest.length; i += 3) { const q = warp(rest[i], rest[i + 1], rest[i + 2]); a[i] = q[0]; a[i + 1] = q[1]; a[i + 2] = q[2]; }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  }
  return (
    <mesh geometry={geo} position={p} rotation={[0, 0, turn]} castShadow={shadow} receiveShadow>
      <meshPhysicalMaterial color={color} map={face ?? null} roughness={F.rough} roughnessMap={tex} bumpMap={tex} bumpScale={F.bump} clearcoat={F.coat} clearcoatRoughness={F.coatRough} />
    </mesh>
  );
};

/** A clear acrylic block: the one hard, glassy thing on a paper set. */
export const Acrylic: React.FC<{ s: [number, number, number]; p: [number, number, number]; turn?: number; tint?: string }> = ({ s, p, turn = 0, tint = "#FFFFFF" }) => {
  const g = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 6, Math.min(...s) * 0.16), [s[0], s[1], s[2]]);
  return (
    <mesh geometry={g} position={[p[0], p[1], p[2] + s[2] / 2]} rotation={[0, 0, turn]} castShadow receiveShadow>
      <meshPhysicalMaterial color={tint} transmission={0.94} thickness={s[2]} ior={1.45} roughness={0.06} clearcoat={1} clearcoatRoughness={0.04} attenuationColor={tint} attenuationDistance={1.2} />
    </mesh>
  );
};

/* ------------------------------------------------------------ ways to move */
/** A travelling flutter, strongest at `amp`, dying toward 0. `dir` is the way the wind goes, radians. */
export const flutter = (amp: number, t: number, dir = 0.5, k = 2.4): Warp => (x, y, z) => {
  const s = x * Math.cos(dir) + y * Math.sin(dir);
  return [x, y, z + amp * (Math.sin(s * k - t) + 0.35 * Math.sin(s * k * 1.9 - t * 1.4 + y))];
};
/** Height of a ring travelling out from a press, `t` seconds after it. `core` is the pressed thing's own size: it stays
 *  flat and rides at the ring's inner height, so a label never warps while someone reads it. */
export const ring = (x: number, y: number, cx: number, cy: number, t: number, amp = 0.07, speed = 2.6, wave = 0.42, core: [number, number] = [0, 0]) => {
  if (t <= 0) return 0;
  const d = Math.hypot(Math.max(0, Math.abs(x - cx) - core[0]), Math.max(0, Math.abs(y - cy) - core[1])), front = speed * t;
  if (d > front) return 0;
  const q = Math.min(1, (front - d) / (wave * 1.4)), lead = q * q * (3 - 2 * q) * Math.min(1, 0.25 + d / wave);
  return amp * lead * Math.exp(-d * 0.75) * Math.exp(-t * 2.1) * Math.sin(((front - d) / wave) * Math.PI * 2);
};
/** Roll everything past `from` up and over itself. Move `from` past the end to unroll it. */
export const roll = (from: number, radius: number, gap = 0.05): Warp => (x, y, z) => {
  if (x <= from) return [x, y, z];
  const a0 = (x - from) / radius, r = Math.max(radius * 0.35, radius - (gap * a0) / (Math.PI * 2)), a = (x - from) / ((radius + r) / 2);
  return [from + Math.sin(a) * (r - z), y, radius - Math.cos(a) * (r - z)];
};
export const chain = (...w: Warp[]): Warp => (x, y, z) => w.reduce<[number, number, number]>((q, f) => f(...q), [x, y, z]);

/* ------------------------------------------------------------ the light */
export type Mood = { room: string; key: number; fill: string; sun: string; level: number };
export const DAY: Mood = { room: "#A9A8AE", key: 6, fill: "#FFE4DE", sun: "#FFFDFA", level: 0.5 };
export const DARK: Mood = { room: "#0A090B", key: 7, fill: "#3A3440", sun: "#FFFFFF", level: 1 };

/** Fix one: something big and soft to reflect, and a wide light instead of a point. */
export const SoftLight: React.FC<{ mood?: Mood; from?: [number, number, number]; reach?: number; strength?: number; spread?: number; lamps?: number }> = ({ mood = DAY, from = [-6, 5, 11], reach = 6, strength = 2.9, spread = 1.3, lamps = 9 }) => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const s = new THREE.Scene();
    s.background = new THREE.Color(mood.room);
    const cv = document.createElement("canvas"); cv.width = cv.height = 128;
    const c = cv.getContext("2d")!, gr = c.createRadialGradient(64, 64, 6, 64, 64, 64);
    gr.addColorStop(0, "#fff"); gr.addColorStop(0.6, "#bbb"); gr.addColorStop(1, "#000");
    c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
    const soft = new THREE.CanvasTexture(cv);
    const panel = (w: number, h: number, col: string, k: number, at: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), map: soft, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
      m.position.set(...at); m.lookAt(0, 0, 0); s.add(m);
    };
    panel(16, 12, mood.sun, mood.key, [-7, 6, 9]);
    panel(3, 16, "#FFFFFF", mood.key * 0.8, [10, 2, 4]);
    panel(5, 18, "#FFFFFF", mood.key * 0.7, [-11, 1.5, -2.5]);
    panel(14, 5, mood.fill, mood.key * 0.4, [0, -11, 4]);
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(s, 0.03).texture;
    scene.environmentIntensity = mood.level;
    pm.dispose();
    gl.shadowMap.type = THREE.PCFShadowMap;
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = 1;
  }, [gl, scene, mood]);
  const at = useMemo(() => Array.from({ length: lamps }, (_, i) => { const a = i * 2.39996, r = spread * Math.sqrt((i + 0.5) / lamps); return [from[0] + Math.cos(a) * r, from[1] + Math.sin(a) * r, from[2]] as [number, number, number]; }), [lamps, spread, ...from]);
  return (
    <>{at.map((p, i) => (
      <directionalLight key={i} position={p} intensity={strength / lamps} color={mood.sun} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={5} shadow-bias={-0.0004} shadow-normalBias={0.012}
        shadow-camera-left={-reach} shadow-camera-right={reach} shadow-camera-top={reach} shadow-camera-bottom={-reach} shadow-camera-near={1} shadow-camera-far={40} />
    ))}</>
  );
};
