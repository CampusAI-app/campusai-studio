/**
 * Morph chain (2026-12-01, from Calbby's motion-design reel, Muse send 99146105; Jacob: "Love how everything moves. This
 * is how our videos should feel"). Read frame by frame (Lucius's watch notes, 0.1 s steps over every hand-off); our build.
 *
 * Every UI element turns into the next one, so a film has no cuts at all: the question box squashes to a line and opens as
 * the first thinking step, the step stretches into a real card, the card squashes back to a line and opens as the next
 * step. Where IslandMorph is one black pill that only changes size, a morph chain carries REAL pieces of the product
 * (event cards, a goal card, the chat answer) and travels around the frame, so each stop can be a different surface.
 *
 * Numbers from the reference (30 fps):
 *   search pill to avatar 5.6 to 5.9 s: the pill narrows and grows tall (a capsule) in 0.2 s, then rounds into the circle
 *   with a ~4% overshoot; the card to chat bubble 9.7 to 10.2 s: the card turns, flattens to a 6 px line in 0.25 s, and
 *   the line opens to the bubble in 0.2 s; skill chips fly up and land as the words of the next headline in ~0.3 s.
 *   Width leads, height follows (the long edge always moves first), soft overshoot under 5%, nothing ever hard cuts.
 * How it moves: x, y, width, height and corner ride their own springs and every stop's change is added on top of the last
 * (superposition), so a stop can start before the last one has settled. `via: "line"` squashes to a thin line first
 * (`squash` frames) and opens from it, the reference's card to bubble. The content stretches with the box while it moves
 * (squash and stretch), blurs out in 5 frames as the next stop starts, and the next content blurs in over 8.
 *
 * Use: <MorphChain stops={[...]} /> with each stop's `at` in frames and its box centre and size in canvas px. A stop's
 * `content` is drawn at the stop's own size and gets the frames since it began. Worked example:
 * src/whatitread/WhatItRead.tsx (PostWhatItRead-9x16).
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { springStep } from "../pass/readout/shared";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type MorphStop = {
  /** Frame the box starts moving into this stop. */
  at: number;
  /** Centre and size of the box, canvas px. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Corner radius; a pill (h / 2) when left out. */
  r?: number;
  /** Fill behind the content. Default the product's dark card. */
  fill?: string;
  /** 0 to 1: the product's red glow under the box while it sits here. */
  glow?: number;
  /** Squash to a thin line first, then open from it (the reference's card to bubble). */
  via?: "line" | "direct";
  /** Frames spent getting to the line when `via` is "line". Default 7. */
  squash?: number;
  /** The inside. `local` is frames since this stop's content began. */
  content?: (local: number) => React.ReactNode;
};

export const MORPH = {
  fill: "#1c1315",
  // motion: spring settle times (s) and damping. Width faster than height so the long edge leads (reference 5.6 to 5.9 s).
  w: { zeta: 0.72, settle: 0.34 },
  h: { zeta: 0.72, settle: 0.46 },
  xy: { zeta: 0.85, settle: 0.5 },
  r: { zeta: 1, settle: 0.4 },
  line: 8,
  // the squash line is drawn light so it reads on a dark ground (the reference's line is the bubble's own bright blue)
  lineFill: "rgba(247, 239, 230, 0.9)",
} as const;

type G = { x: number; y: number; w: number; h: number; r: number };

/** Expand `via: "line"` into a line stop plus the real one, so the springs only ever see plain targets. */
const expand = (stops: MorphStop[]) => {
  const out: (MorphStop & { contentAt: number; real: number })[] = [];
  stops.forEach((s, i) => {
    if (i > 0 && s.via === "line") {
      const p = stops[i - 1];
      const sq = s.squash ?? 7;
      // the line sits where the old box was, a little narrower than the narrower of the two
      out.push({ ...p, fill: MORPH.lineFill, glow: 0, at: s.at, h: MORPH.line, w: Math.min(p.w, s.w) * 0.82, r: MORPH.line / 2, content: undefined, contentAt: s.at, real: -1 });
      out.push({ ...s, at: s.at + sq, contentAt: s.at + sq + 2, real: i });
    } else out.push({ ...s, contentAt: s.at, real: i });
  });
  return out;
};

