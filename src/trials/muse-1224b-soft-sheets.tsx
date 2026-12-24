/**
 * Proofs for the Dec 24 Muse pass, "3D that reads as a real object" (Windows 11 film by NotReal, three render fixes, twelve words).
 *   SoftSheets-Proof-16x9   three shots of real CampusAI cards as paper: the ticket, the job stack, the ask ribbon. No sound.
 *   The phone before and after is its own file (muse-1224b-soft-phone.tsx, local: it uses the phone film's private model).
 * Captures are the Dec 24 ones in public/letter-carry (sample student).
 */
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Easing, Sequence, cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { brand } from "../kit/brand";
import { ARROW, Kick } from "../kit/effects/SketchToObject";
import { Acrylic, DAY, Sheet, SoftLight, cut, flutter, grain, ring, roll } from "../kit/effects/SoftSheets";

const RED = brand("campusai").color.accent;
const C = { table: "#EFEEEF", blush: "#F5C3C1", rose: "#EC8F90", wine: "#7C1424", cream: "#FFEFD6", peach: "#FFC7A0", mist: "#B9C6EA", red: RED };
const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 0.84, 0.3, 1), SOFT = Easing.bezier(0.45, 0, 0.2, 1), IN = Easing.bezier(0.6, 0, 0.9, 0.4);
const k = (f: number, a: number, b: number, e: (t: number) => number = SOFT) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

const useImgs = <K extends string>(src: Record<K, string>) => {
  const [h] = useState(() => delayRender("soft sheets captures"));
  const [m, setM] = useState<Record<K, HTMLImageElement> | null>(null);
  useEffect(() => {
    Promise.all((Object.keys(src) as K[]).map(async (n) => { const i = new Image(); i.src = staticFile(src[n]); await i.decode(); return [n, i] as const; }))
      .then((e) => { setM(Object.fromEntries(e) as Record<K, HTMLImageElement>); continueRender(h); }).catch((e) => cancelRender(e));
  }, []);
  return m;
};

/** Camera on a long lens looking down at the table. It arrives fast, drifts, and leaves fast, so shots hand off mid move. */
const Glide: React.FC<{ len: number; a: [number, number]; b: [number, number]; dist?: number; az?: number; el?: number }> = ({ len, a, b, dist = 14.5, az = -1.18, el = 0.92 }) => {
  const f = useCurrentFrame(), { camera } = useThree();
  const inn = 1 - k(f, -6, 16, OUT), out = k(f, len - 9, len + 3, IN), t = f / len;
  const x = a[0] + (b[0] - a[0]) * t - inn * 2.4 + out * 3, y = a[1] + (b[1] - a[1]) * t - inn * 1.0 + out * 1.3;
  camera.up.set(0, 0, 1);
  camera.position.set(x + dist * Math.cos(el) * Math.cos(az), y + dist * Math.cos(el) * Math.sin(az), dist * Math.sin(el));
  camera.lookAt(x, y, 0); camera.updateMatrixWorld();
  return null;
};

type Key = { f: number; p: [number, number, number]; e?: [number, number, number] };
/** The pointer, solid, on a smooth path through its keys. */
const Pointer: React.FC<{ keys: Key[]; s?: number }> = ({ keys, s = 0.56 }) => {
  const f = useCurrentFrame();
  const path = useMemo(() => new THREE.CatmullRomCurve3(keys.map((q) => new THREE.Vector3(...q.p)), false, "centripetal"), []);
  let i = 0; while (i < keys.length - 2 && f > keys[i + 1].f) i++;
  const t = k(f, keys[i].f, keys[i + 1].f, SOFT), at = path.getPoint((i + t) / (keys.length - 1));
  const e0 = keys[i].e ?? [0, 0, 0], e1 = keys[i + 1].e ?? [0, 0, 0];
  return (
    <mesh geometry={ARROW} position={at} rotation={[0, 1, 2].map((j) => e0[j] + (e1[j] - e0[j]) * t) as [number, number, number]} scale={s} castShadow>
      <meshPhysicalMaterial color={RED} roughness={0.28} clearcoat={1} clearcoatRoughness={0.12} />
    </mesh>
  );
};

