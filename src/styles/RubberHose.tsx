/**
 * /rubber-hose (2026-12-22, from byeloya's lyric-video reel via Muse; Jacob: "Let's learn this video styles and add to
 * studio"). Watched frame by frame, 66 to 81 s of the reel. What makes it work, and what is kept here:
 *   - The words are never captions. Every word is a thing in the scene that the character handles: ice cubes, road signs,
 *     a car roof, a planet in a hoop. Ours: a ship carrying INTERN with SHIP painted on it, FITS squeezed into a box,
 *     MAJOR as a barbell.
 *   - One rubber-hose character (1930s cartoon: pie-cut eyes, white gloves, arms with no elbows that grow as long as the
 *     gag needs) acts out each word and reacts to it.
 *   - One word per beat, a new place about every 1.2 to 1.8 s, and each place is carried into the next (a wave floods
 *     the frame, a hand drags the next scene in, a jagged star tears a hole), never a cut.
 *   - Painted radial strokes and paper grain behind thick, even outlines, in two or three saturated colours.
 *
 * Ours: the student is a red backpack whose front pocket is its mouth, so the real product can come out of it at the end.
 * An object, not a person, so the no-hand-drawn-people rule holds. Words land on the music track's own measured beats.
 */
import React from "react";
import { loadFont } from "@remotion/google-fonts/LuckiestGuy";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { CURVE } from "../system/motion";
import { pickBed } from "../system/sound/bed";
import { TRACKS } from "../system/sound/tracks";
import { Cue, RED, clamp, ramp } from "./common";
import { UmdOpen } from "./UmdOpen";
import { World } from "./world";

const { fontFamily: TOON } = loadFont("normal", { weights: ["400"], subsets: ["latin"] });

const W = 1080;
const H = 1920;
const LINE = "#1C0A30"; // the one outline colour, a plum near-black
const HOSE = "#34125A";
const GLOVE = "#FFF4E2";
const CREAM = "#FFF1D6";
const CORAL = "#FF6B5E";

type P2 = [number, number];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mix = (a: P2, b: P2, k: number): P2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** The rubber pop: overshoots about 15 percent and settles in a third of a second. */
const pop = (f: number, at: number, damping = 9) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping, stiffness: 190, mass: 0.7 } }));
/** A hit that decays: 1 on the frame, gone about 8 frames later. */
const hit = (f: number, at: number, len = 8) => (f < at ? 0 : Math.max(0, 1 - (f - at) / len));

/* ------------------------------------------------ words as things ------------------------------------------------ */

// Luckiest Guy advance widths, in em, read from the font file, so letters can move one by one and still kern as a word
const ADV: Record<string, number> = {
  A: 0.626, B: 0.594, C: 0.515, D: 0.583, E: 0.479, F: 0.487, G: 0.626, H: 0.626, I: 0.297, J: 0.51, K: 0.614, L: 0.452, M: 0.791, N: 0.704, O: 0.638, P: 0.596,
  Q: 0.691, R: 0.606, S: 0.531, T: 0.543, U: 0.623, V: 0.613, W: 0.908, X: 0.588, Y: 0.607, Z: 0.487, "0": 0.633, "1": 0.388, "2": 0.509, "3": 0.528, "4": 0.539,
  "5": 0.531, "6": 0.573, "7": 0.506, "8": 0.571, "9": 0.555, "'": 0.232, "!": 0.279, "?": 0.554, ".": 0.222, ",": 0.223, "-": 0.382, "&": 0.63, " ": 0.195,
};
const CAP = 0.7; // cap height in em
export const wordWidth = (word: string, size: number) => [...word.toUpperCase()].reduce((s, c) => s + (ADV[c] ?? 0.6), 0) * size;

export type LetterMove = { x?: number; y?: number; r?: number; sx?: number; sy?: number; o?: number };

/** A word as a solid object: cream above, colour below, a thick outline and a drop side. Centre at cx, cy; each letter moves alone. */
export const PropWord: React.FC<{ word: string; cx: number; cy: number; size: number; low?: string; move?: (i: number, n: number) => LetterMove }> = ({ word, cx, cy, size, low = CORAL, move }) => {
  const letters = [...word.toUpperCase()];
  const gid = `rh-${word.replace(/\W/g, "")}-${low.slice(1)}`;
  let x = cx - wordWidth(word, size) / 2;
  const placed = letters.map((c, i) => {
    const w = (ADV[c] ?? 0.6) * size;
    const at = x + w / 2;
    x += w;
    return { c, at, m: move?.(i, letters.length) ?? {} };
  });
  const each = (key: string, extra: React.SVGProps<SVGTextElement>, dx = 0, dy = 0) =>
    placed.map(({ c, at, m }, i) => (
      <g key={key + i} opacity={m.o ?? 1} transform={`translate(${at + (m.x ?? 0) + dx} ${cy + (m.y ?? 0) + dy}) rotate(${m.r ?? 0}) scale(${m.sx ?? 1} ${m.sy ?? 1})`}>
        <text textAnchor="middle" y={(size * CAP) / 2} fontFamily={TOON} fontSize={size} strokeLinejoin="round" {...extra}>{c}</text>
      </g>
    ));
  return (
    <g>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0.12" y2="1">
          <stop offset="0.24" stopColor="#FFFFFF" />
          <stop offset="0.46" stopColor={CREAM} />
          <stop offset="0.465" stopColor="#FFFFFF" />
          <stop offset="0.495" stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor={low} />
          <stop offset="0.85" stopColor={low} />
        </linearGradient>
      </defs>
      {each("d", { fill: LINE, stroke: LINE, strokeWidth: size * 0.17 }, size * 0.035, size * 0.075)}
      {each("o", { fill: LINE, stroke: LINE, strokeWidth: size * 0.17 })}
      {each("f", { fill: `url(#${gid})` })}
    </g>
  );
};

/* ------------------------------------------------ the character -------------------------------------------------- */

