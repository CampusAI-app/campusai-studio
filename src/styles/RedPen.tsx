/**
 * /red-pen (2026-12-22, from byeloya's lyric-video reel via Muse; Jacob: "Let's learn this video styles and add to
 * studio"). Watched frame by frame, 21.6 to 32 s of the reel: "your love letter gets edited until she's rubbed off the
 * page". What makes it work, and what is kept here:
 *   - One sheet of aged, ruled paper is the whole world. It scrolls; it never cuts.
 *   - Two inks. Black writes the letter in a careful hand; a red pen answers in brackets in a rough one, strikes words
 *     out and draws on the people. The second voice is the joke.
 *   - A real, heavy pen passes over the page: big, blurred when it moves fast, casting a soft shadow, its nib exactly
 *     where the ink appears.
 *   - The drawn people react to each line, and the red pen draws on them.
 *
 * Ours: a cover letter being marked up. The turn is a real CampusAI card taped to the page with the reason it fits, and
 * then the letter says that instead. The people are Open Peeps (CC0), one in each ink, never drawn by hand.
 */
import React from "react";
import { loadFont as loadHand } from "@remotion/google-fonts/HomemadeApple";
import { loadFont as loadRed } from "@remotion/google-fonts/RockSalt";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { CURVE } from "../system/motion";
import { Cue, clamp, ramp } from "./common";
import { Peep, type BodyName, type FaceName, type GlassesName, type HairName } from "./peeps/Peep";
import { beatFrames, type Shot } from "./RubberHose";
import { UmdOpen } from "./UmdOpen";
import { World } from "./world";