const Table: React.FC<{ color: string; tex: THREE.Texture }> = ({ color, tex }) => {
  const t = useMemo(() => { const q = tex.clone(); q.repeat.set(26, 26); q.needsUpdate = true; return q; }, [tex]);
  return <mesh receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color={color} roughness={0.95} bumpMap={t} bumpScale={1} /></mesh>;
};
const Disc: React.FC<{ p: [number, number, number]; r: number; th?: number; color: string; tex: THREE.Texture }> = ({ p, r, th = 0.12, color, tex }) => (
  <Sheet spec={{ w: r * 2, h: r * 2, th, r, steps: 24, across: 16 }} p={[p[0], p[1], p[2] + th / 2]} color={color} finish="clay" grainTex={tex} />
);
/** Coloured paper lying on the table, never quite flat. */
const Plate: React.FC<{ w: number; h: number; p: [number, number]; turn: number; color: string; tex: THREE.Texture; lift?: number; ph?: number }> = ({ w, h, p, turn, color, tex, lift = 0.09, ph = 0 }) => (
  <Sheet spec={{ w, h, th: 0.03, r: 0.05, steps: 60 }} p={[p[0], p[1], 0.02]} turn={turn} color={color} finish="clay" grainTex={tex} warp={(x, y, q) => [x, y, q + lift * (1 + Math.sin(y * 2.3 + x * 0.7 + ph)) * Math.min(1, Math.abs(y) / (h * 0.4))]} />
);
const Tube: React.FC<{ p: [number, number]; len: number; r: number; turn: number; color: string; tex: THREE.Texture }> = ({ p, len, r, turn, color, tex }) => (
  <Sheet spec={{ w: r * 13, h: len, th: 0.05, r: 0.04, along: "x", steps: 150, across: 10 }} p={[p[0], p[1], 0.03]} turn={turn} color={color} finish="clay" grainTex={tex} warp={roll(-r * 5.2, r, 0.07)} />
);

/* ------------------------------------------------------------ shot 1: the ticket is pressed onto the calendar */
const A = { land: 24, press: 44, end: 84 };
const EV = { px: 1180, py: 950, w: 3.3, h: (3.3 * 950) / 1180 };
const BTN = { x: 511, y: 746, w: 592, h: 157 };
const Ticket: React.FC<{ m: Imgs; tex: THREE.Texture }> = ({ m, tex }) => {
  const f = useCurrentFrame();
  const box = { x: 4, y: 4, w: EV.px - 8, h: EV.py - 8 }, hide = [{ ...BTN, x: BTN.x - 6, y: BTN.y - 6, w: BTN.w + 12, h: BTN.h + 12, color: "#FDFDFC" }];
  const t = useMemo(() => ({ a: cut(m.event, box, "#FFFFFF", hide), b: cut(m.added, box, "#FFFFFF", hide), add: cut(m.event, BTN, "#FDFDFC"), on: cut(m.added, { x: 535, y: 746, w: 572, h: 157 }, "#FFFFFF") }), []);
  const u = EV.w / EV.px, bx = (BTN.x + BTN.w / 2 - EV.px / 2) * u, by = -(BTN.y + BTN.h / 2 - EV.py / 2) * u;
  const done = f >= A.press + 3, s = (f - A.press - 2) / FPS;
  const wind = 0.2 * (1 - k(f, 4, A.land + 14, OUT)), lift = 1.15 * (1 - k(f, 0, A.land + 4, OUT));
  const z = (x: number, y: number) => flutter(wind, f * 0.34 + 1, 0.4, 1.7)(x, y, 0)[2] + ring(x, y, bx, by, s, 0.18, 2.6, 0.62, [BTN.w * u / 2, BTN.h * u / 2]);
  const down = 0.1 * (k(f, A.press - 4, A.press + 1, IN) - 0.45 * k(f, A.press + 3, A.press + 14, OUT));
  return (
    <>
      <Sheet spec={{ w: 3.7, h: 5.6, th: 0.035, r: 0.1, along: "y", steps: 90 }} p={[-0.1, -0.9, 0.03]} color={C.blush} grainTex={tex} finish="clay" warp={(x, y, q) => { const [a, b, c] = roll(1.75, 0.3, 0.06)(-y, x, q); return [b, -a, c]; }} />
      <Sheet spec={{ w: 3.5, h: 3.0, th: 0.04, r: 0.24, steps: 60 }} p={[0.12, -0.1, 0.1 + lift * 0.4]} color={C.wine} grainTex={tex} finish="clay" warp={flutter(wind * 0.8, f * 0.34 + 0.3, 0.4, 1.7)} />
      <group position={[0, 0, 0.24 + lift]}>
        <Sheet spec={{ w: EV.w, h: EV.h, th: 0.1, r: 0.27, steps: 90, across: 60, notch: { at: -0.6, r: 0.16 } }} face={done ? t.b : t.a} finish="card" grainTex={tex} warp={(x, y, q) => [x, y, q + z(x, y)]} />
        <Sheet spec={{ w: BTN.w * u, h: BTN.h * u, th: 0.2, r: 0.14, steps: 30, across: 40 }} p={[bx, by, 0.12 - down]} face={done ? t.on : t.add} finish="gloss" grainTex={tex} warp={(x, y, q) => [x, y, q + z(x + bx, y + by)]} />
      </group>
      <Pointer keys={[
        { f: 0, p: [-3.6, 2.6, 1.0], e: [0.5, 0.5, 1.2] }, { f: 16, p: [-0.4, 1.7, 2.1], e: [0.7, -0.4, 0.2] }, { f: 34, p: [2.2, 0.2, 1.5], e: [0.4, 0.2, -0.3] },
        { f: A.press, p: [bx + 0.64, by - 0.1, 0.44], e: [0.12, 0.05, 0] }, { f: A.press + 12, p: [bx + 0.85, by - 0.25, 1.0], e: [0.35, 0.2, 0] }, { f: A.end + 6, p: [3.6, 1.6, 1.5], e: [0.6, 0.4, -0.8] },
      ]} />
      <Acrylic s={[0.5, 0.42, 0.34]} p={[-2.35, 1.35, 0]} turn={0.3} /><Acrylic s={[0.34, 0.34, 0.5]} p={[2.45, -1.5, 0]} turn={0.7} tint="#FFD9D9" />
      <Disc p={[-2.5, 0.35, 0]} r={0.36} color={C.peach} tex={tex} /><Disc p={[-2.4, 0.44, 0.12]} r={0.36} color={C.cream} tex={tex} />
      <Tube p={[2.7, 1.1]} len={2.2} r={0.17} turn={0.25} color={C.mist} tex={tex} /><Tube p={[-2.6, -1.3]} len={1.7} r={0.13} turn={-0.15} color={C.red} tex={tex} />
      <Plate w={3.4} h={3.8} p={[2.9, 2.7]} turn={0.12} color={C.peach} tex={tex} ph={3.4} />
      <Plate w={3} h={2.4} p={[-2.6, 2.6]} turn={-0.08} color={C.mist} tex={tex} ph={-3.4} />
    </>
  );
};

