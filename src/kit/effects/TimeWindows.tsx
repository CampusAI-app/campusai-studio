/**
 * TimeWindows (2026-12-31, from a Muse send: @byuidaho's "Peak editing. Peak campus." reel, note "Let's do this for a UMD
 * video about campus"). Watched every 0.5 s, then every 0.1 s round four of the moves. Our own build, nothing taken from the reel.
 *
 * The idea: the camera never moves. One locked shot of a place, and pieces of the frame change by themselves: a rectangle is
 * suddenly night, a strip is suddenly dusk, one building is the only thing in colour, or it builds itself out of the ground.
 * It works because every version is the SAME framing, so nothing jumps except the light.
 *
 * In numbers, measured on the reel: a night window is a hard cut, 0.4 s on and 0.4 s off, and each flash adds one more rectangle
 * (1, then 2, then 3). A strip opens from the middle to a third of the frame in 0.8 s, waits a second, then takes the whole frame
 * in 0.4 s. A building rises in three goes, the middle first (0.7 s), then its sides (0.6 s each), with 0.3 s of rest between.
 * A label is a thin line that draws out of the building in 0.3 s and turns flat, then the name fades up at the end of it.
 *
 * `day` and `night` are the same shot at two times: a phone on a tripod that isn't touched between them. A colour change of one
 * shot works too (that is what the proof does). Clips can go in place of stills: pass any node.
 * Proof: src/trials/muse-1231-time-windows.tsx. Pictures: films/time-windows/prep.py.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";

const { fontFamily: INTER } = loadFont("normal", { weights: ["400", "600"], subsets: ["latin"] });
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1), INOUT = Easing.bezier(0.7, 0, 0.2, 1);
const ramp = (f: number, a: number, b: number, e = OUT) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Left, top, right, bottom, each 0 to 1 of the frame. */
export type Rect = [number, number, number, number];
const inset = ([l, t, r, b]: Rect) => `inset(${t * 100}% ${(1 - r) * 100}% ${(1 - b) * 100}% ${l * 100}%)`;
const lerpRect = (a: Rect, b: Rect, t: number) => a.map((v, i) => mix(v, b[i], t)) as Rect;

/** One piece of the frame showing something else. It opens from `from` (default: already open) to `rect`. */
export const Pane: React.FC<{ rect: Rect; from?: Rect; at?: number; dur?: number; until?: number; children: React.ReactNode }> = ({ rect, from, at = 0, dur = 8, until, children }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  return <AbsoluteFill style={{ clipPath: inset(from ? lerpRect(from, rect, ramp(f, at, at + dur)) : rect) }}>{children}</AbsoluteFill>;
};

/** Night windows over a day shot: flash 1 shows the first rectangle, flash 2 the first two, and so on. Hard cuts, no fades. */
export const NightFlashes: React.FC<{ day: React.ReactNode; night: React.ReactNode; rects: Rect[]; at?: number; on?: number; off?: number }> = ({ day, night, rects, at = 12, on = 12, off = 12 }) => {
  const f = useCurrentFrame() - at, n = Math.floor(f / (on + off)), lit = f >= 0 && n < rects.length && f % (on + off) < on;
  return <AbsoluteFill>{day}{lit && rects.slice(0, n + 1).map((r, i) => <AbsoluteFill key={i} style={{ clipPath: inset(r) }}>{night}</AbsoluteFill>)}</AbsoluteFill>;
};

/** The same picture drained to grey. Put colour back with `Pane`. */
export const Grey: React.FC<{ children: React.ReactNode; dim?: number }> = ({ children, dim = 0.86 }) => <AbsoluteFill style={{ filter: `grayscale(1) brightness(${dim}) contrast(1.05)` }}>{children}</AbsoluteFill>;

/** A thin white box, drawn on edge by edge. */
export const Outline: React.FC<{ rect: Rect; at?: number; dur?: number; until?: number; width?: number }> = ({ rect: [l, t, r, b], at = 0, dur = 10, until, width = 2.5 }) => {
  const f = useCurrentFrame(), { width: W, height: H } = useVideoConfig();
  if (f < at || (until !== undefined && f >= until)) return null;
  return <svg width={W} height={H} style={{ position: "absolute" }}><rect x={l * W} y={t * H} width={(r - l) * W} height={(b - t) * H} fill="none" stroke="#fff" strokeWidth={width} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ramp(f, at, at + dur, INOUT)} /></svg>;
};

/** A line out of the building that turns flat, then its name. Points are 0 to 1 of the frame. */
export const PlaceLabel: React.FC<{ from: [number, number]; elbow: [number, number]; end: number; name: string; note?: string; at?: number; size?: number }> = ({ from, elbow, end, name, note, at = 0, size = 34 }) => {
  const f = useCurrentFrame(), { width: W, height: H } = useVideoConfig(), right = end >= elbow[0];
  if (f < at) return null;
  const words = ramp(f, at + 9, at + 19);
  return <AbsoluteFill>
    <svg width={W} height={H} style={{ position: "absolute" }}><polyline points={`${from[0] * W},${from[1] * H} ${elbow[0] * W},${elbow[1] * H} ${end * W},${elbow[1] * H}`} fill="none" stroke="#fff" strokeWidth={2.5} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ramp(f, at, at + 10, INOUT)} /></svg>
    <div style={{ position: "absolute", top: elbow[1] * H - size * 0.62, ...(right ? { left: end * W + 16 } : { right: (1 - end) * W + 16, textAlign: "right" }), opacity: words, color: "#fff", fontFamily: INTER, lineHeight: 1.2, textShadow: "0 1px 14px rgba(0,0,0,.55)" }}>
      <div style={{ fontSize: size, fontWeight: 600, letterSpacing: "-0.01em" }}>{name}</div>
      {note && <div style={{ fontSize: size * 0.62, fontWeight: 400, opacity: 0.85 }}>{note}</div>}
    </div>
  </AbsoluteFill>;
};

/** A strip of another time opens from the middle, waits, then takes the whole frame. */
export const StripTakeover: React.FC<{ base: React.ReactNode; alt: React.ReactNode; center?: number; strip?: number; at?: number; open?: number; take: number; takeDur?: number }> = ({ base, alt, center = 0.5, strip = 0.34, at = 8, open = 24, take, takeDur = 12 }) => {
  const f = useCurrentFrame(), w = strip * ramp(f, at, at + open), t = ramp(f, take, take + takeDur, INOUT);
  const l = mix(center - w / 2, 0, t), r = mix(center + w / 2, 1, t);
  return <AbsoluteFill>{base}{f >= at && <AbsoluteFill style={{ clipPath: inset([l, 0, r, 1]) }}>{alt}</AbsoluteFill>}</AbsoluteFill>;
};

export type Piece = { rect: Rect; at: number; dur?: number };
/** The building comes up out of the ground in pieces. `building` is a cutout; draw whatever stands in front of it afterwards. */
export const RiseInPieces: React.FC<{ building: React.ReactNode; pieces: Piece[]; ground: number }> = ({ building, pieces, ground }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ clipPath: inset([0, 0, 1, ground]) }}>{pieces.map(({ rect, at, dur = 20 }, i) => f < at ? null :
    <AbsoluteFill key={i} style={{ transform: `translateY(${(1 - ramp(f, at, at + dur)) * (ground - rect[1]) * 100}%)` }}><AbsoluteFill style={{ clipPath: inset(rect) }}>{building}</AbsoluteFill></AbsoluteFill>)}</AbsoluteFill>;
};