/** A limb with no elbow. It has a fixed length: closer than that and it bows out, further and it stretches. */
export const Hose: React.FC<{ from: P2; to: P2; len: number; bend?: number; w?: number }> = ({ from, to, len, bend = 1, w = 30 }) => {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const d = Math.max(1, Math.hypot(dx, dy));
  const slack = Math.sqrt(Math.max(0, len * len - d * d)) * 0.62;
  const nx = (-dy / d) * bend * slack, ny = (dx / d) * bend * slack;
  const a = [from[0] + dx * 0.12 + nx, from[1] + dy * 0.12 + ny], b = [from[0] + dx * 0.88 + nx, from[1] + dy * 0.88 + ny];
  const path = `M${from[0]} ${from[1]} C${a[0]} ${a[1]} ${b[0]} ${b[1]} ${to[0]} ${to[1]}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={path} stroke={LINE} strokeWidth={w + 13} />
      <path d={path} stroke={HOSE} strokeWidth={w} />
      <path d={path} stroke="#B58BE8" strokeWidth={w * 0.15} strokeDasharray={`${w * 5} ${w * 1.4}`} transform={`translate(${-w * 0.2} ${-w * 0.2})`} opacity={0.85} />
    </g>
  );
};

export type GlovePose = "open" | "fist" | "point" | "flat";
/** The white glove. Fingers point up at r = 0; the wrist sits at 0,0. `flip` puts the thumb on the other side. */
export const Glove: React.FC<{ at: P2; r?: number; s?: number; pose?: GlovePose; flip?: boolean }> = ({ at, r = 0, s = 1, pose = "open", flip }) => {
  const finger = (deg: number, len: number, x0 = 0): [P2, P2] => {
    const a = (deg * Math.PI) / 180;
    return [[x0, -48], [x0 + Math.sin(a) * len, -48 - Math.cos(a) * len]];
  };
  const F: Record<GlovePose, [P2, P2][]> = {
    open: [finger(-34, 66, -16), finger(0, 74), finger(34, 66, 16), [[24, -34], [66, -30]]],
    flat: [finger(-7, 66, -24), finger(0, 72), finger(7, 66, 24), [[26, -30], [58, -52]]],
    point: [finger(0, 92, -18)],
    fist: [],
  };
  const lines = F[pose];
  const draw = (w: number, c: string) => lines.map(([a, b], i) => <path key={i} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none" />);
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${r}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      {draw(40, LINE)}
      <ellipse cx={0} cy={-44} rx={43} ry={39} fill={GLOVE} stroke={LINE} strokeWidth={8} />
      {draw(26, GLOVE)}
      <ellipse cx={0} cy={-44} rx={36} ry={32} fill={GLOVE} />
      {pose === "fist" || pose === "point" ? <path d="M-14 -72 V-52 M6 -74 V-54 M25 -68 V-52 M-34 -30 Q-6 -16 18 -34" stroke={LINE} strokeWidth={6} strokeLinecap="round" fill="none" />
        : <path d="M-12 -52 V-36 M0 -54 V-36 M12 -52 V-36" stroke={LINE} strokeWidth={5} strokeLinecap="round" fill="none" />}
      <rect x={-34} y={-14} width={68} height={24} rx={12} fill={GLOVE} stroke={LINE} strokeWidth={7} />
    </g>
  );
};

const Shoe: React.FC<{ at: P2; s?: number; flip?: boolean; r?: number }> = ({ at, s = 1, flip, r = 0 }) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${r}) scale(${(flip ? -1 : 1) * s} ${s})`}>
    <path d="M-34 -34 Q-40 22 -30 24 H78 Q92 22 88 4 Q80 -22 36 -24 L26 -38 Q0 -46 -34 -34Z" fill={GLOVE} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-34 10 H88 M30 -24 L20 -8 M46 -20 L36 -5" stroke={LINE} strokeWidth={6} strokeLinecap="round" />
    <path d="M-30 17 H84" stroke={RED} strokeWidth={6} />
  </g>
);

/** Pie-cut eye: tall white, black pupil with a slice out of it, a lid that can close. */
export const PieEye: React.FC<{ x: number; y: number; rx: number; ry: number; look: P2; lid?: number; size?: number; skin?: string }> = ({ x, y, rx, ry, look, lid: lid0 = 0, size = 1, skin = RED }) => {
  const lid = Math.min(0.84, lid0); // a shut eye keeps its lash line
  const id = `eye${Math.round(x)}-${Math.round(y)}-${Math.round(rx)}`;
  const px = look[0] * rx * 0.42, py = look[1] * ry * 0.4, pr = rx * 0.5 * size, ph = ry * 0.5 * size;
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={id}><ellipse rx={rx} ry={ry} /></clipPath>
      <ellipse rx={rx} ry={ry} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <ellipse cx={px} cy={py} rx={pr} ry={ph} fill={LINE} />
        <path d={`M${px} ${py} L${px + pr * 1.3} ${py - ph * 1.1} L${px + pr * 0.1} ${py - ph * 1.3}Z`} fill="#fff" />
        {lid > 0 ? <path d={`M${-rx - 5} ${-ry - 5} H${rx + 5} V${lerp(-ry - 5, ry + 5, lid)} Q0 ${lerp(-ry, ry, lid) + ry * 0.24} ${-rx - 5} ${lerp(-ry - 5, ry + 5, lid)}Z`} fill={skin} stroke={LINE} strokeWidth={7} /> : null}
      </g>
      <ellipse rx={rx} ry={ry} fill="none" stroke={LINE} strokeWidth={8} />
    </g>
  );
};

export type PackPose = {
  at: P2;
  s?: number;
  /** 1 is at rest; under 1 squashes flat and wide, over 1 stretches tall and thin. */
  squash?: number;
  lean?: number;
  look?: P2;
  lid?: number;
  pupils?: number;
  /** 0 is a zipped smile, 1 is wide open. */
  mouth?: number;
  worry?: number;
  handL?: P2; handR?: P2;
  poseL?: GlovePose; poseR?: GlovePose;
  rotL?: number; rotR?: number;
  bendL?: number; bendR?: number;
  armLen?: number;
  footL?: P2; footR?: P2;
  hat?: boolean;
  /** Draw the arms with the body, or leave them for `PackArms` so they can pass in front of a prop. */
  arms?: boolean;
};

const shoulder = (p: PackPose, side: -1 | 1): P2 => {
  const s = p.s ?? 1, q = p.squash ?? 1, a = ((p.lean ?? 0) * Math.PI) / 180;
  const x = (side * 146 * s) / Math.sqrt(q), y = 0 * s * q;
  return [p.at[0] + x * Math.cos(a) - y * Math.sin(a), p.at[1] + x * Math.sin(a) + y * Math.cos(a)];
};