const { fontFamily: HAND } = loadHand("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: ROUGH } = loadRed("normal", { weights: ["400"], subsets: ["latin"] });

const W = 1080;
const H = 1920;
const INK = "#20203A";
const REDINK = "#CF1F2E";
const PAPER = "#EAD9B0";
const LEFT = 150; // the margin rule sits just left of the writing

// advance widths in thousandths of an em for characters 32 to 126, read from the font files, so the nib knows where it is
const APPLE = [350,411,268,661,554,883,431,146,542,500,386,361,305,331,270,387,524,363,603,526,605,592,520,433,477,461,326,320,403,390,373,455,790,892,793,791,788,743,615,740,780,1081,526,586,743,1080,713,735,703,695,577,618,1146,734,530,893,514,612,525,448,427,442,337,521,135,648,611,610,674,594,590,646,578,377,311,631,523,1028,585,539,672,583,646,578,467,715,581,1038,396,646,456,419,321,384,449];
const ROCK = [410,307,479,1132,892,1179,1020,257,418,466,797,883,206,776,243,444,862,543,755,901,647,871,884,839,731,917,328,281,800,1136,713,810,1304,643,1205,891,908,955,886,984,903,374,797,764,864,1083,934,1076,904,1471,859,842,643,868,759,1164,735,737,1145,560,801,616,823,531,456,719,745,725,699,571,749,735,672,304,663,625,525,972,740,686,795,921,972,574,704,641,534,884,612,534,786,518,298,598,1094];
const widthOf = (t: string, size: number, rough = false) => [...t].reduce((s, c) => s + ((rough ? ROCK : APPLE)[c.charCodeAt(0) - 32] ?? 600), 0) * size / 1000;

type P2 = [number, number];
type Person = { face: FaceName; hair?: HairName; body?: BodyName; glasses?: GlassesName };
export type Doodle = "nose" | "horns" | "halo" | "tear" | "heart" | "none";
export type RedPenProps = {
  /** The letter as they first write it: 1 or 2 short lines each, and what the red pen says back. */
  marks: {
    lines: string[];
    /** The exact words to strike out or ring, from one of the lines. */
    word?: string;
    how?: "strike" | "ring";
    red: string;
    /** Who is on the page: the writer in black, or the reader in red. */
    who: "writer" | "reader";
    face: FaceName;
    /** What the red pen draws on them. */
    doodle?: Doodle;
  }[];
  writer: Person;
  reader: Person;
  /** The turn: a line in black, then a real capture taped to the page, and the box on it the red pen rings (capture px). */
  ask: { lines: string[]; card: Shot; ring: { x: number; y: number; w: number; h: number } };
  /** The letter again, now saying the thing on the card. */
  fix: { lines: string[]; red: string; face: FaceName };
  source: string;
  cta?: string;
  track?: string;
};

const TRACK = "slow-walk"; // 90 bpm: a line a bar
const BAR = 5; // beats per marked line: 3.3 s, long enough to read the line and the answer
export const penPlan = (p: RedPenProps) => {
  const b = beatFrames(p.track ?? TRACK, 26);
  const n = p.marks.length;
  const at = p.marks.map((_, i) => b[i * BAR]);
  const ask = b[n * BAR], fix = b[n * BAR + 8];
  return { b, at, ask, fix, end: b[n * BAR + 16] };
};
export const penEnd = (p: RedPenProps) => penPlan(p).end;

/* ---------------- the page as a list of strokes: every mark knows its time, its ink and where the nib is ---------------- */

type Stroke = { at: number; dur: number; red: boolean; tip: (k: number) => P2; el: (k: number, key: string) => React.ReactNode };

/** Handwriting that appears left to right with the nib riding its edge. */
const write = (text: string, x: number, y: number, size: number, at: number, dur: number, red = false, r = 0): Stroke => {
  const w = widthOf(text, size, red);
  return {
    at, dur, red,
    tip: (k) => [x + w * k, y - size * 0.22 + Math.sin(k * text.length * 3.1) * size * 0.24 + Math.sin((r * Math.PI) / 180) * w * k],
    el: (k, key) => {
      const id = `rp-${key}`;
      return (
        <g key={key} transform={`rotate(${r} ${x} ${y})`}>
          <clipPath id={id}><path d={`M${x - 60} ${y - size * 1.9} H${x + w * k + size * 0.16} L${x + w * k - size * 0.1} ${y + size * 1.3} H${x - 60}Z`} /></clipPath>
          <text x={x} y={y} fontFamily={red ? ROUGH : HAND} fontSize={size} fill={red ? REDINK : INK} clipPath={k < 1 ? `url(#${id})` : undefined} style={{ whiteSpace: "pre" }}>{text}</text>
        </g>
      );
    },
  };
};

/** A freehand line through points, drawn with a little pressure: thick in the middle, wobbling. */
const line = (pts: P2[], at: number, dur: number, red = true, w = 9): Stroke => {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const total = seg.reduce((a, c) => a + c, 0);
  const pointAt = (k: number): P2 => {
    let d = k * total;
    for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const q = d / (seg[i] || 1); return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q]; } d -= seg[i]; }
    return pts[pts.length - 1];
  };
  const d = pts.map((q, i) => (i === 0 ? `M${q[0]} ${q[1]}` : i < pts.length - 1 ? `Q${q[0]} ${q[1]} ${(q[0] + pts[i + 1][0]) / 2} ${(q[1] + pts[i + 1][1]) / 2}` : `L${q[0]} ${q[1]}`)).join(" ");
  return {
    at, dur, red, tip: pointAt,
    el: (k, key) => (
      <g key={key} fill="none" stroke={red ? REDINK : INK} strokeLinecap="round" strokeLinejoin="round">
        <path d={d} strokeWidth={w} pathLength={1} strokeDasharray={`${k} 2`} />
        <path d={d} strokeWidth={w * 0.55} pathLength={1} strokeDasharray={`${k} 2`} transform="translate(2.5 3)" opacity={0.7} />
      </g>
    ),
  };
};
const ringPts = (cx: number, cy: number, rx: number, ry: number, turns = 1.12, seed = "r"): P2[] =>
  [...Array(30)].map((_, i) => { const a = -2.2 + (i / 29) * Math.PI * 2 * turns, k = 1 + (random(`${seed}${i}`) - 0.5) * 0.05 + i * 0.0025; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });

// where things sit on an Open Peeps bust, in its own 850 x 1200 box
const FIG_W = 760;
const FIG = FIG_W / 850;
const figX = 190, figTop = 900;
const onFace = (x: number, y: number): P2 => [figX + x * FIG, figTop + y * FIG];

