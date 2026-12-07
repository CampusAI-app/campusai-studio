/**
 * Type wall (2026-12-07, from the opening of @johnbucog_'s TikTok, tiktok.com/@johnbucog_/video/7712539563553541397,
 * 0 to 2.3 s; Jacob: "I love this caption and animation and movement style"). Measured frame by frame by Lucius; our own
 * build. The note it answers: `skill/lanes/talking-heads.md`, "The type is the edit".
 *
 * What the original does: a top-down shot of him on a pale floor, the camera pulling up so he halves in size by 1.0 s while
 * the frame slowly turns a few degrees. The line ("I have over 10 terabytes of footage") lands one phrase every 0.2 to
 * 0.3 s along a 45 degree diagonal rising left to right, in a heavy condensed face, all red, each new line stacked under
 * the last along the diagonal, the key words far bigger. A line enters in about 2 frames, sliding along its own axis
 * with a hard blur along that axis, then holds dead still. Earlier lines come back as bigger, cropped, fainter tiles
 * behind, so by 1.5 s the floor is a wall of type with him still visible in the middle.
 *
 * Ours: the type is laid on the footage (one "world" with the clip), so the camera move (`camera`) shrinks and turns
 * the type with the floor, as in the original. The stack is set in the rotated frame around the person: lines before
 * `split` sit above and to the left of them, the rest below and to the right, with a gap the size of the keep-clear
 * ellipse (`keepClear`, frame px) between, and the type is also faded out inside that ellipse, so the person always
 * reads. The camera turns and scales about the keep-clear centre, so the person stays put. Each line slides in along
 * its axis over `enter` frames (default 2) with a blur along the line (an SVG blur, x only), alternating from the
 * upper right and the lower left unless `from` says otherwise. Each line's tile (the phrase repeated, `tileScale`
 * times bigger, at `tileOpacity`) slides in behind when the next line lands, in rows outside the stack, alternating
 * above and below.
 *
 * Props: `lines` ({ text, at in seconds, key?, size?, shift? (em along the line), from? }), `bg` ({ clip | still under
 * public/, from? seconds, rate? }), `keepClear` ({ x, y, rx, ry } frame px), `color` (default CampusAI red from
 * kit/brand), `joinColor` (non-key lines; default the same red, because the original sets every line red on the pale
 * floor; pass white for a dark ground), `size` (base px, world), `keyScale`, `angle` (deg, default -45), `split`,
 * `camera` ({ from, to, pull seconds, spin deg/s }), `enter`, `tiles` (false to turn the wall off), `tileScale`,
 * `tileOpacity`, `tileColor`. `keepClear: false` for a plain ground with no person. Words are uppercased (heavy condensed caps set tight, never wide-tracked). Anton, already in the kit.
 *
 *   <TypeWall bg={{ clip: "broll/week-1092.mp4", rate: 0.5 }} keepClear={{ x: 545, y: 1080, rx: 170, ry: 300 }}
 *     lines={[{ text: "I have", at: 0.15 }, { text: "over", at: 0.4, key: true }, { text: "40 tabs", at: 0.65, key: true }]} />
 *
 * Proof: src/trials/proof-kinetic-1207.tsx (TypeWall-Proof-9x16, own entry file).
 */
import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { brand } from "../brand";

const { fontFamily: ANTON } = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
const RED = brand("campusai").color.accent;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// motion: the camera pull lands fast and settles (the original halves the person by 1.0 s, then barely moves)
const PULL = Easing.bezier(0.25, 0.9, 0.3, 1);

export type TypeWallLine = {
  text: string;
  /** Seconds from the start of the part. */
  at: number;
  /** A key word: set `keyScale` times bigger. */
  key?: boolean;
  /** Size multiplier on top of key / base. */
  size?: number;
  /** Nudge along the line, in em. */
  shift?: number;
  /** Which end it slides in from. Default alternates, starting upper right. */
  from?: "upper-right" | "lower-left";
};