export const PackArms: React.FC<{ p: PackPose; side?: -1 | 1; part?: "both" | "hose" | "glove" }> = ({ p, side, part = "both" }) => {
  const s = p.s ?? 1, len = (p.armLen ?? 330) * s, w = 30 * s;
  return (
    <g>
      {p.handL && side !== 1 ? <>{part !== "glove" ? <Hose from={shoulder(p, -1)} to={p.handL} len={len} bend={p.bendL ?? 1} w={w} /> : null}{part === "hose" ? null : <Glove at={p.handL} r={p.rotL ?? 0} s={s * 1.05} pose={p.poseL} />}</> : null}
      {p.handR && side !== -1 ? <>{part !== "glove" ? <Hose from={shoulder(p, 1)} to={p.handR} len={len} bend={p.bendR ?? -1} w={w} /> : null}{part === "hose" ? null : <Glove at={p.handR} r={p.rotR ?? 0} s={s * 1.05} pose={p.poseR} flip />}</> : null}
    </g>
  );
};

/** The student: a red backpack. The front pocket is the mouth and its zip is the teeth. Centre at `at`, 300 wide at s = 1. */
export const Pack: React.FC<{ p: PackPose; children?: React.ReactNode }> = ({ p, children }) => {
  const { at, s = 1, squash: q = 1, lean = 0, look = [0, 0], lid = 0, mouth: m = 0, worry = 0 } = p;
  const drop = 30 + m * 200;
  const lips = `M-104 62 Q0 ${74 - m * 26} 104 62 Q${100 - m * 6} ${70 + drop * 0.5} 0 ${72 + drop * 0.62} Q${-100 + m * 6} ${70 + drop * 0.5} -104 62Z`;
  return (
    <g>
      {p.footL ? <><Hose from={[at[0] - 70 * s, at[1] + 195 * s * q]} to={[p.footL[0], p.footL[1] - 34 * s]} len={210 * s} bend={1} w={30 * s} /><Shoe at={p.footL} s={s} flip /></> : null}
      {p.footR ? <><Hose from={[at[0] + 70 * s, at[1] + 195 * s * q]} to={[p.footR[0], p.footR[1] - 34 * s]} len={210 * s} bend={-1} w={30 * s} /><Shoe at={p.footR} s={s} /></> : null}
      <g transform={`translate(${at[0]} ${at[1]}) rotate(${lean}) scale(${s / Math.sqrt(q)} ${s * q})`}>
        {/* the loop on top and the side pockets, behind the body */}
        <path d="M-42 -196 q-4 -62 42 -62 q46 0 42 62" fill="none" stroke={LINE} strokeWidth={34} />
        <path d="M-42 -196 q-4 -62 42 -62 q46 0 42 62" fill="none" stroke="#7E1020" strokeWidth={18} />
        {[-1, 1].map((k) => <path key={k} d={`M${k * 140} 60 Q${k * 196} 62 ${k * 190} 150 Q${k * 186} 206 ${k * 138} 202Z`} fill="#A8152A" stroke={LINE} strokeWidth={10} strokeLinejoin="round" />)}
        <path d="M-152 180 Q-166 -20 -142 -112 Q-112 -206 0 -206 Q112 -206 142 -112 Q166 -20 152 180 Q152 216 116 216 H-116 Q-152 216 -152 180Z" fill={RED} stroke={LINE} strokeWidth={11} strokeLinejoin="round" />
        {/* one painted light, one painted shade */}
        <path d="M-128 60 Q-138 -40 -118 -112 Q-92 -178 -30 -186 Q-92 -140 -104 -40 Q-108 20 -104 78Z" fill="#F2545B" />
        <path d="M146 40 Q152 120 144 182 Q142 208 112 208 H10 Q104 196 122 120 Q134 80 146 40Z" fill="#A8152A" />
        <path d="M-118 -84 Q-90 -166 0 -166 Q90 -166 118 -84" fill="none" stroke="#7E1020" strokeWidth={9} strokeDasharray="13 9" />
        {/* the front pocket: the mouth */}
        <path d={`M-122 46 Q0 28 122 46 L128 ${150 + m * 34} Q124 ${196 + m * 30} 84 ${198 + m * 30} H-84 Q-124 ${196 + m * 30} -128 ${150 + m * 34}Z`} fill="#F2545B" stroke={LINE} strokeWidth={9} strokeLinejoin="round" />
        {m > 0.04 ? (
          <>
            <clipPath id="rh-mouth"><path d={lips} /></clipPath>
            <path d={lips} fill="#4A0A24" stroke={LINE} strokeWidth={26} strokeLinejoin="round" />
            <path d={lips} fill="#4A0A24" stroke={CREAM} strokeWidth={13} strokeDasharray="11 8" />
            <path d={lips} fill="#4A0A24" />
            <g clipPath="url(#rh-mouth)"><ellipse cx={0} cy={92 + drop * 0.62} rx={74} ry={18 + m * 52} fill="#FF8FA3" stroke={LINE} strokeWidth={6} /></g>
          </>
        ) : (
          <>
            <path d="M-100 66 Q0 126 100 66" fill="none" stroke={LINE} strokeWidth={26} strokeLinecap="round" />
            <path d="M-100 66 Q0 126 100 66" fill="none" stroke={CREAM} strokeWidth={12} strokeDasharray="11 8" />
          </>
        )}
        {/* the zip pull, always gold, always swinging */}
        <g transform={`translate(104 62) rotate(${-lean * 1.6 + 14 * Math.sin((q - 1) * 20)})`}>
          <path d="M0 0 L4 22" stroke={LINE} strokeWidth={9} strokeLinecap="round" />
          <rect x={-11} y={18} width={28} height={46} rx={13} fill="#FFC24B" stroke={LINE} strokeWidth={7} />
        </g>
        <ellipse cx={-112} cy={14} rx={26} ry={17} fill="#FF8FA3" opacity={0.85} />
        <ellipse cx={112} cy={14} rx={26} ry={17} fill="#FF8FA3" opacity={0.6} />
        <PieEye x={-51} y={-70} rx={50} ry={70} look={look} lid={lid} size={p.pupils} />
        <PieEye x={51} y={-70} rx={50} ry={70} look={look} lid={lid} size={p.pupils} />
        {[-1, 1].map((k) => <path key={k} d={`M${k * 92} ${-164 + worry * 22} Q${k * 56} ${-186 - worry * 4} ${k * 20} ${-160 - worry * 26}`} fill="none" stroke={LINE} strokeWidth={15} strokeLinecap="round" />)}
        {p.hat ? (
          <g transform="translate(0 -206) rotate(-6)">
            <path d="M-104 6 Q-130 -74 0 -84 Q130 -74 104 6Z" fill={GLOVE} stroke={LINE} strokeWidth={9} />
            <path d="M-104 6 Q0 -22 104 6 L98 34 Q0 8 -98 34Z" fill={LINE} />
            <circle cy={-34} r={17} fill="#FFC24B" stroke={LINE} strokeWidth={6} />
          </g>
        ) : null}
        {children}
      </g>
      {p.arms === false ? null : <PackArms p={p} />}
    </g>
  );
};

