/**
 * Letter carry (2026-12-24, from Bezier's (@bezier_lab) "Bezier x Uber", 28.4 s, instagram.com/reel/DhTfPJZO6c7, via Muse;
 * Jacob: "Movements and icons is great"). Watched every 0.5 s, then every 0.03 to 0.1 s at the joins. Our own build.
 *
 * The idea: ONE CHARACTER OF THE LINE SURVIVES. Everything round it blurs away and that mark becomes the next thing. So a
 * line of type is never cleared and replaced, it hands over. MorphChain passes a box along; here the letter does it.
 *
 * Measured on the original, and kept here:
 *   window to o     a bent-edged picture window narrows to the letter's width while the words slide in from both sides
 *                   out of a blur; a hole opens in the middle, the picture drains to ink (1.2 to 1.7 s)
 *   o to full stop  the other letters go in 0.13 s, the o closes up, stretches into a dash along its path, and lands as the
 *                   full stop of the next line, whose word blurs in just ahead of it (1.75 to 2.4 s)
 *   mark to button  the mark slides to the middle and opens as a pill in 0.25 s, its label last (4.4 to 4.85 s)
 *   icon to ground  a small solid shape in the interface grows with bent edges and floods the frame in 0.5 s, the next
 *                   line already arriving inside it (12.1 to 12.7 s)
 *   x to streets    the letters either side blur outwards, the x holds alone for 0.15 s, grows, and its two strokes run off
 *                   the frame as roads; the place fills in under them (16.2 to 18.5 s)
 *   the loop        the last thing on screen turns into the first word
 * Words arrive one at a time, about 0.1 s apart, from slightly below and out of a blur, never typed.
 *
 * Ours: every surface is a real capture (campusai-demo, Dec 24, sample student). The x's strokes bend into the real curve
 * of the streets on the product's own map, and the closing map is the picture in the opening window, so it loops.
 * Proof: LetterCarry-Proof-16x9 (src/trials/muse-1224-proofs-entry.tsx). 16:9 only so far, no sound.
 *
 * For another film take the pieces: `bentRect` (window, flood), `CarryLine` (a line with one character left out for you to
 * draw, that comes in and scatters round it), `Ring` (the o), `strokeToRoad` (a letter's stroke to any path).
 */
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { B, OUT, SWING, k, mix } from "./shared";

const { fontFamily: INTER, waitUntilDone } = loadFont("normal", { weights: ["700"], subsets: ["latin"] });
const W = 1920, H = 1080;
const INK = "#17110F", PAPER = "#FAF8F6", RED = B.color.accent;
// motion: a carry starts slowly and lands softly, so the eye can pick the mark up before it goes
const CARRY = Easing.bezier(0.6, 0, 0.12, 1);
const TRACK = -0.035;

type P = [number, number];
type Rect = { x: number; y: number; w: number; h: number };

/* ------------------------------------------------------------------ shapes */
const toPath = (p: P[]) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";

