/**
 * One object (2026-12-22, from Zak's (@zak_editing) 44 s Amazon spec film, Instagram DhQ8sP6vXfZ, read every 0.5 s and
 * every 0.1 s at the joins; Jacob: "I want a vid like this for campusai (but just what's on computer) that shows web and
 * mobile"). Our own build.
 *
 * The idea: ONE object goes all the way through, and it is never cut away from. It lifts out of the phone, turns so you
 * can see both sides, takes one tap, and is waiting on the next screen. Two words a beat, a plain light ground, one accent.
 *
 * Measured on the original, and kept here:
 *   drop to wordmark  a dot falls (0.36 s), squashes, splits into one dot a letter, letters swell out of the dots 0.04 s
 *                     apart, a small accent dot runs along under them and becomes the accent mark (0.96 to 1.4 s)
 *   mark to phone     the letters run together into a blob and square up as the phone (2.7 to 3.0 s), which turns once
 *                     through its back on its way to the left (3.2 to 4.3 s) and wakes from a white dot
 *   lift              the object leaves the phone's screen and grows beside it in 0.4 s; the phone keeps its own copy
 *   turn              one full turn, both sides, no stop in the middle
 *   next screen       ours, not in the original: the phone turns edge-on and comes round as a laptop, and the object flies
 *                     into its real place on the web page
 *   recap             the screen and the object shrink into tiles, the rest slide in 0.03 s apart, an accent bar grows (1 s)
 *   tiles to mark     tiles go dark left to right (0.25 s), hold 0.15 s, loosen and tip, then each becomes a letter and the
 *                     bar becomes the accent mark (0.5 s)
 *
 * Every screen is a real capture and the object is cut from one: nothing here is drawn. Shapes morph by point, so letters
 * stay crisp. Worked example: OneObject-Proof-16x9 (src/trials/muse-1222b-proofs-entry.tsx). 16:9 only so far.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { getLength, getPointAtLength } from "@remotion/paths";
import { loadFont } from "@remotion/google-fonts/Inter";
import { B, OUT, SWING, clampX, k, mix } from "./shared";
import { CAPTURE, PHONE_EASE, Phone3D, PhonePose, PressRing, ScreenPx, phoneMetrics, poseAt, poseBlur } from "./PhoneMove";

const { fontFamily: INTER } = loadFont("normal", { weights: ["500", "700"], subsets: ["latin"] });
export const GROUND = "#ECEAEB", INK = "#1A1517", SLAB = "#151114";
const RED = B.color.accent;
const W = 1920, H = 1080;

export type OneObjectProps = {
  /** The object: its two faces, the front after the tap, a solid cut-out for its edge, and where it sits on the phone. */
  object: { front: string; done: string; back: string; edge: string; w: number; h: number; onPhone: { x: number; y: number; w: number }; tap: { x: number; y: number } };
  /** The phone's recording as stills, and which still shows at which film frame. */
  phone: { dir: string; last: number; keys: [number, number][]; tap: { x: number; y: number } };
  /** The web page before and after, in CSS px, and where the object lands on it. */
  web: { before: string; after: string; w: number; h: number; slot: { x: number; y: number; w: number; h: number } };
  /** Seven tiles for the recap, after the object: left column is the object, then the web page, two on the right, four below. */
  tiles: { src: string; fill?: string }[];
  tileCal: { x: number; y: number; w: number; h: number };
  bar: { text: string; faces: string[] };
  words: { ask: string; lift: string; turn: string; tap: string; there: string; end: string };
};

export const OBJ = { split: 16, letters: 26, blob: 64, spin: [80, 122], wake: 116, ask: 128, tap: 146, lift: 222, turn: 268, back: 326, press: 362, away: 382, there: 398, land: 434, pull: 450, recap: 510, dark: 598, tiles: 611, mark: 630, end: 690 } as const;
const T = OBJ;