const geometryOf = (list: ReturnType<typeof expand>, f: number, fps: number): G => {
  const r0 = (s: MorphStop) => s.r ?? s.h / 2;
  let g: G = { x: list[0].x, y: list[0].y, w: list[0].w, h: list[0].h, r: r0(list[0]) };
  for (let i = 1; i < list.length; i++) {
    const s = list[i];
    const p = list[i - 1];
    const t = (f - s.at) / fps;
    // motion: the squash to a line is quick and lands flat (reference card to line ~0.25 s, no bounce)
    const toLine = s.real < 0;
    g = {
      x: g.x + (s.x - p.x) * springStep(t, MORPH.xy.zeta, MORPH.xy.settle),
      y: g.y + (s.y - p.y) * springStep(t, MORPH.xy.zeta, MORPH.xy.settle),
      w: g.w + (s.w - p.w) * springStep(t, toLine ? 1 : MORPH.w.zeta, toLine ? 0.24 : MORPH.w.settle),
      h: g.h + (s.h - p.h) * springStep(t, toLine ? 1 : MORPH.h.zeta, toLine ? 0.2 : MORPH.h.settle),
      r: g.r + (r0(s) - r0(p)) * springStep(t, MORPH.r.zeta, MORPH.r.settle),
    };
  }
  return { ...g, w: Math.max(2, g.w), h: Math.max(2, g.h), r: Math.max(1, Math.min(g.r, Math.min(g.w, g.h) / 2)) };
};

/** The box geometry at a frame, for anything that has to follow the chain (a label, an outline, a sound cue). */
export const morphGeometry = (stops: MorphStop[], f: number, fps = 30) => geometryOf(expand(stops), f, fps);

/** A stop's content drawn at its own size and stretched to the box (top level, so it never remounts mid-move). */
const Inner: React.FC<{ stop: MorphStop; g: G; local: number; k: number }> = ({ stop, g, local, k }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: stop.w, height: stop.h, transformOrigin: "0 0",
    transform: `scale(${(g.w / stop.w).toFixed(4)}, ${(g.h / stop.h).toFixed(4)})`,
    opacity: k, filter: k < 0.999 ? `blur(${((1 - k) * 8).toFixed(2)}px)` : undefined }}>
    {stop.content?.(local)}
  </div>
);

export const MorphChain: React.FC<{
  stops: MorphStop[];
  fps?: number;
  /** Hide the whole chain from this frame (when the last stop hands off to something else). */
  until?: number;
  /** Red glow colour (rgb). */
  glowRgb?: string;
}> = ({ stops, fps = 30, until, glowRgb = "217, 32, 46" }) => {
  const f = useCurrentFrame();
  if (until !== undefined && f >= until) return null;
  const list = expand(stops);
  const g = geometryOf(list, f, fps);
  const g0 = geometryOf(list, f - 1, fps);
  // motion: speed becomes blur, the reference's stretch smears along its travel
  const speed = Math.hypot(g.x - g0.x, g.y - g0.y) + Math.abs(g.w - g0.w) * 0.5 + Math.abs(g.h - g0.h) * 0.5;
  const blur = Math.min(6, speed * 0.05);

  // the stop whose content shows, and the one fading out under it
  let cur = 0;
  list.forEach((s, i) => { if (f >= s.at) cur = i; });
  const s = list[cur];
  const real = s.real >= 0 ? stops[s.real] : undefined;
  const prevReal = [...list.slice(0, cur)].reverse().find((x) => x.real >= 0 && x.content);
  const localIn = f - s.contentAt;
  // the first stop is already there on frame 0 (a film never opens on an empty frame)
  const inK = real?.content ? (cur === 0 ? 1 : interpolate(localIn, [0, 8], [0, 1], clamp)) : 0;
  const outK = prevReal ? interpolate(f - list[cur].at, [0, 5], [1, 0], clamp) : 0;
  // on the way to a line the box keeps its own fill and only turns light as it gets thin, so no big light box ever shows
  const isLine = s.real < 0;
  const fill = isLine ? (list[cur - 1]?.fill ?? MORPH.fill) : (s.fill ?? MORPH.fill);
  const lineK = isLine ? interpolate(g.h, [MORPH.line, MORPH.line + 40], [1, 0], clamp) : 0;
  const glowAmt = (real?.glow ?? 0) * interpolate(localIn, [0, 10], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: g.x - g.w / 2, top: g.y - g.h / 2, width: g.w, height: g.h, borderRadius: g.r,
        background: fill, overflow: "hidden",
        boxShadow: `0 ${18 + 30 * glowAmt}px ${50 + 70 * glowAmt}px rgba(${glowRgb}, ${(0.12 + 0.3 * glowAmt).toFixed(3)}), 0 0 0 1.5px rgba(${glowRgb}, ${(0.18 + 0.35 * glowAmt).toFixed(3)})`,
        filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
        {prevReal && outK > 0 ? <Inner key={`s${prevReal.real}`} stop={stops[prevReal.real]} g={g} local={f - prevReal.contentAt} k={outK} /> : null}
        {real?.content && inK > 0 ? <Inner key={`s${s.real}`} stop={real} g={g} local={localIn} k={inK} /> : null}
        {lineK > 0 ? <div style={{ position: "absolute", inset: 0, background: MORPH.lineFill, opacity: lineK }} /> : null}
      </div>
    </AbsoluteFill>
  );
};