/* ------------------------------------------------------------ shot 2: roles settle, the match stands up */
const B = { end: 66, chip: 34 };
const JOB = { px: 1308, py: 588, w: 4.1, h: (4.1 * 588) / 1308 };
const CHIP = { x: 498, y: 45, w: 298, h: 62 };
const Stack: React.FC<{ m: Imgs; tex: THREE.Texture }> = ({ m, tex }) => {
  const f = useCurrentFrame();
  const t = useMemo(() => ({ job: cut(m.job, { x: 9, y: 9, w: JOB.px - 18, h: JOB.py - 18 }), chip: cut(m.job, CHIP, "#E4F8EF") }), []);
  const u = JOB.w / JOB.px, cx = (CHIP.x + CHIP.w / 2 - JOB.px / 2) * u, cy = -(CHIP.y + CHIP.h / 2 - JOB.py / 2) * u;
  const cols = [C.mist, C.peach, C.wine, C.blush, C.red];
  const up = k(f, B.chip, B.chip + 9, Easing.bezier(0.3, 1.6, 0.5, 1)), s = (f - B.chip) / FPS;
  const top = (x: number, y: number) => { const g = 1 - k(f, 10, 34, OUT); return flutter(0.12 * g, f * 0.4, 0.25, 1.5)(x, y, 0)[2] + 0.5 * g * Math.max(0, x / JOB.w + 0.5) ** 2 + ring(x, y, cx, cy, s, 0.085, 2.6, 0.6, [CHIP.w * u / 2, CHIP.h * u / 2]); };
  return (
    <>
      {cols.map((c, i) => {
        const g = 1 - k(f, i * 2 - 4, i * 2 + 14, OUT);
        return <Sheet key={i} spec={{ w: JOB.w, h: JOB.h, th: 0.05, r: 0.14, steps: 50, across: 50 }} p={[(i % 2 ? 0.07 : -0.05) + g * 0.3, (i % 3) * 0.04 - 0.05, 0.05 + i * 0.075 + g * (0.3 + i * 0.2)]} turn={(i % 2 ? 1 : -1) * 0.018} color={c} finish="clay" grainTex={tex} warp={flutter(0.12 * g, f * 0.4, 0.25, 1.5)} />;
      })}
      <group position={[0, 0, 0.49 + 1.75 * (1 - k(f, 0, 32, Easing.bezier(0.3, 0.5, 0.3, 1)))]}>
        <Sheet spec={{ w: JOB.w, h: JOB.h, th: 0.08, r: 0.14, steps: 70, across: 90 }} face={t.job} finish="card" grainTex={tex} warp={(x, y, q) => [x, y, q + top(x, y)]} />
        <Sheet spec={{ w: CHIP.w * u, h: CHIP.h * u, th: 0.13, r: 0.07, steps: 20, across: 30 }} p={[cx, cy, 0.02 + 0.09 * up]} face={t.chip} finish="gloss" grainTex={tex} warp={(x, y, q) => [x, y, q + top(x + cx, y + cy)]} />
      </group>
      <Pointer keys={[{ f: 0, p: [3.2, -1.2, 0.8], e: [0.4, 0.3, 0.6] }, { f: 14, p: [2.6, 1.0, 1.9], e: [0.8, -0.5, 0] }, { f: B.chip, p: [cx + 0.5, cy - 0.12, 0.85], e: [0.15, 0.1, 0] }, { f: B.chip + 12, p: [cx + 1.5, cy + 0.6, 1.4], e: [0.4, 0.2, -0.3] }, { f: B.end + 6, p: [-2.4, 2.4, 1.6], e: [0.7, 0.5, 0.9] }]} />
      <Acrylic s={[0.42, 0.42, 0.36]} p={[-2.75, 1.2, 0]} turn={0.5} />
      <Tube p={[-2.75, 0.1]} len={2.2} r={0.16} turn={0.1} color={C.rose} tex={tex} /><Tube p={[2.75, -0.7]} len={1.7} r={0.12} turn={-0.2} color={C.mist} tex={tex} />
      <Disc p={[2.45, 1.35, 0]} r={0.36} color={C.red} tex={tex} /><Disc p={[-1.6, -1.5, 0]} r={0.3} color={C.peach} tex={tex} />
      <Plate w={5} h={2.2} p={[1.2, 2.3]} turn={0.06} color={C.cream} tex={tex} ph={1.6} />
      <Plate w={2.6} h={3.6} p={[-2.6, -1.9]} turn={0.1} color={C.blush} tex={tex} ph={-3.6} />
    </>
  );
};