/* ------------------------------------------------------------------ shapes that become other shapes */
export type P = [number, number];
const N = 120;
const area = (p: P[]) => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0);
const samplePath = (d: string): P[] => {
  const L = getLength(d);
  const p = Array.from({ length: N }, (_, i) => { const q = getPointAtLength(d, (L * i) / N) ?? { x: 0, y: 0 }; return [q.x, q.y] as P; });
  return area(p) < 0 ? p.reverse() : p;
};
export const rrect = (cx: number, cy: number, w: number, h: number, r: number, rot = 0): P[] => {
  const rr = Math.min(r, w / 2, h / 2), sx = w - 2 * rr, sy = h - 2 * rr, arc = (Math.PI * rr) / 2, L = 2 * (sx + sy) + 4 * arc;
  const c = Math.cos(rot), s = Math.sin(rot);
  return Array.from({ length: N }, (_, i) => {
    let t = (L * i) / N, x = 0, y = 0;
    const corner = (ox: number, oy: number, a0: number, u: number) => { const a = a0 + u / rr; x = ox + Math.cos(a) * rr; y = oy + Math.sin(a) * rr; };
    if (t < sx) { x = -sx / 2 + t; y = -h / 2; } else if ((t -= sx) < arc) corner(sx / 2, -sy / 2, -Math.PI / 2, t);
    else if ((t -= arc) < sy) { x = w / 2; y = -sy / 2 + t; } else if ((t -= sy) < arc) corner(sx / 2, sy / 2, 0, t);
    else if ((t -= arc) < sx) { x = sx / 2 - t; y = h / 2; } else if ((t -= sx) < arc) corner(-sx / 2, sy / 2, Math.PI / 2, t);
    else if ((t -= arc) < sy) { x = -w / 2; y = sy / 2 - t; } else { t -= sy; corner(-sx / 2, -sy / 2, Math.PI, t); }
    return [cx + x * c - y * s, cy + x * s + y * c] as P;
  });
};
export const box = (p: P[]) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };
/** Turn b's start point round until its outline travels least from a's, so nothing twists on the way. */
export const align = (a: P[], b: P[]): P[] => {
  const A = box(a), Bx = box(b);
  const na = a.map(([x, y]) => [(x - A.cx) / A.w, (y - A.cy) / A.h]), nb = b.map(([x, y]) => [(x - Bx.cx) / Bx.w, (y - Bx.cy) / Bx.h]);
  let best = 0, score = Infinity;
  for (let o = 0; o < N; o += 2) { let s = 0; for (let i = 0; i < N; i += 4) { const q = nb[(i + o) % N]; s += (na[i][0] - q[0]) ** 2 + (na[i][1] - q[1]) ** 2; } if (s < score) { score = s; best = o; } }
  return b.map((_, i) => b[(i + best) % N]);
};
export const lerp = (a: P[], b: P[], t: number): P[] => a.map(([x, y], i) => [mix(x, b[i][0], t), mix(y, b[i][1], t)]);
export const toD = (p: P[]) => "M" + p.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L") + "Z";

// The CampusAI wordmark (public/brand/campusai-logo.svg), letter by letter in reading order, its counters apart, then the star.
export type Mark = { letters: { d: string; holes: string[] }[]; star: string; w: number; h: number };
export const useMark = (mark: Mark, cx: number, cy: number, width: number) =>
  useMemo(() => {
    const s = width / mark.w, fit = (p: P[]) => p.map(([x, y]) => [cx + (x - mark.w / 2) * s, cy + (y - mark.h / 2) * s] as P);
    const letters = mark.letters.map((l) => ({ p: fit(samplePath(l.d)), holes: l.holes.map((h) => fit(samplePath(h))) }));
    return { letters, star: fit(samplePath(mark.star)) };
  }, [mark, cx, cy, width]);

export const Glyph: React.FC<{ p: P[]; holes?: P[][]; open?: number; fill: string }> = ({ p, holes = [], open = 1, fill }) => (
  <path fillRule="evenodd" fill={fill} d={toD(p) + (open > 0.02 ? holes.map((h) => { const b = box(h); return toD(h.map(([x, y]) => [b.cx + (x - b.cx) * open, b.cy + (y - b.cy) * open] as P)); }).join("") : "")} />
);
/** Lit from above while it moves, flat once it settles: the original's wet black letters. */
export const Gloss: React.FC<{ id: string; amount: number; goo?: number }> = ({ id, amount, goo = 0 }) => (
  <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
    {goo > 0.2 ? <feGaussianBlur in="SourceGraphic" stdDeviation={goo} result="g0" /> : <feOffset in="SourceGraphic" result="g0" />}
    <feComponentTransfer in="g0" result="g"><feFuncA type="linear" slope={goo > 0.2 ? 18 : 1} intercept={goo > 0.2 ? -8 : 0} /></feComponentTransfer>
    <feGaussianBlur in="g" stdDeviation={7} result="bump" />
    <feSpecularLighting in="bump" surfaceScale={7} specularConstant={0.9} specularExponent={22} lightingColor="#ffffff" result="spec"><feDistantLight azimuth={250} elevation={52} /></feSpecularLighting>
    <feComposite in="spec" in2="g" operator="in" result="lit" />
    <feComponentTransfer in="lit" result="lit2"><feFuncA type="linear" slope={amount} /></feComponentTransfer>
    <feMerge><feMergeNode in="g" /><feMergeNode in="lit2" /></feMerge>
  </filter>
);
export const Svg: React.FC<{ children: React.ReactNode; shadow?: number }> = ({ children, shadow = 0 }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, filter: shadow > 0.02 ? `drop-shadow(0 ${18 * shadow}px ${14 * shadow}px rgba(40,20,26,${0.22 * shadow}))` : undefined }}>{children}</svg>
);