/** What the red pen draws on somebody. */
const doodle = (kind: Doodle | undefined, y0: number, at: number): Stroke[] => {
  const NX = 558, NY = 338;
  const o = (x: number, y: number): P2 => { const q = onFace(x, y); return [q[0], q[1] + y0]; };
  if (kind === "nose") return [line([...ringPts(...o(NX, NY), 34, 32, 1.1, "n"), ...ringPts(...o(NX, NY), 20, 18, 1.2, "n2"), ...ringPts(...o(NX, NY), 8, 7, 1.2, "n3")], at, 12, true, 13)];
  if (kind === "horns") return [line([o(262, 70), o(214, 10), o(210, -78), o(270, -30), o(330, 22)], at, 7, true, 13), line([o(470, 20), o(520, -40), o(586, -84), o(580, 6), o(540, 74)], at + 9, 7, true, 13)];
  if (kind === "halo") return [line(ringPts(...o(400, -70), 170, 40, 1.05, "h"), at, 12, false, 9)];
  if (kind === "tear") return [line([o(520, 318), o(498, 356), o(504, 392), o(528, 396), o(544, 366), o(520, 318)], at, 8, true, 9)];
  if (kind === "heart") return [line([o(400, 700), o(120, 470), o(-60, 200), o(20, -60), o(230, -90), o(400, 60), o(570, -90), o(800, -60), o(870, 200), o(690, 470), o(400, 700)], at, 18, true, 15)];
  return [];
};

const LINES_TOP = 390;
const SIZE = 92;
const LEAD = 172;
/** Every stroke on the page, in page pixels. Page n starts at n * H; the camera scrolls down it. */
export const penStrokes = (p: RedPenProps) => {
  const { at, ask, fix } = penPlan(p);
  const out: Stroke[] = [];
  const fit = (t: string) => Math.min(SIZE, (W - LEFT - 70) / widthOf(t, 1));
  const letter = (lines: string[], y0: number, start: number, total: number, top = LINES_TOP) => {
    const chars = lines.join("").length;
    const size = Math.min(...lines.map(fit));
    let t = start;
    lines.forEach((l, i) => { const d = Math.max(6, (total * l.length) / chars); out.push(write(l, LEFT, y0 + top + i * LEAD, size, t, d - 2)); t += d; });
    return size;
  };
  p.marks.forEach((m, i) => {
    const y0 = i * H, s = at[i];
    const size = letter(m.lines, y0, s + (i ? 6 : 2), i ? 26 : 28);
    let red = s + 36;
    if (m.word) {
      const li = m.lines.findIndex((l) => l.includes(m.word!)), l = m.lines[li], ix = l.indexOf(m.word);
      const x = LEFT + widthOf(l.slice(0, ix), size), w = widthOf(m.word, size), y = y0 + LINES_TOP + li * LEAD;
      out.push(m.how === "ring" ? line(ringPts(x + w / 2, y - size * 0.24, w / 2 + 34, size * 0.82), red, 9, true, 9) : line([[x - 16, y - size * 0.12], [x + w * 0.3, y - size * 0.34], [x + w * 0.7, y - size * 0.12], [x + w + 20, y - size * 0.36]], red, 5, true, 12));
      red += m.how === "ring" ? 11 : 7;
    }
    const big = m.red.length < 7;
    const rs = big ? 160 : Math.min(66, 800 / widthOf(m.red, 1, true));
    out.push(write(m.red, big ? 230 : LEFT + 10, y0 + LINES_TOP + (m.lines.length - 1) * LEAD + (big ? 268 : 190), rs, red, big ? 8 : 13, true, -4));
    red += big ? 10 : 15;
    out.push(...doodle(m.doodle, y0, red));
  });
  const yA = p.marks.length * H;
  letter(p.ask.lines, yA, ask + 8, 26);
  const { card, ring } = p.ask;
  const k = CARD_W / card.crop.w;
  const cy = yA + CARD_TOP;
  // the ring is drawn a touch wide of the words, turned with the card
  const c0: P2 = [CARD_X + (ring.x - card.crop.x + ring.w / 2) * k, cy + (ring.y - card.crop.y + ring.h / 2) * k];
  out.push(line(ringPts(c0[0], c0[1], (ring.w / 2) * k + 24, (ring.h / 2) * k + 14, 1.1, "c"), ask + 74, 16, true, 11));
  const yF = yA + H;
  const size = letter(p.fix.lines, yF, fix + 6, 60, 330);
  void size;
  const endY = yF + 330 + (p.fix.lines.length - 1) * LEAD;
  out.push(write(p.fix.red, 660, endY + 26, Math.min(74, 350 / widthOf(p.fix.red, 1, true)), fix + 74, 14, true, -4));
  out.push(...doodle("heart", yF + 220, fix + 92));
  return out;
};