/* ------------------------------------------------------------ shot 3: the ask unrolls */
const D = { open: 34, press: 48, end: 78 };
const ASK = { x: 58, y: 56, w: 2082, h: 238 };
const Ribbon: React.FC<{ m: Imgs; tex: THREE.Texture }> = ({ m, tex }) => {
  const f = useCurrentFrame();
  const W = 5.8, u = W / ASK.w, H = ASK.h * u, SEND = { x: 2019, y: 175, r: 86 };
  const t = useMemo(() => ({ bar: cut(m.ask, ASK, "#FFFFFF", [{ x: SEND.x - 92, y: SEND.y - 92, w: 184, h: 184, color: "#FFFFFF" }]), send: cut(m.ask, { x: SEND.x - 82, y: SEND.y - 82, w: 164, h: 164 }, "#E21833") }), []);
  const from = -W / 2 + 0.35 + (W + 0.6) * k(f, -2, D.open, Easing.bezier(0.35, 0, 0.25, 1));
  const sx = (SEND.x - ASK.x - ASK.w / 2) * u, sy = -(SEND.y - ASK.y - ASK.h / 2) * u, s = (f - D.press - 2) / FPS;
  const curl = roll(from, 0.3, 0.13);
  const wave = (x: number, y: number) => ring(x, y, sx, sy, s, 0.11, 4.2, 0.6, [0.2, 0.2]) * Math.exp(Math.hypot(x - sx, y - sy) * 0.35);
  const up = k(f, D.open + 1, D.open + 9, Easing.bezier(0.3, 1.6, 0.5, 1)), down = 0.08 * (k(f, D.press - 3, D.press + 1, IN) - 0.6 * k(f, D.press + 3, D.press + 12, OUT));
  return (
    <>
      <Sheet spec={{ w: W + 0.7, h: H + 0.75, th: 0.05, r: 0.3, along: "x", steps: 60 }} p={[0, 0, 0.03]} color={C.blush} finish="clay" grainTex={tex} />
      <Sheet spec={{ w: W, h: H, th: 0.09, r: H / 2 - 0.01, along: "x", steps: 220, across: 14 }} p={[0, 0, 0.13]} face={t.bar} finish="card" grainTex={tex} warp={(x, y, q) => { const p = curl(x, y, q); return [p[0], p[1], p[2] + (x <= from ? wave(x, y) : 0)]; }} />
      {up > 0 ? <Sheet spec={{ w: 0.46, h: 0.46, th: 0.17 * up + 0.01, r: 0.23, steps: 20, across: 16 }} p={[sx, sy, 0.13 + 0.09 * up - down]} face={t.send} finish="gloss" grainTex={tex} /> : null}
      <Pointer keys={[{ f: 0, p: [-2.9, 1.3, 0.9], e: [0.4, 0.4, 0.8] }, { f: 20, p: [0.6, 1.3, 1.6], e: [0.7, -0.4, 0.2] }, { f: D.press, p: [sx + 0.12, sy, 0.42], e: [0.12, 0.05, 0] }, { f: D.press + 12, p: [sx + 0.35, sy - 0.2, 0.9], e: [0.35, 0.2, 0] }, { f: D.end + 6, p: [sx + 0.5, sy - 0.3, 1.05], e: [0.4, 0.25, 0.05] }]} />
      <Acrylic s={[0.5, 0.36, 0.3]} p={[0.7, 1.15, 0]} turn={0.2} tint="#DDE4FF" />
      <Tube p={[-1.6, -1.5]} len={2.4} r={0.2} turn={1.1} color={C.wine} tex={tex} /><Tube p={[-0.6, -1.7]} len={2.0} r={0.16} turn={1.1} color={C.rose} tex={tex} /><Tube p={[1.9, 1.8]} len={2.2} r={0.15} turn={1.4} color={C.mist} tex={tex} />
      <Disc p={[2.6, -1.3, 0]} r={0.38} color={C.peach} tex={tex} /><Disc p={[2.72, -1.22, 0.12]} r={0.38} color={C.red} tex={tex} />
      <Plate w={4.4} h={2.4} p={[-2.4, 2.1]} turn={-0.05} color={C.peach} tex={tex} ph={-2.4} />
      <Plate w={3.6} h={2.6} p={[2.8, -2.4]} turn={0.07} color={C.mist} tex={tex} ph={2.8} />
    </>
  );
};