/** A rounded rectangle centred on (x, y) whose top and bottom bow (`bend`, px at the corners) and whose sides lean (`lean`). */
export const bentRect = (x: number, y: number, w: number, h: number, r: number, bend = 0, lean = 0): string => {
  const hw = w / 2, hh = h / 2, q = Math.min(r, hw, hh), pts: P[] = [];
  const corner = (cx: number, cy: number, from: number) => {
    for (let i = 0; i <= 10; i++) { const a = from + (i / 10) * (Math.PI / 2); pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
  };
  const edge = (x0: number, x1: number, yy: number) => { for (let i = 1; i < 14; i++) pts.push([mix(x0, x1, i / 14), yy]); };
  corner(hw - q, hh - q, 0); edge(hw - q, -hw + q, hh); corner(-hw + q, hh - q, Math.PI / 2);
  corner(-hw + q, -hh + q, Math.PI); edge(-hw + q, hw - q, -hh); corner(hw - q, -hh + q, Math.PI * 1.5);
  return toPath(pts.map(([px, py]) => [x + px, y + py - bend * (px / hw) ** 2 - lean * (px / hw)]));
};

const resample = (line: P[], n: number): P[] => {
  const at = [0];
  for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return Array.from({ length: n }, (_, i) => {
    const d = (at[at.length - 1] * i) / (n - 1);
    let j = 1;
    while (j < at.length - 1 && at[j] < d) j++;
    const t = (d - at[j - 1]) / (at[j] - at[j - 1]);
    return [mix(line[j - 1][0], line[j][0], t), mix(line[j - 1][1], line[j][1], t)] as P;
  });
};

/**
 * One stroke of a letter turning into a road. `from` is the stroke's middle line, cut flat top and bottom the way a letter
 * is (`fromW` measured along the baseline); `to` is the road's middle line and true width. t runs 0 to 1.
 */
export const strokeToRoad = (from: [P, P], fromW: number, to: P[], toW: number, t: number, crossAt?: number): string => {
  // crossAt: which point of the road is the crossing; the letter's own middle lands exactly there
  const n = 96, a = resample(from, n), b = crossAt === undefined ? resample(to, n) : [...resample(to.slice(0, crossAt + 1), n / 2), ...resample(to.slice(crossAt), n / 2)], left: P[] = [], right: P[] = [];
  for (let i = 0; i < n; i++) {
    const p = b[Math.max(0, i - 1)], q = b[Math.min(n - 1, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    // across the road, always the same side of the stroke's direction (draw both middle lines top to bottom) so it never folds
    const nx = (q[1] - p[1]) / d, ny = -(q[0] - p[0]) / d;
    const x = mix(a[i][0], b[i][0], t), y = mix(a[i][1], b[i][1], t);
    const ox = mix(fromW / 2, (nx * toW) / 2, t), oy = mix(0, (ny * toW) / 2, t);
    left.push([x - ox, y - oy]); right.push([x + ox, y + oy]);
  }
  return toPath([...left, ...right.reverse()]);
};

/* ------------------------------------------------------------------ type */
export const useInter = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Inter for LetterCarry"));
  useEffect(() => { waitUntilDone().then(() => { setReady(true); continueRender(handle); }); }, [handle]);
  return ready;
};
let ctx: CanvasRenderingContext2D | null = null;
export const widthOf = (s: string, size: number) => {
  ctx = ctx ?? document.createElement("canvas").getContext("2d")!;
  ctx.font = `700 ${size}px ${INTER}`;
  return ctx.measureText(s).width + s.length * TRACK * size;
};

/** Where each word of a line sits, and the box left for the carried character (written as "_" in the text). */
export const layoutLine = (text: string, size: number, cx: number, gapW: number) => {
  const runs: { s: string; x: number; w: number; gap: boolean; word: number }[] = [];
  let x = 0, word = 0;
  for (const part of text.split(/(_| )/).filter(Boolean)) {
    const gap = part === "_", w = gap ? gapW : widthOf(part, size);
    if (part === " ") word++;
    else runs.push({ s: part, x, w, gap, word });
    x += w;
  }
  const shift = cx - x / 2;
  return { runs: runs.map((r) => ({ ...r, x: r.x + shift })), gap: (runs.find((r) => r.gap)?.x ?? x / 2 - gapW / 2) + shift + gapW / 2, width: x };
};

/**
 * The rest of the line. Words come in out of a blur, from the two sides (`sides`) or up from below one after another, and
 * at `out` they scatter away from the carried character and blur off. `part` holds the two sides open (px each) while the
 * carried character is wider than its letter, so a window never covers the words.
 */
export const CarryLine: React.FC<{ f: number; line: ReturnType<typeof layoutLine>; size: number; base: number; at: number; out: number; ink: string; sides?: boolean; every?: number; spread?: number; part?: number }> = ({
  f, line, size, base, at, out, ink, sides, every = 3, spread = 90, part = 0,
}) => {
  if (f < at || f > out + 12) return null;
  return (
    <>
      {line.runs.filter((r) => !r.gap).map((r, i) => {
        const inK = k(f, at + (sides ? 0 : r.word * every), at + (sides ? 14 : 9 + r.word * every));
        const off = k(f, out, out + 9, SWING), side = r.x + r.w / 2 < line.gap ? -1 : 1;
        const dx = (sides ? side * (1 - inK) * 330 : 0) + side * (off * spread + part);
        return (
          <div key={i} style={{ position: "absolute", left: r.x, top: base - size * 0.968, fontFamily: INTER, fontWeight: 700, fontSize: size, lineHeight: 1.21, letterSpacing: `${TRACK}em`, whiteSpace: "pre", color: ink,
            opacity: Math.min(1, inK * 1.3) * (1 - off), filter: `blur(${((1 - inK) * 16 + off * 14).toFixed(2)}px)`, transform: `translate(${dx.toFixed(2)}px, ${(sides ? 0 : (1 - inK) * size * 0.32).toFixed(2)}px)` }}>
            {r.s}
          </div>
        );
      })}
    </>
  );
};

/** The o: `hole` 1 is the letter, 0 is a solid blob. Stretch and turn it to make it fly. */
export const Ring: React.FC<{ x: number; y: number; w: number; h: number; hole: number; ink: string; turn?: number }> = ({ x, y, w, h, hole, ink, turn = 0 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path fillRule="evenodd" fill={ink} d={`M${-w / 2} 0a${w / 2} ${h / 2} 0 1 0 ${w} 0a${w / 2} ${h / 2} 0 1 0 ${-w} 0Z` +
        (hole > 0.01 ? `M${-w * 0.245 * hole} 0a${w * 0.245 * hole} ${h * 0.25 * hole} 0 1 0 ${w * 0.49 * hole} 0a${w * 0.245 * hole} ${h * 0.25 * hole} 0 1 0 ${-w * 0.49 * hole} 0Z` : "")} />
    </g>
  </svg>
);

/* ------------------------------------------------------------------ the film */
export type LetterCarryProps = {
  /** Lines, the carried character written "_". */
  words: { open: string; ask: string; found: string; where: string };
  /** The real map: image px, the crossing, the two streets' middle lines and widths, their colour, and the closing frame. */
  map: { src: string; w: number; h: number; cross: P; rise: { line: P[]; w: number }; fall: { line: P[]; w: number }; road: string; end: { scale: number; top: number } };
  /** The message box being typed into: stills in order, the box and its send button in image px. */
  ask: { frames: string[]; w: number; h: number; box: Rect; r: number; send: { x: number; y: number; r: number } };
  /** The card the answer brings up, its rectangle and its button in image px. */
  card: { src: string; w: number; h: number; box: Rect; r: number; press: Rect };
};

export const LC = { window: 4, sides: 15, close: 23, ink: 30, out1: 84, land: 106, out2: 140, open: 146, type: 160, send: 218, found: 226, card: 236, press: 306, where: 314, out3: 368, grow: 380, map: 398, settle: 446, end: 510 } as const;

const Pointer: React.FC<{ x: number; y: number; press: number; o: number }> = ({ x, y, press, o }) => (
  <svg width={64} height={64} viewBox="0 0 32 32" style={{ position: "absolute", left: x - 10, top: y - 8, opacity: o, transform: `scale(${1 - press * 0.16})`, transformOrigin: "10px 8px", filter: "drop-shadow(0 5px 9px rgba(0,0,0,.28))" }}>
    <path d="M5 3.5 26 14.2 16.6 16.9 12.2 26Z" fill={INK} stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

export const LetterCarry: React.FC<LetterCarryProps> = ({ words, map, ask, card }) => {
  const f = useCurrentFrame();
  const ready = useInter();
  const S1 = 212, S2 = 300, S3 = 180, S4 = 250;
  const L = useMemo(() => ready ? {
    open: layoutLine(words.open, S1, W / 2, widthOf("o", S1)),
    ask: layoutLine(words.ask, S2, W / 2, S2 * 0.27),
    found: layoutLine(words.found + "_", S3, 556, 0.01),
    where: layoutLine(words.where, S4, W / 2, widthOf("x", S4)),
  } : null, [ready, words]);
  if (!L) return null;

  const end = map.end.scale;
  const MapAt: React.FC<{ x: number; y: number; s: number; o?: number; blur?: number }> = ({ x, y, s, o = 1, blur = 0 }) => (
    <Img src={staticFile(map.src)} style={{ position: "absolute", left: 0, top: 0, width: map.w, height: map.h, maxWidth: "none", transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${s})`, opacity: o, filter: blur > 0.05 ? `blur(${blur / s}px)` : undefined }} />
  );

  /* 1. the window becomes the o */
  const base1 = 612, oW = S1 * 0.592, oH = S1 * 0.575, oy = base1 - S1 * 0.273;
  const s1 = k(f, LC.window, LC.window + 13, CARRY), s2 = k(f, LC.close, LC.close + 11, CARRY);
  const win = { x: mix(W / 2, L.open.gap, s1), y: mix(mix(H / 2, oy, s1), oy, s2), w: mix(mix(W + 8, 760, s1), oW, s2), h: mix(mix(H + 8, 430, s1), oH, s2), r: mix(mix(0, 120, s1), oH / 2, s2), bend: 54 * s1 * (1 - k(f, LC.window + 9, LC.close + 6, SWING)) };
  const hole = k(f, LC.close + 5, LC.close + 14, OUT), drain = k(f, LC.ink, LC.ink + 8, SWING);
  // the picture in the window: whole at first, then the crossing held in the middle of the letter
  const fit = mix(end, 0.4, s1) * mix(1, 0.62, s2);
  const inside = (v: number, half: number, size: number) => (half * 2 >= size ? size / 2 : Math.min(size - half, Math.max(half, v)));
  const focus = { x: inside(mix(W / 2 / end, map.cross[0] - 260, s1), win.w / 2 / fit, map.w), y: inside(mix(map.end.top + H / 2 / end, map.cross[1] - 60, s1), (win.h / 2 + win.bend) / fit, map.h) };

  /* 2. the o flies and lands as the full stop */
  const base2 = 640, dotR = S2 * 0.088, dot = { x: L.ask.gap + S2 * 0.005, y: base2 - dotR };
  const fly = k(f, LC.out1 + 5, LC.land, Easing.bezier(0.5, 0, 0.3, 1)), shut = k(f, LC.out1, LC.out1 + 6, SWING);
  const path = (t: number): P => [mix(L.open.gap, dot.x, 1 - (1 - t) ** 2.1), mix(oy, dot.y, t ** 2.4) - Math.sin(t * Math.PI) * 250];
  const vNow = path(fly), vNext = path(Math.min(1, fly + 0.02)), vPrev = path(Math.max(0, fly - 0.02));
  const speed = Math.sin(Math.min(1, fly * 1.02) * Math.PI);
  const landK = f < LC.land ? 0 : Math.exp(-(f - LC.land) / 3.2) * Math.cos((f - LC.land) * 0.85);

  /* 3. the full stop opens as the message box */
  const askS = 1780 / ask.box.w, box = { w: ask.box.w * askS, h: ask.box.h * askS };
  const slide = k(f, LC.out2 + 1, LC.open + 3, CARRY), openK = k(f, LC.open, LC.open + 11, CARRY), face = k(f, LC.open + 6, LC.open + 12);
  const typed = Math.round(k(f, LC.type, LC.type + 42, (t) => t) * (ask.frames.length - 1));
  const send = { x: W / 2 - box.w / 2 + (ask.send.x - ask.box.x) * askS, y: H / 2 - box.h / 2 + (ask.send.y - ask.box.y) * askS };

  /* 4. the send button floods the frame */
  const flood = k(f, LC.send, LC.send + 13, Easing.bezier(0.55, 0, 0.25, 1));
  const cardW = 760, cs = cardW / card.box.w, cardH = card.box.h * cs;
  const up = k(f, LC.card, LC.card + 20), drift = k(f, LC.card, LC.press + 10, (t) => t);
  const cardAt = { x: 1096, y: mix(H + 60, H - cardH - 56, up) - drift * 14 };
  const press = { x: cardAt.x + (card.press.x - card.box.x + card.press.w / 2) * cs, y: cardAt.y + (card.press.y - card.box.y + card.press.h / 2) * cs, w: card.press.w * cs, h: card.press.h * cs };
  const wash = k(f, LC.press, LC.press + 13, Easing.bezier(0.55, 0, 0.25, 1));

  /* 5. the x becomes the crossing */
  const base4 = 632, xc: P = [L.where.gap, base4 - S4 * 0.273];
  const mid = k(f, LC.out3 + 2, LC.grow + 4, CARRY), run = k(f, LC.grow + 5, LC.map + 13, Easing.bezier(0.55, 0, 0.2, 1));
  const pull = k(f, LC.map - 6, LC.settle, Easing.bezier(0.45, 0, 0.1, 1));
  const cam = { s: mix(2.1, end, pull), x: mix(W / 2, map.cross[0] * end, pull), y: mix(H / 2, (map.cross[1] - map.end.top) * end, pull) };
  const onScreen = (p: P): P => [cam.x + (p[0] - map.cross[0]) * cam.s, cam.y + (p[1] - map.cross[1]) * cam.s];
  const at: P = [mix(xc[0], W / 2, mid), mix(xc[1], H / 2, mid)];
  const lift = 1 + k(f, LC.grow - 4, LC.map - 2, SWING) * 2.6, hx = S4 * 0.196 * lift, hy = S4 * 0.273 * lift, sw = S4 * 0.186 * lift;
  const tint = k(f, LC.map - 2, LC.map + 16, SWING), place = k(f, LC.map, LC.map + 22, SWING);
  const streetsOff = k(f, LC.map + 14, LC.map + 30, SWING);

  const cursorSend = k(f, LC.type + 34, LC.send - 4, CARRY), cursorPress = k(f, LC.card + 34, LC.press - 6, CARRY);
  const tap = (n: number) => k(f, n - 4, n - 1) * (1 - k(f, n, n + 5));

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      {/* 1 */}
      {f < LC.out1 + 14 && <CarryLine f={f} line={L.open} size={S1} base={base1} at={LC.sides} out={LC.out1} ink={INK} sides part={Math.max(0, (win.w - oW) / 2)} />}
      {f < LC.ink + 9 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <clipPath id="lc-window"><path clipRule="evenodd" d={bentRect(win.x, win.y, win.w, win.h, win.r, win.bend) +
              (hole > 0.02 ? `M${win.x - oW * 0.245 * hole} ${win.y}a${oW * 0.245 * hole} ${oH * 0.25 * hole} 0 1 0 ${oW * 0.49 * hole} 0a${oW * 0.245 * hole} ${oH * 0.25 * hole} 0 1 0 ${-oW * 0.49 * hole} 0Z` : "")} /></clipPath>
          </defs>
          <foreignObject x={0} y={0} width={W} height={H} clipPath="url(#lc-window)">
            <div style={{ position: "absolute", inset: 0, background: INK }}>
              <MapAt x={win.x - focus.x * fit} y={win.y - focus.y * fit} s={fit} o={1 - drain} />
            </div>
          </foreignObject>
        </svg>
      )}
      {f >= LC.ink + 8 && f < LC.out1 + 5 && <Ring x={L.open.gap} y={oy} w={oW} h={oH} hole={1 - shut} ink={INK} />}

      {/* 2 */}
      <CarryLine f={f} line={L.ask} size={S2} base={base2} at={LC.land - 12} out={LC.out2} ink={INK} every={3} />
      {f >= LC.out1 + 5 && f < LC.open && (() => {
        const small = k(fly, 0, 0.45, SWING), w = mix(oW, dotR * 2, small) * (1 + speed * 1.5), h = mix(oH, dotR * 2, small) * (1 - speed * 0.42);
        const turn = speed > 0.02 && fly < 0.999 ? (Math.atan2(vNext[1] - vPrev[1], vNext[0] - vPrev[0]) * 180) / Math.PI : 0;
        const x = mix(vNow[0], W / 2, slide), y = mix(vNow[1], H / 2, slide), go = Math.sin(slide * Math.PI);
        return <Ring x={x} y={y} w={w * (1 + landK * 0.28) * (1 + go * 0.7)} h={h * (1 - landK * 0.28) * (1 - go * 0.2)} hole={0} ink={INK} turn={slide > 0 ? 0 : turn} />;
      })()}

      {/* 3 */}
      {f >= LC.open && f < LC.send + 14 && (() => {
        const w = mix(dotR * 2, box.w, openK), h = mix(dotR * 2, box.h, openK), x = mix(mix(dot.x, W / 2, slide), W / 2, openK), y = mix(mix(dot.y, H / 2, slide), H / 2, openK);
        return (
          <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: mix(h / 2, ask.r * askS, face), overflow: "hidden", background: INK, boxShadow: `0 30px 80px rgba(60,20,20,${0.16 * face}), 0 0 0 2px rgba(217,32,46,${0.2 * face})` }}>
            <div style={{ position: "absolute", left: w / 2 - box.w / 2, top: h / 2 - box.h / 2, width: box.w, height: box.h, overflow: "hidden", opacity: face }}>
              <Img src={staticFile(ask.frames[typed])} style={{ position: "absolute", left: -ask.box.x * askS, top: -ask.box.y * askS, width: ask.w * askS, height: ask.h * askS, maxWidth: "none" }} />
            </div>
          </div>
        );
      })()}

      {/* 4 */}
      {f >= LC.send && f < LC.press + 14 && (
        <>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <path fill={RED} d={bentRect(mix(send.x, W / 2, flood), mix(send.y, H / 2, flood), mix(ask.send.r * 2 * askS, W * 1.12, flood), mix(ask.send.r * 2 * askS, H * 1.3, flood), mix(ask.send.r * askS, 60, flood), Math.sin(flood * Math.PI) * 120, Math.sin(flood * Math.PI) * -90)} />
          </svg>
          <CarryLine f={f} line={L.found} size={S3} base={606} at={LC.found} out={LC.press + 40} ink="#fff" every={4} />
          {f >= LC.card && (
            <div style={{ position: "absolute", left: cardAt.x, top: cardAt.y, width: cardW, height: cardH, borderRadius: card.r * cs, overflow: "hidden", boxShadow: "0 50px 110px rgba(60,0,8,.45)", transform: `perspective(1800px) rotateY(${mix(-26, -7, up) + drift * 3}deg) rotateZ(${mix(6, 1.5, up)}deg)` }}>
              <Img src={staticFile(card.src)} style={{ position: "absolute", left: -card.box.x * cs, top: -card.box.y * cs, width: card.w * cs, height: card.h * cs, maxWidth: "none" }} />
            </div>
          )}
        </>
      )}
      {f >= LC.press && f < LC.map + 40 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path fill={PAPER} d={bentRect(mix(press.x, W / 2, wash), mix(press.y, H / 2, wash), mix(press.w, W * 1.12, wash), mix(press.h, H * 1.3, wash), mix(press.h / 2, 60, wash), Math.sin(wash * Math.PI) * -120, Math.sin(wash * Math.PI) * 90)} />
        </svg>
      )}

      {/* 5 */}
      {f >= LC.map && <MapAt x={cam.x - map.cross[0] * cam.s} y={cam.y - map.cross[1] * cam.s} s={cam.s} o={place} blur={(1 - place) * 14} />}
      <CarryLine f={f} line={L.where} size={S4} base={base4} at={LC.where} out={LC.out3} ink={INK} every={4} spread={210} />
      {f >= LC.where && streetsOff < 1 && (() => {
        const w0 = L.where.runs.find((r) => r.gap)!, inK = k(f, LC.where + w0.word * 4, LC.where + 9 + w0.word * 4);
        const color = `rgb(${[0, 1, 2].map((i) => Math.round(mix([23, 17, 15][i], parseInt(map.road.slice(1 + i * 2, 3 + i * 2), 16), tint))).join(",")})`;
        const c = at, y = (1 - inK) * S4 * 0.32;
        return (
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: Math.min(1, inK * 1.3) * (1 - streetsOff), filter: inK < 1 ? `blur(${(1 - inK) * 16}px)` : undefined, transform: `translateY(${y}px)` }}>
            <path fill={color} d={strokeToRoad([[c[0] - hx, c[1] - hy], [c[0] + hx, c[1] + hy]], sw, map.fall.line.map(onScreen), map.fall.w * cam.s, run)} />
            <path fill={color} d={strokeToRoad([[c[0] + hx, c[1] - hy], [c[0] - hx, c[1] + hy]], sw, map.rise.line.map(onScreen), map.rise.w * cam.s, run)} />
          </svg>
        );
      })()}

      {f >= LC.type + 34 && f < LC.send + 4 && <Pointer x={mix(W * 0.72, send.x, cursorSend)} y={mix(H * 0.86, send.y, cursorSend)} press={tap(LC.send)} o={Math.min(1, cursorSend * 4) * (1 - k(f, LC.send, LC.send + 4))} />}
      {f >= LC.card + 34 && f < LC.press + 4 && <Pointer x={mix(W * 0.56, press.x, cursorPress)} y={mix(H * 0.94, press.y, cursorPress)} press={tap(LC.press)} o={Math.min(1, cursorPress * 4) * (1 - k(f, LC.press, LC.press + 4))} />}
    </AbsoluteFill>
  );
};