/* ------------------------------------------------------------------ the pieces */
/** Two words. Letters come out of a blur left to right, and leave the same way. */
export const Beat: React.FC<{ text: string; at: number; out: number; x: number; y: number; size?: number; type?: boolean; weight?: number; center?: boolean; color?: string }> = ({ text, at, out, x, y, size = 96, type, weight = 700, center, color = INK }) => {
  const f = useCurrentFrame();
  if (f < at || f > out + 14) return null;
  const step = Math.min(1.1, 12 / text.length);
  const typed = type ? Math.floor((f - at) / 1.5) : text.length;
  return (
    <div style={{ position: "absolute", left: center ? 0 : x, width: center ? W : undefined, textAlign: center ? "center" : "left", top: y - size * 0.6, fontFamily: INTER, fontWeight: weight, fontSize: size, letterSpacing: "-0.045em", lineHeight: 1.2, color, whiteSpace: "pre" }}>
      {[...text].slice(0, type ? typed : undefined).map((c, i) => {
        const a = type ? 1 : k(f, at + i * step, at + i * step + 9), b = k(f, out + i * step * 0.6, out + i * step * 0.6 + 6, SWING);
        return <span key={i} style={{ display: "inline-block", opacity: a * (1 - b), filter: !type && a * (1 - b) < 0.98 ? `blur(${((1 - a * (1 - b)) * 14).toFixed(1)}px)` : undefined, transform: type ? undefined : `translateY(${((1 - a) * size * 0.28).toFixed(1)}px)` }}>{c === " " ? "\u00a0" : c}</span>;
      })}
      {type && f < out ? <span style={{ display: "inline-block", width: 5, height: size * 0.86, background: RED, marginLeft: 8, verticalAlign: "-0.1em", opacity: typed < text.length || Math.floor((f - at) / 9) % 2 === 0 ? 1 : 0 }} /> : null}
    </div>
  );
};

/** A flat thing with real thickness: two printed faces and a stack of cut-outs between them. */
export const Solid: React.FC<{ o: OneObjectProps["object"]; done: boolean; width: number; depth?: number; ry: number; rx?: number; rz?: number; /** Drawn on the back face, in its own px. */ onBack?: React.ReactNode }> = ({ o, done, width, depth = 16, ry, rx = 0, rz = 0, onBack }) => {
  const h = (width * o.h) / o.w, face: React.CSSProperties = { position: "absolute", left: 0, top: 0, width, height: h, backfaceVisibility: "hidden" };
  const n = 12, lit = Math.abs(Math.sin((ry * Math.PI) / 180));
  return (
    <div style={{ position: "absolute", left: -width / 2, top: -h / 2, width, height: h, transformStyle: "preserve-3d", transform: `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)` }}>
      {Array.from({ length: n }, (_, i) => <Img key={i} src={staticFile(o.edge)} style={{ position: "absolute", left: 0, top: 0, width, height: h, transform: `translateZ(${(-depth / 2 + (depth * (i + 0.5)) / n).toFixed(2)}px)` }} />)}
      <Img src={staticFile(done ? o.done : o.front)} style={{ ...face, transform: `translateZ(${depth / 2 + 0.5}px)`, filter: `brightness(${(1 - lit * 0.18).toFixed(3)})` }} />
      <Img src={staticFile(o.back)} style={{ ...face, transform: `rotateY(180deg) translateZ(${depth / 2 + 0.5}px)`, filter: `brightness(${(1 - lit * 0.14).toFixed(3)})` }} />
      {onBack ? <div style={{ ...face, transform: `rotateY(180deg) translateZ(${depth / 2 + 1}px)` }}>{onBack}</div> : null}
    </div>
  );
};

/** The laptop: a real page in a thin lid, on a deck seen from just above. No browser drawn round it. */
export const LID = { w: 1160, bez: 14, r: 24 };
export const Laptop: React.FC<{ web: OneObjectProps["web"]; after: number; deck: number }> = ({ web, after, deck }) => {
  const sw = LID.w - LID.bez * 2, sh = (sw * web.h) / web.w, h = sh + LID.bez * 2;
  const alu = "linear-gradient(180deg,#8f8d92,#c9c7cb 12%,#d9d7da)";
  return (
    <div style={{ position: "absolute", left: -LID.w / 2, top: -h / 2, width: LID.w, height: h, transformStyle: "preserve-3d" }}>
      <div style={{ position: "absolute", left: 0, top: h - 3, width: LID.w, height: 760, transformOrigin: "50% 0", transform: "rotateX(83deg)", borderRadius: "6px 6px 40px 40px", background: alu, opacity: deck, transformStyle: "flat" }}>
        <div style={{ position: "absolute", left: 70, right: 70, top: 46, height: 370, borderRadius: 14, background: "#b9b7bb", display: "grid", gridTemplateColumns: "repeat(14, 1fr)", gridTemplateRows: "0.6fr repeat(5, 1fr)", gap: 7, padding: 7, boxSizing: "border-box" }}>
          {Array.from({ length: 80 }, (_, i) => <div key={i} style={{ background: "#211f23", borderRadius: 9, gridColumn: i === 73 ? "span 5" : undefined }} />)}
        </div>
        <div style={{ position: "absolute", left: "33%", right: "33%", top: 450, height: 270, borderRadius: 16, background: "#cfcdd1", boxShadow: "inset 0 0 0 2px #b7b5b9" }} />
      </div>
      {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ position: "absolute", inset: 0, borderRadius: LID.r, background: "#6f6c72", transform: `translateZ(${-i * 2 - 1}px)` }} />)}
      <div style={{ position: "absolute", inset: 0, borderRadius: LID.r, background: "#0c0a0c", boxShadow: "inset 0 0 0 1.5px #57545a", backfaceVisibility: "hidden" }}>
        <div style={{ position: "absolute", left: LID.bez, top: LID.bez, width: sw, height: sh, borderRadius: LID.r - LID.bez, overflow: "hidden" }}>
          <Img src={staticFile(web.before)} style={{ position: "absolute", width: sw, height: sh }} />
          <Img src={staticFile(web.after)} style={{ position: "absolute", width: sw, height: sh, opacity: after }} />
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ the recap grid */
const G = 22, X0 = 60, Y0 = 46;
type R = { x: number; y: number; w: number; h: number };
export const GRID: { tiles: R[]; bar: R } = (() => {
  const bw = 574, right = X0 + bw + G, rw = W - X0 - right, top = 536, small = (rw - G * 3) / 4, sh = (small * 281) / 553, bh = top + G + sh;
  const calW = (rw - G) * 0.52, sideW = rw - G - calW, side = (top - G) / 2;
  return {
    tiles: [
      { x: X0, y: Y0, w: bw, h: bh }, { x: right, y: Y0, w: calW, h: top },
      { x: right + calW + G, y: Y0, w: sideW, h: side }, { x: right + calW + G, y: Y0 + side + G, w: sideW, h: side },
      ...[0, 1, 2, 3].map((i) => ({ x: right + i * (small + G), y: Y0 + top + G, w: small, h: sh })),
    ],
    bar: { x: X0, y: Y0 + bh + G, w: W - X0 * 2, h: H - Y0 * 2 - bh - G },
  };
})();
export const RAD = 30;