export type TypeWallProps = {
  lines: TypeWallLine[];
  bg?: { clip?: string; still?: string; from?: number; rate?: number };
  /** The person to keep clear (frame px), or false for no person: no hole, the camera works about the frame centre. */
  keepClear?: { x: number; y: number; rx: number; ry: number } | false;
  color?: string;
  joinColor?: string;
  size?: number;
  keyScale?: number;
  angle?: number;
  split?: number;
  /** How far each line's centre slides back along the line as the stack grows (0 to 1). 0 stacks straight down the
   *  diagonal; 1 keeps every centre on the vertical through the person, so a tall frame holds the whole stack. */
  lean?: number;
  camera?: { from?: number; to?: number; pull?: number; spin?: number };
  enter?: number;
  tiles?: boolean;
  tileScale?: number;
  tileOpacity?: number;
  /** The wall tiles' own colour (default `color`). A darker, deeper red keeps them from going pink on a pale ground. */
  tileColor?: string;
  /** A soft blur on the wall tiles, px, so the crisp lines stay on top. */
  tileSoft?: number;
  /** Ground under a still or clip that does not cover the frame. */
  ground?: string;
};

// tight, never wide-tracked
const TRACK = -0.005;
let mctx: CanvasRenderingContext2D | null = null;
const ctx = () => (mctx ??= document.createElement("canvas").getContext("2d"));
/** Anton's cap height, and where the caps' top sits in a 1 em line box (both em). Falls back to measured values. */
const capMetrics = () => {
  const c = ctx();
  if (!c) return { cap: 0.735, top: 0.2 };
  c.font = `400 100px ${ANTON}`;
  const m = c.measureText("H");
  const cap = m.actualBoundingBoxAscent / 100;
  const fA = m.fontBoundingBoxAscent / 100;
  const fD = m.fontBoundingBoxDescent / 100;
  if (!(cap > 0) || !(fA > 0)) return { cap: 0.735, top: 0.2 };
  return { cap, top: (1 - (fA + fD)) / 2 + fA - cap };
};
const measureCaps = (text: string, p: number) => {
  const c = ctx();
  if (!c) return text.length * p * 0.5;
  c.font = `400 ${p}px ${ANTON}`;
  return c.measureText(text.toUpperCase()).width + TRACK * p * text.length;
};

