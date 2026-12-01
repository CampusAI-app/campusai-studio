/**
 * Settle (2026-12-01, from MCvisuals' Opal spec ad, Muse send d1388e67; Jacob: "Love this style"). Read frame by frame
 * (Lucius's watch notes, every 0.4 s over all 11.8 s).
 *
 * The style: near-black ground, one element on screen at a time, and nothing snaps. A pill grows from small while its number
 * counts up (14 to 63 to 67 over 2.4 to 3.2 s), the next pills slide in one after another (3.6 to 4.0 s), a lit bar blooms
 * cyan then flares white (1.6 to 2.0 s), the lock lands and a red glow blooms around it and fades back (6.4 to 7.2 s).
 * Every arrival is a long ease-out (most of the travel in the first third, the last few percent taking the rest), and
 * the glow peaks a beat AFTER the element lands, then falls to a low rest, so the eye gets the object first, the light second.
 *
 * Settle: wraps any element. It rises ~40 px, scales 0.92 to 1 and sharpens from a 10 px blur over 0.8 s, and its glow
 * peaks 0.33 s after it starts, then rests at a quarter. `from` lets it grow out of another element's spot instead.
 * SettleCount: a number that counts up on the same curve. Only for a number that is true on screen.
 * Worked example: the event and goal cards in src/whatitread/WhatItRead.tsx; proof: Settle-Proof-9x16 (before and after).
 */
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// motion: the reference's long ease-out, measured on the pill rise (2.4 to 3.2 s)
export const SETTLE_EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const SETTLE = { frames: 24, glowPeak: 10, glowRest: 0.25 } as const;

export const Settle: React.FC<{
  at: number;
  /** Centre and size, canvas px. */
  x: number;
  y: number;
  w: number;
  h: number;
  radius?: number;
  /** 0 to 1 glow strength; 0 for none. */
  glow?: number;
  glowRgb?: string;
  /** Grow out of this point and scale instead of rising (e.g. out of the card above). */
  from?: { x: number; y: number; scale: number };
  /** Leave: travel back to `from` (or sink) starting at this frame, over 8 frames. */
  leaveAt?: number;
  frames?: number;
  children: React.ReactNode;
}> = ({ at, x, y, w, h, radius = 30, glow = 0.8, glowRgb = "217, 32, 46", from, leaveAt, frames = SETTLE.frames, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f, [at, at + frames], [0, 1], { ...clamp, easing: SETTLE_EASE });
  const leave = leaveAt === undefined ? 0 : interpolate(f, [leaveAt, leaveAt + 8], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.85, 0.35) });
  if (leave >= 1) return null;
  const sx = from ? from.x : x;
  const sy = from ? from.y : y + 40;
  const s0 = from ? from.scale : 0.92;
  const p = k * (1 - leave);
  const cx = sx + (x - sx) * p;
  const cy = sy + (y - sy) * p;
  const sc = s0 + (1 - s0) * p;
  const g = glow * (interpolate(f, [at, at + SETTLE.glowPeak, at + SETTLE.glowPeak + 24], [0, 1, SETTLE.glowRest], clamp)) * (1 - leave);
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: radius, overflow: "hidden",
      transform: `scale(${sc.toFixed(4)})`, opacity: Math.min(1, p * 1.6),
      filter: p < 0.995 ? `blur(${((1 - p) * 10).toFixed(2)}px)` : undefined,
      boxShadow: `0 ${20 + 30 * g}px ${40 + 90 * g}px rgba(${glowRgb}, ${(0.1 + 0.45 * g).toFixed(3)}), 0 0 0 1.5px rgba(${glowRgb}, ${(0.15 + 0.4 * g).toFixed(3)})` }}>
      {children}
    </div>
  );
};

export const SettleCount: React.FC<{ at: number; to: number; from?: number; frames?: number; format?: (n: number) => string; style?: React.CSSProperties }> = ({
  at, to, from = 0, frames = 27, format = (n) => String(n), style,
}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at, at + frames], [0, 1], { ...clamp, easing: SETTLE_EASE });
  return <span style={{ fontVariantNumeric: "tabular-nums", ...style }}>{format(Math.round(from + (to - from) * k))}</span>;
};