export const OneObject: React.FC<OneObjectProps & { mark: Mark }> = (p) => {
  const f = useCurrentFrame();
  const o = p.object;
  /* ---- the mark, twice: out of a drop at the start, out of the tiles at the end */
  const top = useMark(p.mark, W / 2, H / 2, 980), end = useMark(p.mark, W / 2, H / 2 - 70, 900);
  const pw = 408, m = phoneMetrics(pw);
  const slab0 = { w: pw * 0.8, h: m.h * 0.8 };

  const opening = useMemo(() => top.letters.map((l, i) => {
    const b = box(l.p), dot = rrect(W / 2 + (i - 3.5) * 92, H / 2 + 6, 46, 46, 23);
    // a strip of the phone's own outline, so the eight together are exactly the phone
    const xl = W / 2 - slab0.w / 2 + (slab0.w * i) / 8 - 3, xr = xl + slab0.w / 8 + 6;
    const band = rrect(W / 2, H / 2, slab0.w, slab0.h, m.r * 0.8).map(([x, y]) => [Math.min(xr, Math.max(xl, x)), y] as P);
    return { b, dot, letter: align(dot, l.p), band: align(l.p, band), same: l.p, holes: l.holes };
  }), [top, slab0.h, slab0.w, m.r]);

  const starDot = (x: number, y: number, r: number) => rrect(x, y, r * 2, r * 2, r);
  const openStar = (() => {
    const S = box(top.star), run = k(f, T.split + 3, T.letters + 13, Easing.linear);
    if (f < T.split + 3) return null;
    const x = run < 0.3 ? mix(W / 2, W / 2 - 330, k(run, 0, 0.3, SWING)) : mix(W / 2 - 330, S.cx, k(run, 0.3, 1, SWING));
    const y = run < 0.3 ? H / 2 + 6 + Math.sin((run / 0.3) * Math.PI) * 74 : mix(H / 2 + 60, S.cy, k(run, 0.55, 1, SWING));
    const grow = k(f, T.letters + 11, T.letters + 20);
    const d = starDot(x, y, mix(11, 16, grow)), a = align(d, top.star);
    const q = lerp(d, a, grow), go = k(f, T.blob, T.blob + 12, SWING), c = box(q);
    return q.map(([u, v]) => [mix(u, W / 2 + (u - c.cx) * 1.7, go), mix(v, H / 2 + (v - c.cy) * 1.7, go)] as P);
  })();

  /* ---- the phone */
  const px = 452;
  const phoneKeys: PhonePose[] = [
    { t: T.spin[0], x: W / 2, y: H / 2, s: 0.8, ry: 0 },
    { t: T.spin[1], x: px, y: H / 2, s: 1.13, ry: 360, rz: 0, ease: Easing.bezier(0.45, 0.05, 0.25, 1) },
    { t: T.away, x: px, y: H / 2, s: 1.13, ry: 360 },
    { t: T.away + 13, x: 900, y: H / 2, s: 1.0, ry: 450, ease: PHONE_EASE.leave },
  ];
  const pose = poseAt(phoneKeys, f);
  const settled = f > T.spin[1] && f < T.away;
  const drift = settled ? Math.sin((f - T.spin[1]) / 34) : 0;
  const phonePose = { ...pose, ry: pose.ry + drift * 3.2, y: pose.y + (settled ? Math.sin((f - T.spin[1]) / 27) * 4 : 0) };
  const still = Math.round(interpolate(f, p.phone.keys.map((q) => q[0]), p.phone.keys.map((q) => q[1]), clampX));
  const wake = k(f, T.wake, T.wake + 13, SWING);

  /* ---- the laptop, round from the same edge */
  const lap0 = { x: 1212, y: 500 };
  const lin = k(f, T.away + 13, T.away + 32), lapRy = mix(-90, -7, lin);
  const lw = LID.w - LID.bez * 2, lk = lw / p.web.w, lh = (lw * p.web.h) / p.web.w;
  const flat = { x: (p.web.slot.x + p.web.slot.w / 2) * lk - lw / 2, y: (p.web.slot.y + p.web.slot.h / 2) * lk - lh / 2 };
  const near = k(f, T.there + 14, T.land - 1, Easing.bezier(0.5, 0, 0.2, 1)) * (1 - k(f, T.pull, T.pull + 22, SWING)), z = mix(1, 2.5, near);
  const lapAt = { x: mix(lap0.x, 1080 - flat.x * 2.5, near), y: mix(lap0.y, 560 - flat.y * 2.5, near) };
  const slot = { x: lapAt.x + flat.x * z, y: lapAt.y + flat.y * z, w: p.web.slot.w * lk * z, h: p.web.slot.h * lk * z };

  /* ---- the object: where it is, how big, which way it faces */
  const home = { x: px + (o.onPhone.x + o.onPhone.w / 2 - CAPTURE.w / 2) * m.px * 1.13, y: H / 2 + (o.onPhone.y + (o.onPhone.w * o.h) / o.w / 2 - CAPTURE.h / 2) * m.px * 1.13 };
  const big = { x: 1300, y: 640, w: 592 };
  const g0 = GRID.tiles[0];
  const lift = spring({ frame: f - T.lift, fps: 30, config: { damping: 17, stiffness: 120, mass: 0.9 } });
  const press = interpolate(f, [T.press - 5, T.press, T.press + 9], [0, 1, 0], { ...clampX, easing: SWING });
  const toSide = k(f, T.away + 2, T.away + 24, SWING), fly = k(f, T.there + 14, T.land, Easing.bezier(0.45, 0, 0.35, 1));
  const back = spring({ frame: f - T.recap, fps: 30, config: { damping: 19, stiffness: 95 } });
  const pos = (() => {
    if (f < T.away) return { x: mix(home.x, big.x, lift), y: mix(home.y, big.y, lift) - Math.sin(Math.min(1, lift) * Math.PI) * 60, w: mix(o.onPhone.w * m.px * 1.13, big.w, lift) };
    if (f < T.recap) {
      const a = { x: mix(big.x, 330, toSide), y: mix(big.y, 620, toSide), w: mix(big.w, 330, toSide) };
      return { x: mix(a.x, slot.x, fly), y: mix(a.y, slot.y, fly) - Math.sin(fly * Math.PI) * 120, w: mix(a.w, slot.w * 0.72, fly) };
    }
    const w = Math.min(g0.w - 60, ((g0.h - 56) * o.w) / o.h);
    return { x: mix(slot.x, g0.x + g0.w / 2, back), y: mix(slot.y, g0.y + g0.h / 2, back), w: mix(slot.w, w, back) };
  })();
  const turn = k(f, T.turn, T.turn + 20, SWING) * 180 + k(f, T.back, T.back + 20, SWING) * 180 + (f >= T.recap ? k(f, T.recap, T.recap + 26) * 360 : 0);
  const sway = f > T.lift + 20 && f < T.away ? Math.sin((f - T.lift) / 26) * 7 : f > T.recap + 30 ? Math.sin((f - T.recap) / 24) * 9 : 0;
  const objOn = f >= T.lift && (f < T.land + 1 || f >= T.recap) && f < T.dark + 14;
  const vx = (() => { const d = f < T.away ? (f > T.lift + 1 && f < T.lift + 10 ? 5 : 0) : f > T.there + 17 && f < T.land - 7 ? 6 : f > T.recap && f < T.recap + 8 ? 4 : 0; return d; })();
  const landed = k(f, T.land - 1, T.land + 3);
  const ripple = k(f, T.land, T.land + 20);

  /* ---- the recap and the last mark */
  const rec = (i: number) => k(f, T.recap + 6 + i * 1.6, T.recap + 26 + i * 1.6);
  const g1 = GRID.tiles[1], shrink = k(f, T.recap, T.recap + 22, SWING);
  const inRecap = f >= T.recap, mosaic = f >= T.dark + 13;
  const order = useMemo(() => GRID.tiles.map((t, i) => ({ i, cx: t.x + t.w / 2 + t.y * 0.02 })).sort((a, b) => a.cx - b.cx).map((q) => q.i), []);
  const closing = useMemo(() => end.letters.map((l, j) => {
    const t = GRID.tiles[order[j]], b = box(l.p), ang = (j % 2 ? 1 : -1) * (0.12 + (j % 3) * 0.05);
    // it shrinks sooner than it travels, so tiles never run into each other on the way
    const at = (a: number) => { const z = Easing.out(Easing.quad)(Math.min(1, a * 1.25)); return rrect(mix(t.x + t.w / 2, W / 2 + (b.cx - W / 2) * 1.5, a), mix(t.y + t.h / 2, b.cy + (j % 2 ? 52 : -52), a), mix(t.w, b.w * 1.02, z), mix(t.h, b.h * 1.05, z), mix(RAD, 18, a), ang * a); };
    return { at, letter: align(at(1), l.p), holes: l.holes };
  }), [end, order]);
  const barP = useMemo(() => { const q = GRID.bar, s = box(end.star); const a = rrect(q.x + q.w / 2, q.y + q.h / 2, q.w, q.h, RAD), mid = rrect(mix(W / 2, s.cx, 0.5), H / 2 + 120, 300, 40, 20); return { a, mid, s: align(mid, end.star) }; }, [end]);
  const barGrow = k(f, T.recap + 8, T.recap + 30), bar = GRID.bar;

  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 40%, #F4F2F3 0%, ${GROUND} 55%, #E2DFE1 100%)`, overflow: "hidden" }}>
      {/* drop, dots, letters, slab */}
      {f < T.spin[0] ? (
        <Svg shadow={1 - k(f, T.letters + 16, T.letters + 26)}>
          <Gloss id="oo-a" amount={0.85 * (1 - k(f, T.letters + 14, T.letters + 26)) + 0.4 * k(f, T.blob, T.blob + 6) * (1 - k(f, T.blob + 9, T.blob + 15))} goo={f < T.letters - 1 ? 9 : 14 * Math.sin(k(f, T.blob, T.blob + 14, Easing.linear) * Math.PI)} />
          <g filter="url(#oo-a)">
            {f < T.split
              ? (() => { const fall = k(f, 0, 11, Easing.in(Easing.quad)), sq = k(f, 11, T.split, OUT); return <Glyph fill={INK} p={rrect(W / 2, mix(-90, H / 2 + 6, fall), mix(118 - 26 * Math.sin(fall * Math.PI), 660, sq), mix(118 + 40 * Math.sin(fall * Math.PI), 44, sq), 70)} />; })()
              : opening.map((q, i) => {
                const spread = k(f, T.split, T.split + 7), g = spring({ frame: f - T.letters - i * 1.2, fps: 30, config: { damping: 13, stiffness: 170 } }), z = k(f, T.blob + Math.abs(i - 3.5) * 0.7, T.blob + 14, Easing.bezier(0.6, 0, 0.2, 1));
                const dot = q.dot.map(([x, y]) => [W / 2 + (x - W / 2) * mix(0.86, 1, spread), y - Math.sin(k(f, T.split + i * 0.5, T.split + 9 + i * 0.5, Easing.linear) * Math.PI) * 16] as P);
                return <Glyph key={i} fill={z > 0.5 ? SLAB : INK} p={z > 0 ? lerp(q.same, q.band, z) : lerp(dot, q.letter, g)} holes={q.holes} open={z > 0 ? 1 - Math.min(1, z * 3) : k(g, 0.45, 1, Easing.linear)} />;
              })}
          </g>
          {openStar ? <path d={toD(openStar)} fill={RED} /> : null}
        </Svg>
      ) : null}

      {/* contact shadows, on the floor behind everything */}
      {f >= T.spin[0] && f < T.away + 13 ? <div style={{ position: "absolute", left: phonePose.x - 260, top: H / 2 + m.h * pose.s * 0.5 - 26, width: 520, height: 56, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(40,20,26,.34), rgba(40,20,26,0))", filter: "blur(9px)", transform: `scaleX(${(0.35 + 0.65 * Math.abs(Math.cos((pose.ry * Math.PI) / 180))).toFixed(3)})` }} /> : null}
      {f >= T.lift + 6 && f < T.away + 6 ? <div style={{ position: "absolute", left: pos.x - 330, top: pos.y + (pos.w * o.h) / o.w / 2 - 8, width: 660, height: 50, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(60,10,20,.34), rgba(60,10,20,0))", filter: "blur(9px)", opacity: k(f, T.lift + 6, T.lift + 20) * (1 - k(f, T.away, T.away + 6)), transform: `scaleX(${(0.3 + 0.7 * Math.abs(Math.cos((turn * Math.PI) / 180))).toFixed(3)})` }} /> : null}

      {/* phone and laptop share one stage */}
      {f >= T.spin[0] && f < T.away + 13 ? (
        <AbsoluteFill style={{ perspective: 2600, perspectiveOrigin: "50% 50%", filter: poseBlur(phoneKeys, f, 0.03, 5) > 0.3 ? `blur(${poseBlur(phoneKeys, f, 0.03, 5).toFixed(2)}px)` : undefined }}>
          <Phone3D width={pw} pose={phonePose} screen={
            <AbsoluteFill style={{ background: SLAB }}>
              {wake < 1 ? <svg viewBox="-12 -12 24 24" style={{ position: "absolute", left: "50%", top: "50%", width: 74, height: 74, marginLeft: -37, marginTop: -37, opacity: 1 - wake * 2 }}><path d="M0-12C.9-5.4 5.4-.9 12 0 5.4.9.9 5.4 0 12-.9 5.4-5.4.9-12 0-5.4-.9-.9-5.4 0-12Z" fill={RED} /></svg> : null}
              <div style={{ position: "absolute", inset: 0, clipPath: wake < 1 ? `circle(${(wake * 78).toFixed(1)}% at 50% 50%)` : undefined }}>
                <ScreenPx width={pw}>
                  <Img src={staticFile(`${p.phone.dir}/${String(Math.min(p.phone.last, still)).padStart(3, "0")}.jpg`)} style={{ position: "absolute", width: CAPTURE.w, height: CAPTURE.h }} />
                  {f >= T.press + 2 ? <Img src={staticFile(o.done)} style={{ position: "absolute", left: o.onPhone.x, top: o.onPhone.y, width: o.onPhone.w }} /> : null}
                  <PressRing f={f} at={T.tap} x={p.phone.tap.x} y={p.phone.tap.y} size={210} />
                </ScreenPx>
                <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 1 - k(f, T.wake + 7, T.wake + 18) }} />
              </div>
            </AbsoluteFill>
          } />
        </AbsoluteFill>
      ) : null}
      {f >= T.away + 13 && f < T.recap + 22 ? (
        <AbsoluteFill style={{ perspective: 2800, perspectiveOrigin: `50% ${mix(26, 45, shrink)}%`, opacity: 1 - k(f, T.recap + 17, T.recap + 22) }}>
          <div style={{ position: "absolute", left: mix(mix(900, lapAt.x, lin), g1.x + g1.w / 2, shrink), top: mix(lapAt.y, g1.y + g1.h / 2, shrink), transformStyle: "preserve-3d", transform: `rotateY(${(lapRy * (1 - shrink) * (1 - near)).toFixed(2)}deg) scale(${mix(mix(0.8, z, lin), g1.w / LID.w, shrink).toFixed(4)})` }}>
            <Laptop web={p.web} after={landed} deck={1 - k(f, T.recap, T.recap + 7)} />
            {f >= T.land && ripple < 1 ? <div style={{ position: "absolute", transform: "translateZ(3px)", left: flat.x - (slot.w / z / 2) * (1 + ripple * 0.5), top: flat.y - (slot.h / z / 2) * (1 + ripple * 0.6), width: (slot.w / z) * (1 + ripple * 0.5), height: (slot.h / z) * (1 + ripple * 0.6), borderRadius: 14, boxShadow: `0 0 0 ${(5 * (1 - ripple)).toFixed(1)}px ${RED}`, opacity: 1 - ripple }} /> : null}
          </div>
        </AbsoluteFill>
      ) : null}

      {/* recap tiles */}
      {inRecap && !mosaic ? GRID.tiles.map((t, i) => {
        const q = i === 0 ? k(f, T.recap + 4, T.recap + 24) : i === 1 ? k(f, T.recap + 15, T.recap + 21) : rec(i);
        const src = i === 1 ? null : p.tiles[i - 2];
        const from = i === 0 ? { x: 0, y: 40 } : i === 1 ? { x: 0, y: 0 } : i < 4 ? { x: 520, y: 0 } : { x: 260 + i * 40, y: 420 };
        const dim = k(f, T.dark + order.indexOf(i) * 0.9, T.dark + 6 + order.indexOf(i) * 0.9, SWING);
        const c = p.tileCal, cs = t.w / c.w;
        return (
          <div key={i} style={{ position: "absolute", left: t.x + from.x * (1 - q), top: t.y + from.y * (1 - q), width: t.w, height: t.h, borderRadius: RAD, overflow: "hidden", opacity: Math.min(1, q * 1.6), background: src?.fill ?? "#FAF8F8", boxShadow: "0 14px 34px rgba(50,24,32,.10)" }}>
            {i === 1 ? <Img src={staticFile(p.web.after)} style={{ position: "absolute", left: -c.x * cs, top: -c.y * cs, width: p.web.w * cs, height: p.web.h * cs, maxWidth: "none" }} /> : null}
            {src ? <Img src={staticFile(src.src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.012)" }} /> : null}
            <div style={{ position: "absolute", inset: 0, background: SLAB, opacity: i === 0 ? 0 : dim }} />
          </div>
        );
      }) : null}
      {inRecap && !mosaic ? (
        <div style={{ position: "absolute", left: mix(W / 2 - 90, bar.x, barGrow), width: mix(180, bar.w, barGrow), top: bar.y + (1 - k(f, T.recap + 5, T.recap + 20)) * 320, height: bar.h, borderRadius: mix(bar.h / 2, RAD, barGrow), background: RED, overflow: "hidden" }}>
          <div style={{ opacity: 1 - k(f, T.dark, T.dark + 8, SWING) }}>
            <div style={{ position: "absolute", left: 940, right: 0, top: 0, bottom: 0, overflow: "hidden", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 14%, #000 88%, transparent)" }}>
              {Array.from({ length: p.bar.faces.length * 2 }, (_, i) => {
                const gap = 218, loop = gap * p.bar.faces.length * 2, x = (((i * gap - (f - T.recap) * 2.6) % loop) + loop) % loop - gap;
                return <Img key={i} src={staticFile(p.bar.faces[i % p.bar.faces.length])} style={{ position: "absolute", left: x + (1 - barGrow) * 500, top: bar.h / 2 - 92 + Math.sin((f + i * 17) / 9) * 7, width: 184, height: 184, objectFit: "contain" }} />;
              })}
            </div>
          </div>
        </div>
      ) : null}
      {inRecap && f < T.dark + 10 ? <Beat text={p.bar.text} at={T.recap + 24} out={T.dark - 2} x={bar.x + 56} y={bar.y + bar.h / 2} size={104} color="#fff" /> : null}

      {/* the object, over everything it passes */}
      {objOn && pos.w > 4 ? (
        <AbsoluteFill style={{ perspective: 2200, perspectiveOrigin: `${(pos.x / W) * 100}% ${(pos.y / H) * 100}%`, filter: vx ? `blur(${vx}px)` : undefined, opacity: f >= T.recap ? k(f, T.recap, T.recap + 3) * (1 - k(f, T.dark, T.dark + 7, SWING)) : 1 - k(f, T.land - 2, T.land + 1, Easing.linear) }}>
          <div style={{ position: "absolute", left: pos.x, top: pos.y, transformStyle: "preserve-3d", transform: `scale(${(1 - press * 0.035).toFixed(4)})` }}>
            <Solid o={o} done={f >= T.press + 2} width={pos.w} depth={Math.max(2, (pos.w / big.w) * 17)} ry={turn + sway + (f < T.away ? Math.sin(Math.min(1, lift) * Math.PI) * -28 : 0) + (f >= T.away && f < T.recap ? Math.sin(fly * Math.PI) * 50 : 0)} rx={Math.sin(Math.min(1, lift) * Math.PI) * 10} rz={fly > 0 && f < T.recap ? Math.sin(fly * Math.PI) * 10 : 0} />
          </div>
        </AbsoluteFill>
      ) : null}
      {f >= T.press - 6 && f < T.press + 20 ? <div style={{ position: "absolute", left: pos.x - pos.w / 2, top: pos.y - (pos.w * o.h) / o.w / 2, width: pos.w }}><PressRing f={f} at={T.press} x={(o.tap.x / o.w) * pos.w} y={(o.tap.y / o.w) * pos.w} size={150} /></div> : null}
      {inRecap && f >= T.dark && !mosaic ? <div style={{ position: "absolute", left: g0.x, top: g0.y, width: g0.w, height: g0.h, borderRadius: RAD, background: SLAB, opacity: k(f, T.dark, T.dark + 6, SWING) }} /> : null}

      {/* tiles become the mark */}
      {mosaic ? (
        <Svg shadow={k(f, T.tiles, T.tiles + 6) * (1 - k(f, T.mark + 2, T.mark + 14))}>
          <Gloss id="oo-b" amount={0.85 * k(f, T.tiles, T.tiles + 6) * (1 - k(f, T.mark + 2, T.mark + 14))} />
          <g filter="url(#oo-b)">
            {closing.map((q, j) => {
              const a = k(f, T.tiles + j * 0.3, T.tiles + 12 + j * 0.3, Easing.bezier(0.5, 0, 0.4, 1)), g = spring({ frame: f - T.tiles - 9 - j * 0.9, fps: 30, config: { damping: 14, stiffness: 150 } });
              return <Glyph key={j} fill={INK} p={g > 0 ? lerp(q.at(a), q.letter, g) : q.at(a)} holes={q.holes} open={k(g, 0.5, 1, Easing.linear)} />;
            })}
          </g>
          <path fill={RED} d={toD((() => { const a = k(f, T.tiles, T.tiles + 12, Easing.bezier(0.5, 0, 0.4, 1)), g = spring({ frame: f - T.tiles - 11, fps: 30, config: { damping: 15, stiffness: 120 } }); return g > 0 ? lerp(lerp(barP.a, barP.mid, a), barP.s, g) : lerp(barP.a, barP.mid, a); })())} />
        </Svg>
      ) : null}

      {/* the words */}
      <Beat text={p.words.ask} at={T.ask} out={T.lift - 4} x={880} y={H / 2} size={150} type />
      <Beat text={p.words.lift} at={T.lift + 6} out={T.turn - 2} x={1004} y={150} />
      <Beat text={p.words.turn} at={T.turn + 9} out={T.back - 2} x={1004} y={150} />
      <Beat text={p.words.tap} at={T.back + 9} out={T.away - 4} x={1004} y={150} />
      <Beat text={p.words.there} at={T.pull + 15} out={T.recap - 5} x={96} y={H / 2 - 20} size={112} />
      <Beat text={p.words.end} at={T.mark + 6} out={T.end + 30} x={0} y={H / 2 + 130} size={50} weight={500} center />
    </AbsoluteFill>
  );
};