type Imgs = Record<"event" | "added" | "job" | "ask", HTMLImageElement>;
export const Look: React.FC = () => (
  <EffectComposer multisampling={4}>
    <N8AO aoRadius={0.45} distanceFalloff={0.7} intensity={2.6} color="#4A2630" quality="high" />
    <ToneMapping mode={ToneMappingMode.NEUTRAL} />
  </EffectComposer>
);
const Shot: React.FC<{ m: Imgs; len: number; table?: string; cam: { a: [number, number]; b: [number, number]; dist?: number }; El: React.FC<{ m: Imgs; tex: THREE.Texture }> }> = ({ m, len, table = C.table, cam, El }) => {
  const { width, height } = useVideoConfig();
  const tex = useMemo(() => grain("paper"), []);
  return (
    <ThreeCanvas width={width} height={height} shadows camera={{ fov: 15, near: 1, far: 80 }} gl={{ antialias: true }}>
      <SoftLight mood={DAY} /><Glide len={len} {...cam} /><Table color={table} tex={tex} />
      <El m={m} tex={tex} /><Look /><Kick />
    </ThreeCanvas>
  );
};
export const SHEETS_FRAMES = A.end + B.end + D.end;
export const SoftSheetsProof: React.FC = () => {
  const m = useImgs({ event: "letter-carry/r-event.png", added: "letter-carry/r-event-added.png", job: "letter-carry/r-job.png", ask: "letter-carry/want-26.png" });
  return (
    <AbsoluteFill style={{ background: C.table }}>
      {m ? <>
        <Sequence durationInFrames={A.end}><Shot m={m} len={A.end} cam={{ a: [-0.15, -0.35], b: [0.2, -0.15] }} El={Ticket} /></Sequence>
        <Sequence from={A.end} durationInFrames={B.end}><Shot m={m} len={B.end} cam={{ a: [-0.2, -0.1], b: [0.15, 0.1] }} El={Stack} /></Sequence>
        <Sequence from={A.end + B.end} durationInFrames={D.end}><Shot m={m} len={D.end} cam={{ a: [-0.3, -0.15], b: [0.3, 0.05], dist: 19 }} El={Ribbon} /></Sequence>
      </> : null}
    </AbsoluteFill>
  );
};