/* ------------------------------------------------ painted places ------------------------------------------------- */

/** Loose radial brush strokes from one point: the painted sunburst behind a close-up. */
export const Burst: React.FC<{ f: number; cx: number; cy: number; colors: string[]; base: string; seed?: string }> = ({ f, cx, cy, colors, base, seed = "b" }) => (
  <g>
    <rect width={W} height={H} fill={base} />
    <g transform={`rotate(${f * 0.12} ${cx} ${cy})`}>
      {[...Array(190)].map((_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2, wd = 0.012 + random(`${seed}w${i}`) * 0.045;
        const r0 = 160 + random(`${seed}r${i}`) * 520, r1 = r0 + 420 + random(`${seed}l${i}`) * 1100;
        const p = (r: number, d: number) => `${(cx + Math.cos(a + d) * r).toFixed(0)},${(cy + Math.sin(a + d) * r).toFixed(0)}`;
        return <polygon key={i} points={`${p(r0, 0)} ${p(r1, -wd)} ${p(r1, wd)}`} fill={colors[i % colors.length]} opacity={0.22 + random(`${seed}o${i}`) * 0.4} />;
      })}
    </g>
  </g>
);

const Cloud: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = CREAM }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-170 40 Q-214 34 -200 -6 Q-186 -38 -140 -30 Q-122 -88 -58 -76 Q-20 -126 44 -92 Q92 -106 112 -52 Q174 -58 184 -12 Q190 36 142 40Z" fill={c} stroke={LINE} strokeWidth={9} strokeLinejoin="round" />
    <path d="M-150 26 Q-20 40 140 24" stroke="#F0A6B8" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.7} />
  </g>
);

const wave = (y: number, amp: number, len: number, shift: number) => {
  let d = `M-200 ${H + 60} V${y}`;
  for (let x = -200; x <= W + 200; x += 24) d += ` L${x} ${(y - Math.abs(Math.sin(((x + shift) / len) * Math.PI)) * amp).toFixed(1)}`;
  return `${d} V${H + 60}Z`;
};
const Water: React.FC<{ f: number; y: number; c: string; amp?: number; len?: number; dir?: number }> = ({ f, y, c, amp = 34, len = 190, dir = 1 }) => (
  <g>
    <path d={wave(y, amp, len, f * 5 * dir)} fill={c} stroke={LINE} strokeWidth={9} />
    <path d={wave(y + 26, amp * 0.8, len, f * 5 * dir + 12)} fill="none" stroke="#fff" strokeWidth={6} opacity={0.4} />
  </g>
);

const Checker: React.FC<{ y: number; a: string; b: string }> = ({ y, a, b }) => {
  const rows = 6, out: React.ReactNode[] = [];
  const yy = (r: number) => y + (H - y + 40) * Math.pow(r / rows, 1.5);
  const xx = (c: number, r: number) => W / 2 + c * (120 + (yy(r) - y) * 0.55);
  for (let r = 0; r < rows; r++) for (let c = -8; c < 8; c++) if ((r + c) % 2 === 0) out.push(<path key={`${r},${c}`} d={`M${xx(c, r)} ${yy(r)} L${xx(c + 1, r)} ${yy(r)} L${xx(c + 1, r + 1)} ${yy(r + 1)} L${xx(c, r + 1)} ${yy(r + 1)}Z`} fill={b} />);
  return <g><rect y={y} width={W} height={H - y} fill={a} />{out}<path d={`M0 ${y} H${W}`} stroke={LINE} strokeWidth={9} /></g>;
};

const Sweat: React.FC<{ at: P2; f: number; n?: number; r?: number }> = ({ at, f, n = 5, r = 170 }) => (
  <g>
    {[...Array(n)].map((_, i) => {
      const k = ((f + i * 5) % 16) / 16, a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.52;
      return <path key={i} transform={`translate(${at[0] + Math.cos(a) * r * (0.8 + k * 0.5)} ${at[1] + Math.sin(a) * r * (0.8 + k * 0.5)}) rotate(${(a * 180) / Math.PI + 90}) scale(${1 - k * 0.4})`}
        d="M0 -20 Q17 8 0 18 Q-17 8 0 -20Z" fill="#CFF3FF" stroke={LINE} strokeWidth={6} opacity={k > 0.85 ? 0 : 1} />;
    })}
  </g>
);

/** Paint and paper over the whole drawing, fixed, so the outlines sit in it and the frame never flickers. */
const Paint: React.FC = () => (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: "soft-light", pointerEvents: "none" }}>
    <filter id="rh-paint" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.022" numOctaves={4} seed={7} />
      <feColorMatrix type="matrix" values="1.6 0 0 0 -0.3  1.6 0 0 0 -0.3  1.6 0 0 0 -0.3  0 0 0 0 0.34" />
    </filter>
    <filter id="rh-grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency={0.8} numOctaves={2} seed={3} />
      <feColorMatrix type="matrix" values="1.4 0 0 0 -0.2  1.4 0 0 0 -0.2  1.4 0 0 0 -0.2  0 0 0 0 0.35" />
    </filter>
    <rect width="100%" height="100%" filter="url(#rh-paint)" />
    <rect width="100%" height="100%" filter="url(#rh-grain)" />
  </svg>
);

/* ------------------------------------------------ the film ------------------------------------------------------- */

export type Shot = { src: string; image: { w: number; h: number }; crop: { x: number; y: number; w: number; h: number } };
export type RubberHoseProps = {
  /** Said straight to camera, one word per beat. Two short words. */
  call: [string, string];
  /** A word that splits into cargo and a ship: INTERN + SHIP, FRIEND + SHIP, SCHOLAR + SHIP. */
  ship: { lead: string; cargo: string; hull?: string };
  /** A word that gets squeezed into a box. Short: 3 to 5 letters. */
  squeeze: { lead: string; word: string };
  /** The heavy one. 4 to 6 letters. */
  lift: { lead: string; word: string };
  /** What comes out of the pocket: a real capture, never drawn. */
  spill: { words: string; card: Shot; hold?: number };
  source: string;
  cta?: string;
  /** Any track in system/sound/tracks.ts; the words land on its beats. */
  track?: string;
};