export const TypeWall: React.FC<TypeWallProps> = ({
  lines, bg, keepClear, color = RED, joinColor, size = 80, keyScale = 2.2, angle = -45, split, lean = 0.35,
  camera = {}, enter = 2, tiles = true, tileScale = 2.4, tileOpacity = 0.6, tileColor, tileSoft = 1.5, ground = "#ECEAE6",
}) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps;
  const join = joinColor ?? color;
  const kc = keepClear === false ? { x: W / 2, y: H / 2, rx: 0, ry: 0 } : keepClear ?? { x: W / 2, y: H / 2, rx: W * 0.16, ry: H * 0.14 };
  const tileInk = tileColor ?? color;
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");

  // the camera: pulls up (scale camFrom -> camTo by `pull` s) and turns `spin` deg/s, about the person
  const { from: camFrom = 2.5, to: camTo = 1.16, pull = 1.0, spin = 1.3 } = camera;
  const cam = interpolate(t, [0, pull], [camFrom, camTo], { ...clamp, easing: PULL }) - Math.max(0, t - pull) * 0.006;
  const turn = spin * t;

  // Anton read off a canvas, so the caps (not the em box) stack: the cap height and where the caps' top sits in a 1 em
  // line box, both in em, and a line's width
  const caps = capMetrics();
  const widthOf = (text: string, p: number) => measureCaps(text, p);
  const gapPx = size * 0.16;

  // the stack in the rotated frame: y runs down-right on screen for angle -45. A gap the keep-clear's extent along y.
  const a = (angle * Math.PI) / 180;
  const uy = { x: -Math.sin(a), y: Math.cos(a) }; // the rotated frame's y axis, on screen
  const half = Math.sqrt((kc.rx * uy.x) ** 2 + (kc.ry * uy.y) ** 2);
  const px = (l: TypeWallLine) => size * (l.key ? keyScale : 1) * (l.size ?? 1);
  const ys: number[] = []; // top of each line's caps
  {
    // above the gap: stack upward from -half, the line just before `split` nearest the person
    const cut = split ?? Math.ceil(lines.length / 2);
    let y = -half;
    for (let i = Math.min(cut, lines.length) - 1; i >= 0; i--) {
      y -= px(lines[i]) * caps.cap;
      ys[i] = y;
      y -= gapPx;
    }
    y = half;
    for (let i = cut; i < lines.length; i++) {
      ys[i] = y;
      y += px(lines[i]) * caps.cap + gapPx;
    }
  }
  const top = lines.length ? Math.min(...ys) : 0;
  const bottom = lines.length ? Math.max(...lines.map((l, i) => ys[i] + px(l) * caps.cap)) : 0;
  // each centre slides back along the line by lean x its distance down the stack, so the stack runs down the frame
  const along = (y: number, h: number) => -lean * (y + h / 2);

  // the wall: rows of the phrases repeated, outward from the stack (one above, one below, ...) until the frame is
  // covered, landing evenly from the second line to just after the last; and each line repeated either side of itself
  type Row = { text: string; y: number; p: number; at: number; dir: number; x: number };
  const rows: Row[] = [];
  if (tiles && lines.length) {
    const reach = Math.hypot(W, H) / Math.min(camTo, camFrom) / 2 + Math.hypot(kc.x - W / 2, kc.y - H / 2) + 200;
    const plan: { text: string; y: number; p: number; k: number }[] = [];
    let up = top - gapPx;
    let down = bottom + gapPx;
    // the band the person stands in is walled too (the keep-clear mask opens it round them)
    let mid = -half + gapPx;
    let k = 0;
    for (; k < 20; k++) {
      const l = lines[(k + 2) % lines.length];
      const p = px(l) * tileScale * (l.key ? 0.62 : 1);
      if (mid + p * caps.cap > half - gapPx) break;
      plan.push({ text: l.text, y: mid, p, k });
      mid += p * caps.cap + gapPx * tileScale * 0.5;
    }
    for (; (up > -reach || down < reach) && k < 80; k++) {
      const l = lines[k % lines.length];
      const p = px(l) * tileScale * (l.key ? 0.62 : 1);
      const goUp = (k % 2 === 0 && up > -reach) || down >= reach;
      if (goUp) {
        up -= p * caps.cap;
        plan.push({ text: l.text, y: up, p, k });
        up -= gapPx * tileScale * 0.5;
      } else {
        plan.push({ text: l.text, y: down, p, k });
        down += p * caps.cap + gapPx * tileScale * 0.5;
      }
    }
    const t0 = lines.length > 1 ? lines[1].at : lines[0].at + 0.2;
    const t1 = lines[lines.length - 1].at + 0.2;
    // nearest the stack first, so the wall builds outward
    plan.sort((p1, p2) => Math.abs(p1.y) - Math.abs(p2.y));
    plan.forEach((r, j) => {
      const w = widthOf(`${r.text}  `, r.p);
      const stagger = (((r.k * 0.618) % 1) - 0.5) * w;
      rows.push({ text: r.text, y: r.y, p: r.p, at: t0 + ((t1 - t0) * j) / Math.max(1, plan.length - 1), dir: r.k % 2 ? -1 : 1, x: along(r.y, r.p * caps.cap) + stagger });
    });
  }

  // one slide along the line: `enter` frames from far to home, blur along x only, then dead still
  const slide = (at: number, dir: number, travel: number) => {
    const s = (f - at * fps) / enter;
    if (s < 0) return null;
    const r = Math.min(1, s);
    const off = dir * travel * (1 - r) ** 2;
    const blur = r >= 1 ? 0 : travel * 0.16 * (1 - r) + 6;
    return { off, blur, opacity: interpolate(s, [0, 0.5], [0.55, 1], clamp) };
  };

  const filters: React.ReactNode[] = [];
  const blurUrl = (key: string, b: number) => {
    if (b <= 0.5) return "";
    filters.push(
      <filter key={key} id={`${id}${key}`} x="-60%" y="-20%" width="220%" height="140%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={`${b.toFixed(1)} 0`} />
      </filter>,
    );
    return `url(#${id}${key})`;
  };

  // a line of caps whose cap top sits at y and whose centre sits at x, in the rotated frame
  const capsLine = (key: string, text: string, p: number, ink: string, y: number, x: number, opacity: number, filter: string) => (
    <div key={key} style={{ position: "absolute", left: 0, top: y - p * caps.top, height: p, lineHeight: `${p}px`, whiteSpace: "pre", fontFamily: ANTON, fontWeight: 400,
      fontSize: p, letterSpacing: `${TRACK * p}px`, textTransform: "uppercase", color: ink, transform: `translateX(calc(-50% + ${x.toFixed(1)}px))`, opacity,
      filter: filter || undefined }}>
      {text}
    </div>
  );

  const soft = tileSoft > 0 ? `blur(${tileSoft}px)` : "";
  const tileNodes = rows.map((r, j) => {
    const m = slide(r.at, r.dir, r.p * 3);
    if (!m) return null;
    const text = Array(6).fill(r.text).join("  ");
    return capsLine(`t${j}`, text, r.p, tileInk, r.y, r.x + m.off, tileOpacity * m.opacity, `${blurUrl(`t${j}`, m.blur)} ${soft}`.trim());
  });

  const lineNodes: React.ReactNode[] = [];
  const echoNodes: React.ReactNode[] = [];
  lines.forEach((l, i) => {
    const p = px(l);
    const dir = l.from ? (l.from === "upper-right" ? 1 : -1) : i % 2 === 0 ? 1 : -1;
    const x = along(ys[i], p * caps.cap) + (l.shift ?? 0) * p;
    const ink = l.key ? color : join;
    const m = slide(l.at, dir, p * 3.2);
    if (m) lineNodes.push(capsLine(`l${i}`, l.text, p, ink, ys[i], x + m.off, m.opacity, blurUrl(`l${i}`, m.blur)));
    // its echoes either side, fainter, landing with the next line (the original's "I HAVE I HAVE")
    if (!tiles) return;
    const e = slide(i + 1 < lines.length ? lines[i + 1].at : l.at + 0.2, -dir, p * 3);
    if (!e) return;
    const step = widthOf(l.text, p) + p * 0.3;
    const reps = Math.ceil(Math.hypot(W, H) / Math.min(camTo, camFrom) / step);
    const row = Array(reps).fill(l.text).join("   ");
    const rowW = widthOf(row, p);
    // one run of repeats each side of the line, ending a step from it
    [-1, 1].forEach((side) =>
      echoNodes.push(capsLine(`e${i}${side}`, row, p, l.key ? tileInk : tileColor ?? ink, ys[i], x + side * (rowW / 2 + step - widthOf(l.text, p) / 2 + p * 0.05) + e.off, tileOpacity * e.opacity, `${blurUrl(`e${i}${side}`, e.blur)} ${soft}`.trim())),
    );
  });

  // the type layer is far bigger than the frame so the mask never clips the wall at the frame edge
  const PAD = 2400;
  const mask = keepClear === false ? undefined : `radial-gradient(ellipse ${kc.rx}px ${kc.ry}px at ${kc.x + PAD}px ${kc.y + PAD}px, transparent 0%, transparent 72%, black 112%)`;

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: ground }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>{filters}</defs>
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: `${kc.x}px ${kc.y}px`, transform: `rotate(${turn.toFixed(3)}deg) scale(${cam.toFixed(4)})` }}>
        {bg?.clip ? (
          <OffthreadVideo src={staticFile(bg.clip)} startFrom={Math.round((bg.from ?? 0) * fps)} playbackRate={bg.rate ?? 1} muted
            style={{ position: "absolute", inset: 0, width: W, height: H, objectFit: "cover" }} />
        ) : bg?.still ? (
          <Img src={staticFile(bg.still)} style={{ position: "absolute", inset: 0, width: W, height: H, objectFit: "cover" }} />
        ) : null}
        <div style={{ position: "absolute", left: -PAD, top: -PAD, width: W + 2 * PAD, height: H + 2 * PAD, WebkitMaskImage: mask, maskImage: mask }}>
          <div style={{ position: "absolute", left: kc.x + PAD, top: kc.y + PAD, width: 0, height: 0, transform: `rotate(${angle}deg)` }}>
            {tileNodes}
            {echoNodes}
            {lineNodes}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