const CARD_W = 900;
const CARD_X = 96;
const CARD_TOP = 860;

/* ---------------- the pens ---------------- */

/** A heavy fountain pen, nib at 0,0, body going up and to the right. */
const PenBody: React.FC<{ red: boolean }> = ({ red }) => {
  const a = red ? "#E0202E" : "#33365E", d = red ? "#7E0C18" : "#12132A", l = red ? "#FF7A7E" : "#7479B8";
  const id = red ? "r" : "k";
  return (
    <g>
      <defs>
        <linearGradient id={`rp-b${id}`} x1="0" x2="1"><stop offset="0" stopColor={d} /><stop offset="0.22" stopColor={a} /><stop offset="0.38" stopColor={l} /><stop offset="0.5" stopColor={a} /><stop offset="1" stopColor={d} /></linearGradient>
        <linearGradient id="rp-grip" x1="0" x2="1"><stop offset="0" stopColor="#0B0A10" /><stop offset="0.35" stopColor="#4B4757" /><stop offset="0.55" stopColor="#1B1922" /><stop offset="1" stopColor="#050507" /></linearGradient>
        <linearGradient id="rp-steel" x1="0" x2="1"><stop offset="0" stopColor="#6E6A73" /><stop offset="0.4" stopColor="#F4F0EA" /><stop offset="0.6" stopColor="#B7B1B8" /><stop offset="1" stopColor="#56525B" /></linearGradient>
      </defs>
      <path d="M0 0 Q-30 -62 -27 -128 H27 Q30 -62 0 0Z" fill="url(#rp-steel)" stroke="#3B3840" strokeWidth={3} />
      <path d="M0 -6 V-78" stroke="#3B3840" strokeWidth={4} /><circle cy={-84} r={7} fill="#3B3840" />
      <path d="M-34 -120 H34 L48 -390 H-48Z" fill="url(#rp-grip)" />
      {[...Array(9)].map((_, i) => <path key={i} d={`M${-36 - i * 1.4} ${-150 - i * 25} H${36 + i * 1.4}`} stroke="#000" strokeWidth={6} opacity={0.55} />)}
      <rect x={-52} y={-416} width={104} height={30} rx={6} fill="url(#rp-steel)" />
      <path d="M-52 -414 H52 L62 -1240 Q0 -1290 -62 -1240Z" fill={`url(#rp-b${id})`} />
    </g>
  );
};

/** Where a pen is on a frame: on its stroke, gliding to the next one, or off the page. */
const penAt = (s: Stroke[], f: number, away: P2): { at: P2; on: boolean; near: number } => {
  const cur = s.find((x) => f >= x.at && f <= x.at + x.dur);
  if (cur) return { at: cur.tip((f - cur.at) / cur.dur), on: true, near: 1 };
  const prev = [...s].reverse().find((x) => f > x.at + x.dur), next = s.find((x) => f < x.at);
  const pe = prev ? prev.at + prev.dur : -99;
  const from = prev?.tip(1), to = next?.tip(0);
  const mixP = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  if (from && to && next!.at - pe < 16) { const k = ramp(f, pe, next!.at); return { at: mixP(from, to, k), on: false, near: 1 }; }
  const IN = 8;
  if (to && next!.at - f < IN) { const k = ramp(f, next!.at - IN, next!.at, CURVE.quiet.enter); return { at: mixP([to[0] + away[0], to[1] + away[1]], to, k), on: false, near: k }; }
  if (from && f - pe < IN + 2) { const k = ramp(f, pe, pe + IN + 2, CURVE.quiet.exit); return { at: mixP(from, [from[0] + away[0], from[1] + away[1]], k), on: false, near: 1 - k }; }
  return { at: [-3000, -3000], on: false, near: 0 };
};

const PenOver: React.FC<{ s: Stroke[]; f: number; cam: number; red: boolean }> = ({ s, f, cam, red }) => {
  const away: P2 = red ? [900, 1100] : [1000, 900];
  const a = penAt(s, f, away), b = penAt(s, f - 1, away);
  if (a.at[0] < -2000) return null;
  const v = b.at[0] < -2000 ? 60 : Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]);
  const lift = a.on ? 0 : 1;
  const blur = Math.min(16, a.on ? v * 0.05 : v * 0.14);
  const rot = (red ? 146 : 132) + Math.sin(f * 0.5) * (a.on ? 2.5 : 1);
  const at = `translate(${a.at[0]} ${a.at[1] - cam}) rotate(${rot})`;
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: `blur(${22 + lift * 14}px)`, opacity: 0.34 }}>
        <g transform={`translate(${-34 - lift * 50} ${34 + lift * 60}) ${at}`}><path d="M0 0 L-34 -120 L-60 -1240 H60 L34 -120Z" fill="#3A2412" /></g>
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : undefined }}><g transform={at}><PenBody red={red} /></g></svg>
    </>
  );
};