const TRACK = "clumsy-daddy"; // 132 bpm, a cartoon walk; its second big lift falls on the barbell
/** The track's own beats as film frames, counted from where the bed starts it. */
export const beatFrames = (track: string, seconds: number) => {
  const from = pickBed("rubber-hose", seconds, track).startAt;
  return TRACKS[track].beats.filter((t: number) => t >= from - 0.02).map((t: number) => Math.round((t - from) * 30));
};
const SECONDS = 20;
export const hosePlan = (p: RubberHoseProps) => {
  const b = beatFrames(p.track ?? TRACK, SECONDS);
  const end = b[18] + (p.spill.hold ?? 122);
  return { b, end };
};
export const hoseEnd = (p: RubberHoseProps) => hosePlan(p).end;

export const RubberHose: React.FC<RubberHoseProps> = (p) => {
  const f = useCurrentFrame();
  const { b, end } = hosePlan(p);
  // the drawing moves on twos, like the cartoons did; the words and the camera move on ones
  const t = Math.floor(f / 2) * 2;
  const bounce = b.reduce((k, x) => Math.max(k, hit(t, x, 9)), 0);
  const blink = [70, 150, 262, 330, 402].some((x) => t >= x && t < x + 4) ? 1 : 0;

  const flood = b[4] - 9; // the wave covers the frame, and drains to be the sea
  const drag = b[8] - 7; // a hand drags the next place in
  const swallow = b[12] - 8; // the box comes up to the lens
  const tear = b[16]; // the dropped barbell tears a star in the picture

  const inWord = (at: number, stagger = 1) => (i: number): LetterMove => {
    const k = pop(f, at + i * stagger);
    return { sx: k, sy: Math.max(0, 2 * k - k * k * 0.9 - 0.1 * k), r: (1 - Math.min(1, k)) * -30 + Math.sin(t * 0.22 + i * 1.7) * 1.8, y: Math.sin(t * 0.2 + i) * 3, o: k > 0 ? 1 : 0 };
  };

  /* 1. to camera */
  const call = () => {
    const near = ramp(f, b[2], b[4], CURVE.quiet.standard);
    const beg = pop(f, b[2] - 3, 12);
    const at: P2 = [540, 1010 - bounce * 26 + near * 20];
    const mouth = Math.max(hit(t, b[1], 11), hit(t, b[2], 14), hit(t, b[3], 10) * 0.6);
    const top = 1600;
    return (
      <>
        <Burst f={t} cx={540} cy={980} base="#6A1FA0" colors={["#FF4F79", "#8E37D6", "#FF8A70", "#4A1486", "#C93BB0"]} />
        <Pack p={{ at, s: 1.72, squash: 1 - bounce * 0.07 + (mouth > 0.5 ? 0.05 : 0), lean: Math.sin(t * 0.09) * 3, look: f < b[1] ? [0, -0.9] : [0.1, 0.25], lid: blink, mouth, worry: ramp(f, b[1], b[2]),
          handL: mix([90, 1980], [250, top - 92], beg), handR: mix([990, 1980], [830, top - 92], beg), rotL: 172, rotR: -172, poseL: "flat", poseR: "flat", bendL: 1, bendR: -1, armLen: 420 }} />
        <Water f={t} y={1770} c="#4A1486" amp={24} len={230} />
        <PropWord word={p.call[0]} cx={540 - wordWidth(p.call[1], 262) / 2 - 24} cy={top + 66} size={262} move={inWord(b[1])} />
        <PropWord word={p.call[1]} cx={540 + wordWidth(p.call[0], 262) / 2 + 24} cy={top + 66} size={262} move={inWord(b[2], 1)} />
      </>
    );
  };

  /* 2. the ship */
  const ship = () => {
    const sail = ramp(f, b[4] - 4, b[5] + 6, CURVE.quiet.enter);
    const x = lerp(-760, 0, sail) + ramp(f, b[7], b[8] + 10, CURVE.quiet.exit) * 260;
    const rock = Math.sin(t * 0.13) * 3.2, by = Math.sin(t * 0.13 + 1) * 14;
    const cargoW = wordWidth(p.ship.cargo, 176);
    const toot = hit(t, b[7], 14);
    return (
      <>
        <defs><linearGradient id="rh-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5B1D9E" /><stop offset="0.45" stopColor="#C93BB0" /><stop offset="0.75" stopColor="#FF8A70" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#rh-dusk)" />
        <circle cx={760} cy={1210} r={300} fill="#FFC98A" stroke={LINE} strokeWidth={9} />
        <Cloud x={190 - f * 0.5} y={760} s={0.8} c="#F9B7C6" />
        <Cloud x={930 - f * 0.3} y={620} s={0.62} c="#F9B7C6" />
        <Cloud x={540} y={410 + Math.sin(t * 0.1) * 8} s={1.5 * pop(f, b[4])} />
        <PropWord word={p.ship.lead} cx={540} cy={372 + Math.sin(t * 0.1) * 8} size={210} move={inWord(b[4])} />
        <Water f={t} y={1400} c="#A92C9C" dir={-1} len={210} />
        <g transform={`translate(${x} ${by}) rotate(${rock} 540 1400)`}>
          {/* smoke, funnel, captain */}
          {[0, 1, 2].map((i) => { const k = ((t + i * 9) % 27) / 27; return <circle key={i} cx={214 - k * 90} cy={900 - k * 200} r={(26 + k * 50) * (1 + toot * 0.5)} fill={CREAM} stroke={LINE} strokeWidth={8} opacity={k > 0.92 ? 0 : 1} />; })}
          <path d="M160 1220 L172 930 H262 L274 1220Z" fill={CREAM} stroke={LINE} strokeWidth={10} strokeLinejoin="round" />
          <path d="M168 1010 L170 960 H264 L267 1010Z" fill={RED} stroke={LINE} strokeWidth={8} />
          <Pack p={{ at: [932, 1040], s: 0.66, squash: 1 - bounce * 0.12, lean: 6, look: [0.8, -0.1], lid: blink, mouth: Math.max(hit(t, b[5], 10), hit(t, b[6], 12), toot), hat: true,
            handL: [836, 1206], poseL: "fist", rotL: -160, handR: mix([1010, 1120], [1030, 770], pop(f, b[6])), poseR: "point", rotR: 12, footL: [890, 1254], footR: [960, 1254], armLen: 330 }} />
          {/* the cargo: each letter drops on deck and hops with the swell */}
          <PropWord word={p.ship.cargo} cx={262 + cargoW / 2} cy={1148} size={176} low="#FFB43B" move={(i) => {
            const at = b[5] - 5 + i * 1.5, k = ramp(f, at, at + 6, CURVE.quiet.exit), land = hit(t, at + 6, 8);
            return { y: (1 - k) * -900 - Math.abs(Math.sin(t * 0.13 + i * 0.6)) * 9, sx: 1 + land * 0.16, sy: 1 - land * 0.24, r: Math.sin(t * 0.15 + i) * 3, o: f >= at ? 1 : 0 };
          }} />
          <path d="M84 1216 H1010 Q1040 1216 1026 1258 Q980 1470 880 1520 H232 Q140 1500 84 1216Z" fill={RED} stroke={LINE} strokeWidth={11} strokeLinejoin="round" />
          <path d="M84 1216 H1010 Q1040 1216 1026 1258 H94Z" fill={CREAM} stroke={LINE} strokeWidth={9} strokeLinejoin="round" />
          <PieEye x={862} y={1330} rx={38} ry={50} look={[0.7, 0]} lid={blink} />
          <PieEye x={938} y={1330} rx={38} ry={50} look={[0.7, 0]} lid={blink} />
          <PropWord word={p.ship.hull ?? "SHIP"} cx={470} cy={1370} size={214} low="#FFB43B" move={inWord(b[6], 0)} />
        </g>
        <Water f={t} y={1500} c="#8326B8" len={240} amp={40} />
        <Water f={t} y={1650} c="#5B1D9E" dir={-1} len={280} amp={44} />
      </>
    );
  };

  /* 3. the squeeze */
  const squeeze = () => {
    const push = ramp(f, b[9] + 2, b[10] - 3, CURVE.quiet.standard);
    const into = ramp(f, b[10] - 1, b[10] + 6, CURVE.quiet.exit);
    const thud = hit(t, b[10] + 6, 10);
    const w0 = wordWidth(p.squeeze.word, 330);
    const narrow = 1 - push * 0.42;
    const shake = push > 0 && push < 1 ? Math.sin(f * 2.4) * 5 : 0;
    const y = lerp(1090, 1386, into);
    const half = (w0 * narrow) / 2 + 128; // the glove reaches about 120 in from its wrist
    const away = pop(f, b[10] + 8, 12);
    const hands = pop(f, b[9] - 4, 12);
    const hl: P2 = mix(mix([140, 1180], [540 - half, 1110], hands), [250, 900], away), hr: P2 = mix(mix([940, 1180], [540 + half, 1110], hands), [830, 900], away);
    const pack: PackPose = { at: [540, 700 + push * 24 - thud * 20], s: 1.02, squash: 1 - push * (1 - into) * 0.16 + thud * 0.1 - bounce * 0.04, look: into > 0.5 ? [0, 0.9] : [0, 0.8], lid: into > 0 ? 0 : push * 0.38, worry: push * (1 - into),
      mouth: into > 0.6 ? 0 : Math.max(hit(t, b[8], 10) * 0.8, push * 0.34), handL: hl, handR: hr, poseL: away > 0.5 ? "open" : "flat", poseR: away > 0.5 ? "open" : "flat",
      rotL: lerp(82, -18, Math.min(1, away)), rotR: lerp(-82, 18, Math.min(1, away)), bendL: 1, bendR: -1, armLen: 640, arms: false };
    return (
      <>
        <Burst f={t} cx={540} cy={800} base="#C22A5E" colors={["#FF8A70", "#E63B6E", "#8E1F86", "#FFB07A", "#A3184F"]} seed="s" />
        <Checker y={1560} a="#FFE3C2" b="#8E37D6" />
        <Pack p={pack} />
        {push > 0.1 && into < 0.3 ? <Sweat at={[540, 640]} f={t} r={250} /> : null}
        {/* box: the back, the word, the front */}
        <g transform={`translate(540 1700) scale(${1 + thud * 0.06} ${1 - thud * 0.09}) translate(-540 -1700)`}>
          <path d="M318 1410 H762 L742 1500 H338Z" fill="#8A5326" stroke={LINE} strokeWidth={10} />
          <PropWord word={p.squeeze.word} cx={540} cy={0} size={330} low="#FFB43B" move={(i, n) => {
            const k = pop(f, b[9] - 5 + i);
            const mid = i - (n - 1) / 2;
            // squash toward the middle: positions and widths shrink together, height swells
            const x0 = [...p.squeeze.word].slice(0, i).reduce((s, c) => s + (ADV[c.toUpperCase()] ?? 0.6), 0) * 330 + ((ADV[p.squeeze.word[i].toUpperCase()] ?? 0.6) * 330) / 2 - w0 / 2;
            return { x: x0 * (narrow - 1) + shake * (mid > 0 ? -1 : 1), y: y + Math.sin(f * 1.7 + i) * push * (1 - into) * 6, sx: narrow * k * (1 + thud * 0.05), sy: (1 + push * 0.36) * k * (1 - thud * 0.12), r: mid * push * -2.5, o: k > 0 ? 1 : 0 };
          }} />
          <path d="M318 1480 H762 L744 1790 H336Z" fill="#D08A45" stroke={LINE} strokeWidth={11} strokeLinejoin="round" />
          <path d="M318 1480 L236 1560 L262 1600 L334 1528Z M762 1480 L844 1560 L818 1600 L746 1528Z" fill="#E5A860" stroke={LINE} strokeWidth={10} strokeLinejoin="round" />
          <path d="M500 1484 H580 V1590 H500Z" fill="#F3C98C" stroke={LINE} strokeWidth={7} />
          <path d="M392 1700 Q540 1764 688 1700" stroke={LINE} strokeWidth={11} fill="none" strokeLinecap="round" />
          <PieEye x={446} y={1642} rx={28} ry={36} look={[0, -0.8]} lid={blink} skin="#D08A45" size={into > 0.5 ? 0.7 : 1} />
          <PieEye x={634} y={1642} rx={28} ry={36} look={[0, -0.8]} lid={blink} skin="#D08A45" size={into > 0.5 ? 0.7 : 1} />
        </g>
        <PackArms p={pack} />
        <PropWord word={p.squeeze.lead} cx={540} cy={330} size={216} move={inWord(b[8])} />
      </>
    );
  };

  /* 4. the lift */
  const lift = () => {
    const strain = ramp(f, b[13] - 2, b[14] - 5);
    const up = pop(f, b[14] - 3, 11);
    const tremble = strain * (f < b[16] - 6 ? 1 : 0) * Math.sin(f * 2.6) * (up > 0.5 ? 9 : 5);
    const fall = ramp(f, b[16] - 6, b[16], CURVE.quiet.exit);
    const barY = lerp(lerp(1500, 690, up), 1430, fall) + tremble * 0.5;
    const body = lerp(lerp(1210, 1130, up), 1400, fall);
    const word = p.lift.word;
    const ww = wordWidth(word, 236);
    const plate = (x: number, k: number) => (
      <g transform={`translate(${x} ${barY}) rotate(${tremble * 0.6})`}>
        <rect x={-46} y={-190} width={92} height={380} rx={40} fill="#8E37D6" stroke={LINE} strokeWidth={11} />
        <rect x={-34} y={-172} width={22} height={330} rx={11} fill="#C08BF0" />
        <PieEye x={-2} y={-108} rx={24} ry={34} look={[k * -0.6, 0.3]} lid={blink} skin="#8E37D6" />
        <PieEye x={30} y={-108} rx={18} ry={30} look={[k * -0.6, 0.3]} lid={blink} skin="#8E37D6" />
        <ellipse cx={12} cy={-46} rx={14} ry={9 + Math.abs(tremble)} fill="#4A0A24" stroke={LINE} strokeWidth={6} />
      </g>
    );
    const pack: PackPose = { at: [540 + tremble, body], s: 0.98, squash: lerp(1 - strain * 0.2, 1.14, up) - fall * 0.55, look: up > 0.5 ? [0, -0.9] : [0, 0.5], pupils: up > 0.5 ? 0.55 : 1, worry: Math.max(strain, up), mouth: up > 0.5 ? 0.75 + Math.sin(f) * 0.08 : strain * 0.3,
      handL: [540 - ww / 2 - 56, barY + 46], handR: [540 + ww / 2 + 56, barY + 46], poseL: "fist", poseR: "fist", rotL: up > 0.5 ? 0 : 180, rotR: up > 0.5 ? 0 : 180, bendL: 1, bendR: -1, armLen: 470, arms: false,
      footL: [400 - up * 34, 1716], footR: [680 + up * 34, 1716] };
    return (
      <>
        <rect width={W} height={H} fill="#4A1486" />
        <Burst f={t} cx={540} cy={690} base="#4A1486" colors={["#8E37D6", "#E63B6E", "#34125A", "#FF6B5E", "#6A1FA0"]} seed="l" />
        <path d="M420 -20 L60 1640 H1020 L660 -20Z" fill="#FFE3C2" opacity={0.2} />
        <Checker y={1600} a="#FFE3C2" b="#E63B6E" />
        <ellipse cx={540} cy={1742} rx={330} ry={34} fill={LINE} opacity={0.4} />
        <Pack p={pack} />
        <rect x={60} y={barY - 13} width={960} height={26} rx={13} fill="#D9D3E6" stroke={LINE} strokeWidth={9} />
        {plate(74, -1)}
        {plate(1006, 1)}
        <PropWord word={word} cx={540} cy={barY - 6} size={236} low="#FFB43B" move={(i) => {
          const k = pop(f, b[13] - 6 + i);
          return { sx: k, sy: k, y: (1 - up) * strain * Math.sin(f * 2 + i) * 4 + tremble * 0.4, r: tremble * 0.4 + Math.sin(f * 1.9 + i * 2) * strain * 1.6, o: k > 0 ? 1 : 0 };
        }} />
        <PackArms p={pack} />
        {strain > 0.1 && fall < 0.2 ? <Sweat at={[540, body - 60]} f={t} n={7} r={260} /> : null}
        <PropWord word={p.lift.lead} cx={540} cy={330} size={216} move={inWord(b[12])} />
      </>
    );
  };

  /* 5. the pocket opens */
  const outK = ramp(f, b[18] - 5, b[18] + 6, CURVE.showy.enter);
  const settle = pop(f, b[18] + 2, 10);
  const { card } = p.spill;
  const cw = 920, ch = (cw * card.crop.h) / card.crop.w;
  const cardY = lerp(930, 1330, outK) + Math.sin(t * 0.09) * 5;
  const cardS = lerp(0.12, 1, outK) * (1 + (settle - Math.min(1, settle)) * 0.25);
  const spill = () => {
    const open = f < b[17] ? hit(t, b[16], 12) * 0.2 : Math.min(1.05, pop(f, b[17], 10));
    const at: P2 = [540, 830 - bounce * 12];
    return (
      <>
        <Burst f={t} cx={540} cy={860} base="#D9202E" colors={["#FF6B5E", "#FF9E6B", "#A8152A", "#E63B6E", "#FFC98A"]} seed="p" />
        <Pack p={{ at, s: 1.34, squash: 1 - hit(t, b[16], 12) * 0.35 + (open > 0.9 ? 0.05 : 0) - bounce * 0.03, look: outK > 0.4 ? (f > b[21] ? [0, 0] : [0, 0.95]) : [0, 0.2], mouth: open, lid: f >= b[22] && f < b[22] + 9 ? 0.55 : blink, pupils: outK > 0.2 ? 0.8 : 1 }} />
        {outK > 0 ? <PackArms p={holding} part="hose" /> : null}
        {outK > 0 ? (
          // the tongue it rides out on
          <path d={`M${at[0] - 62} ${at[1] + 190} Q${at[0] - 84} ${lerp(at[1] + 200, cardY - 40, 0.6)} ${540 - 150 * outK} ${cardY} H${540 + 150 * outK} Q${at[0] + 84} ${lerp(at[1] + 200, cardY - 40, 0.6)} ${at[0] + 62} ${at[1] + 190}Z`} fill="#FF8FA3" stroke={LINE} strokeWidth={11} strokeLinejoin="round" />
        ) : null}
        {[...Array(8)].map((_, i) => {
          const at = b[18 + (i % 5)] + 2, k = ramp(f, at, at + 15, CURVE.showy.enter), a = -Math.PI * (0.06 + (i / 7) * 0.88);
          return k > 0 && k < 1 ? <path key={i} transform={`translate(${540 + Math.cos(a) * (330 + k * 210)} ${1040 + Math.sin(a) * (420 + k * 250)}) rotate(${k * 90}) scale(${Math.sin(k * Math.PI) * 1.5})`} d="M0 -40 L11 -11 L40 0 L11 11 L0 40 L-11 11 L-40 0 L-11 -11Z" fill="#FFE08A" stroke={LINE} strokeWidth={7} strokeLinejoin="round" /> : null;
        })}
        <PropWord word={p.spill.words} cx={540} cy={300} size={Math.min(220, 960 / wordWidth(p.spill.words, 1))} low="#FFB43B" move={inWord(b[18] + 4)} />
      </>
    );
  };
  const holdL: P2 = [540 - (cw / 2) * cardS - 34, cardY + 20], holdR: P2 = [540 + (cw / 2) * cardS + 34, cardY + 20];
  const holding: PackPose = { at: [540, 830 - bounce * 12], s: 1.34, handL: mix([200, 1000], holdL, Math.min(1, outK)), handR: mix([880, 1000], holdR, Math.min(1, outK)), rotL: 96, rotR: -96, poseL: "fist", poseR: "fist", bendL: 1, bendR: -1, armLen: 520 };

  /* the joins */
  const floodY = f < b[4] ? lerp(H + 80, -140, ramp(f, flood, b[4] - 1, CURVE.quiet.standard)) : lerp(-140, H + 200, ramp(f, b[4] + 1, b[4] + 11, CURVE.quiet.standard));
  const dragK = ramp(f, drag, b[8] + 2, CURVE.quiet.standard);
  const grow = ramp(f, swallow, b[12], CURVE.quiet.exit);
  const star = ramp(f, tear, tear + 8, CURVE.quiet.exit);
  const shakeAt = hit(f, tear, 10) * 22 + hit(f, b[10] + 6, 7) * 10;
  const starPts = [...Array(26)].map((_, i) => { const a = (i / 26) * Math.PI * 2, r = (i % 2 ? 0.62 : 1) * (0.9 + random(`st${i}`) * 0.3) * star * 1900; return `${(540 + Math.cos(a) * r).toFixed(0)}px ${(1200 + Math.sin(a) * r).toFixed(0)}px`; }).join(",");
  const starPoly = starPts.replace(/px/g, "").split(",").map((q) => q.trim().replace(" ", ",")).join(" ");
  const svg = (kids: React.ReactNode, style?: React.CSSProperties) => <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", left: 0, top: 0, ...style }}>{kids}</svg>;

  return (
    <World endAt={end} ground="#6A1FA0" ink={CREAM} logo="white" logoSpot="none" font={TOON} fontWeight={400} cta={p.cta} end="iris" endGround="radial-gradient(circle at 50% 46%, #D9202E, #8A1230 78%)" track={p.track ?? TRACK}>
      <AbsoluteFill style={{ transform: `translate(${(Math.sin(f * 2.7) * shakeAt).toFixed(1)}px ${(Math.cos(f * 3.1) * shakeAt).toFixed(1)}px)` }}>
        {f < b[4] ? svg(call()) : null}
        {f >= b[4] && f < b[8] + 3 ? svg(ship(), { transform: `translateX(${-dragK * W}px)` }) : null}
        {f >= drag && f < b[12] ? svg(squeeze(), { transform: `translateX(${(1 - dragK) * W}px) scale(${1 + grow * 5})`, transformOrigin: "540px 1640px" }) : null}
        {f >= drag && f < b[8] + 6 ? svg(<g transform={`translate(${(1 - dragK) * W + ramp(f, b[8] + 1, b[8] + 6, CURVE.quiet.exit) * -500} 0)`}><Hose from={[1500, 700]} to={[70, 960]} len={1700} bend={-1} w={120} /><Glove at={[60, 960]} r={-90} s={3.4} pose="fist" /></g>) : null}
        {f >= b[12] && f < tear + 9 ? svg(<>{lift()}{f < b[12] + 7 ? <path fillRule="evenodd" fill="#D08A45" stroke={LINE} strokeWidth={16} d={`M-60 -60 H${W + 60} V${H + 60} H-60Z M540 ${1000 - ramp(f, b[12], b[12] + 7) * 1500} l${ramp(f, b[12], b[12] + 7) * 1200} ${ramp(f, b[12], b[12] + 7) * 1500} l${-ramp(f, b[12], b[12] + 7) * 1200} ${ramp(f, b[12], b[12] + 7) * 1500} l${-ramp(f, b[12], b[12] + 7) * 1200} ${-ramp(f, b[12], b[12] + 7) * 1500}Z`} /> : null}</>) : null}
        {f >= tear ? (
          <>
            <AbsoluteFill style={{ clipPath: star < 1 ? `polygon(${starPts})` : undefined }}>{svg(spill())}</AbsoluteFill>
            {star < 1 && star > 0 ? svg(<polygon points={starPoly} fill="none" stroke={CREAM} strokeWidth={34} strokeLinejoin="miter" />) : null}
          </>
        ) : null}
        {f >= flood && f < b[4] + 12 ? svg(<><Water f={f * 2} y={floodY} c="#C93BB0" amp={70} len={260} />{[...Array(16)].map((_, i) => <circle key={i} cx={random(`bx${i}`) * W} cy={floodY + 160 + random(`by${i}`) * 1500 - (f - flood) * 14} r={12 + random(`br${i}`) * 34} fill="#FFD3E4" opacity={0.75} />)}</>) : null}
      </AbsoluteFill>
      <Paint />
      {/* the real card, above the paint so the product stays exactly as captured */}
      {f >= b[18] - 5 ? (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 540 - cw / 2, top: cardY - ch / 2, width: cw, height: ch, borderRadius: 32, overflow: "hidden", border: `9px solid ${LINE}`, boxSizing: "content-box", margin: -9,
            transform: `scale(${cardS}) rotate(${((1 - outK) * -20 + Math.sin(t * 0.07) * 0.5).toFixed(2)}deg)`, boxShadow: `10px 16px 0 ${LINE}`, background: "#1a0f12" }}>
            <Img src={staticFile(card.src)} style={{ position: "absolute", left: (-card.crop.x * cw) / card.crop.w, top: (-card.crop.y * cw) / card.crop.w, width: (card.image.w * cw) / card.crop.w, height: "auto", maxWidth: "none" }} />
          </div>
          {svg(<PackArms p={holding} part="glove" />)}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1650, textAlign: "center", fontFamily: TOON, fontSize: 38, color: CREAM, opacity: interpolate(f, [b[19] + 6, b[19] + 16], [0, 0.95], clamp) }}>{p.source}</div>
        </AbsoluteFill>
      ) : null}
      <UmdOpen bigCy={330} bigH={300} tagCy={118} tagH={70} outAt={end - 10} />
      {[b[1], b[2], b[5], b[6], b[9], b[13]].map((x, i) => <Cue key={x} at={x} name={i % 2 ? "switch-tap" : "hit-weak"} volume={0.4} />)}
      <Cue at={flood} name="air-woosh-quick" volume={0.5} />
      <Cue at={drag} name="air-woosh-quick" volume={0.5} />
      <Cue at={b[10] + 5} name="hit-weak" volume={0.6} />
      <Cue at={tear} name="bass-hit-short" volume={0.6} />
      <Cue at={b[17]} name="paper-move-quick" volume={0.5} />
      <Cue at={b[18]} name="chime-crystal" volume={0.4} />
    </World>
  );
};