/* ---------------- the page ---------------- */

const Sheet: React.FC<{ cam: number }> = ({ cam }) => {
  const off = -(cam % (LEAD / 2));
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <filter id="rp-paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.006" numOctaves={4} seed={9} /><feColorMatrix type="matrix" values="0 0 0 0 0.52  0 0 0 0 0.34  0 0 0 0 0.12  0 0 0 1.1 -0.52" /></filter>
      <filter id="rp-tooth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency={0.75} numOctaves={2} seed={2} /><feColorMatrix type="matrix" values="0 0 0 0 0.4  0 0 0 0 0.28  0 0 0 0 0.12  0 0 0 0.8 -0.36" /></filter>
      <rect width={W} height={H} fill={PAPER} />
      {[...Array(26)].map((_, i) => <path key={i} d={`M0 ${off + 46 + i * (LEAD / 2)} H${W}`} stroke="#7C8FB0" strokeWidth={2.5} opacity={0.34} />)}
      <path d={`M112 0 V${H} M120 0 V${H}`} stroke="#C4545C" strokeWidth={2.5} opacity={0.42} />
      <rect width={W} height={H} filter="url(#rp-paper)" />
      <rect width={W} height={H} filter="url(#rp-tooth)" />
    </svg>
  );
};

const Figure: React.FC<{ who: Person; face: FaceName; ink: string; y: number; nod: number; k: number }> = ({ who, face, ink, y, nod, k }) => (
  <div style={{ position: "absolute", left: figX, top: figTop + y, transformOrigin: "50% 90%", transform: `rotate(${nod}deg)`, clipPath: k < 1 ? `inset(-40% -20% ${(100 - k * 104).toFixed(1)}% -20%)` : undefined }}>
    <Peep face={face} hair={who.hair} body={who.body ?? "Sweater"} glasses={who.glasses} ink={ink} fill="#F1E3BF" width={FIG_W} />
  </div>
);

export const RedPen: React.FC<RedPenProps> = (p) => {
  const f = useCurrentFrame();
  const { at, ask, fix, end } = penPlan(p);
  const strokes = React.useMemo(() => penStrokes(p), [p]);
  const stops = [...at, ask, fix];
  // the page is pulled up under the pens: a fast scroll, settled before the next line is written
  const cam = stops.slice(1).reduce((y, s) => y + ramp(f, s - 7, s + 7, CURVE.quiet.standard) * H, 0);
  const speed = Math.abs(stops.slice(1).reduce((v, s) => v + (ramp(f, s - 7, s + 7, CURVE.quiet.standard) - ramp(f - 1, s - 7, s + 7, CURVE.quiet.standard)), 0));
  const seed = Math.floor(f / 4) % 6;
  const nod = Math.sin(Math.floor(f / 4) * 0.7) * 0.9;
  const doneAt = (i: number) => at[i] + 36;
  const { card } = p.ask;
  const yA = p.marks.length * H, yF = yA + H;
  const ch = (CARD_W * card.crop.h) / card.crop.w;
  const drop = ramp(f, ask + 40, ask + 50, CURVE.quiet.enter);
  return (
    <World endAt={end} ground={PAPER} ink={INK} logo="dark" logoSpot="none" font={HAND} fontWeight={400} cta={p.cta} end="wipe-up" track={p.track ?? TRACK}>
      <Sheet cam={cam} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="rp-boil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency={0.018} numOctaves={2} seed={seed + 1} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={6} xChannelSelector="R" yChannelSelector="G" /></filter>
        <filter id="rp-scroll" x="0" y="-10%" width="100%" height="120%"><feGaussianBlur stdDeviation={`0 ${(speed * 150).toFixed(1)}`} /></filter>
      </svg>
      <AbsoluteFill style={{ filter: speed > 0.004 ? "url(#rp-boil) url(#rp-scroll)" : "url(#rp-boil)", mixBlendMode: "multiply" }}>
        <div style={{ position: "absolute", left: 0, top: -cam, width: W, height: yF + H }}>
          {p.marks.map((m, i) => {
            if (Math.abs(i * H - cam) >= H) return null;
            const who = m.who === "writer" ? p.writer : p.reader;
            // they hear the red pen: the face changes when it answers
            const face = i === 0 || f >= doneAt(i) ? m.face : "Calm";
            return <Figure key={i} who={who} face={i === 0 && f < doneAt(0) ? "SmileBig" : face} ink={m.who === "writer" ? INK : REDINK} y={i * H + (m.red.length < 7 && m.who === "reader" ? 90 : 0)} nod={nod} k={i === 0 ? 1 : ramp(f, at[i] - 4, at[i] + 14)} />;
          })}
          {Math.abs(yF - cam) < H ? <Figure who={p.reader} face={f >= fix + 74 ? p.fix.face : "Serious"} ink={REDINK} y={yF + 220} nod={nod} k={1} /> : null}
          <svg width={W} height={yF + H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            {strokes.map((s, i) => { const y = s.tip(0)[1] - cam; const over = s.at >= ask + 60 && s.at < fix; return f >= s.at && y > -900 && y < H + 900 && !over ? s.el(Math.min(1, (f - s.at) / s.dur), `s${i}`) : null; })}
          </svg>
        </div>
      </AbsoluteFill>
      {/* the real card, taped on and crisp: the product never boils */}
      {f >= ask + 38 && f < fix + 8 ? (
        <div style={{ position: "absolute", left: CARD_X, top: yA + CARD_TOP - cam, width: CARD_W, height: ch, transform: `rotate(${(-1.4 + (1 - drop) * 7).toFixed(2)}deg) translateY(${(1 - drop) * 1100}px) scale(${1 + (1 - drop) * 0.12})`, transformOrigin: "50% 0" }}>
          <div style={{ position: "absolute", inset: -14, background: "#FBF4E2", boxShadow: "0 22px 40px rgba(58,36,18,0.42), 0 3px 6px rgba(58,36,18,0.3)" }} />
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#1a0f12" }}>
            <Img src={staticFile(card.src)} style={{ position: "absolute", left: (-card.crop.x * CARD_W) / card.crop.w, top: (-card.crop.y * CARD_W) / card.crop.w, width: (card.image.w * CARD_W) / card.crop.w, height: "auto", maxWidth: "none" }} />
          </div>
          {[[-54, -46, -34], [CARD_W - 116, -44, 32]].map(([x, y, r]) => <div key={x} style={{ position: "absolute", left: x, top: y, width: 176, height: 58, background: "rgba(246,232,180,0.82)", transform: `rotate(${r}deg)`, boxShadow: "0 2px 5px rgba(58,36,18,0.25)" }} />)}
        </div>
      ) : null}
      {f >= ask + 60 && f < fix + 8 ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g transform={`translate(0 ${-cam}) rotate(-1.4 ${CARD_X + CARD_W / 2} ${yA + CARD_TOP})`}>{strokes.map((s, i) => (s.at >= ask + 60 && s.at < fix && f >= s.at ? s.el(Math.min(1, (f - s.at) / s.dur), `o${i}`) : null))}</g>
          <text x={540} y={yA + CARD_TOP + ch + 130 - cam} textAnchor="middle" fontFamily={HAND} fontSize={36} fill={INK} opacity={interpolate(f, [ask + 90, ask + 100], [0, 0.85], clamp)}>{p.source}</text>
        </svg>
      ) : null}
      <PenOver s={strokes.filter((s) => !s.red)} f={f} cam={cam} red={false} />
      <PenOver s={strokes.filter((s) => s.red)} f={f} cam={cam} red />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(74,44,14,0.36) 100%)", pointerEvents: "none" }} />
      <UmdOpen bigCy={770} bigH={230} tagCy={118} tagH={70} outAt={end - 10} />
      {strokes.filter((s) => s.red).map((s, i) => <Cue key={i} at={s.at} name="marker-pen-line" volume={0.4} />)}
      {stops.slice(1).map((s) => <Cue key={s} at={s - 6} name="paper-slide" volume={0.5} />)}
      <Cue at={ask + 46} name="hit-weak" volume={0.5} />
    </World>
  );
};
