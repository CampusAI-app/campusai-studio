/**
 * HandleHighlight (2026-11-24, Muse): a phrase or a piece of UI marked the way a design tool marks a selected object:
 * a box with tiny square handles at its four corners. From bemx.studio's RunInfra launch film
 * (instagram.com/reel/DgGtZyFKcLY): on every slide ONE phrase sits in an accent box with corner handles, and each UI
 * fragment on a slide is framed by the same four handles with no fill.
 *
 *  - `fill` set (the accent): a highlight. The box wipes in from the left as `reveal` goes 0 to 1, the handles pop in.
 *  - `fill={null}`: a frame. A hairline in the accent plus the handles, around whatever is inside (a real capture).
 * `reveal` is driven by the film, so it can ease and scrub.
 *
 * Comp view (2026-12-03, Muse, Venkk / AfterMagics' CloudFit B2B wireframes, instagram.com/p/DgfX7L_Ewxk; Jacob: "I love
 * how this looks"). Read frame by frame: the finished film played with the After Effects scaffolding left on. Every layer
 * wears its full transform box (eight small squares, corners and edge midpoints, mostly no hairline), an anchor-point
 * crosshair at its centre, the selected layer in a second colour (blue box and handles over red), and the comp frame
 * itself shows eight red ticks on its edges. Pale warm canvas, real photos and real UI, hard cuts about every 0.5 to 2 s,
 * a word's letters parting to the edges as cards rise in the gap. Use `handles="transform"` (with `anchor`) on each layer
 * and `CompFrame` round the whole shot. Proof ProofCompView-9x16 (src/trials/muse-1203-proofs.tsx).
 */
import React from "react";

export type HandleHighlightProps = {
  reveal?: number;
  fill?: string | null;
  /** Text colour inside a filled box. */
  ink?: string;
  /** Handle colour, and the frame's hairline. */
  handle?: string;
  handleSize?: number;
  /** Inner padding, [vertical, horizontal] px. */
  pad?: [number, number];
  /** How far the handles sit outside the box corner, px. */
  offset?: number;
  /** "corners" (default, the RunInfra look) or "transform": eight handles, corners plus edge midpoints (the comp view). */
  handles?: "corners" | "transform";
  /** Draw the anchor-point crosshair at the centre (comp view). */
  anchor?: boolean;
  /** Hairline opacity for a frame (fill null). The comp view mostly shows handles only: pass 0, or 1 for the selected layer. */
  line?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/** The comp view's selected-layer blue and its default red. */
export const COMP_RED = "#E0353B";
export const COMP_BLUE = "#4F6BEF";

/** The anchor-point mark After Effects draws at a layer's centre: a small ring with a cross through it. */
const AnchorMark: React.FC<{ color: string; size: number; scale: number }> = ({ color, size, scale }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%,-50%) scale(${scale})`, overflow: "visible" }}>
    <circle cx={10} cy={10} r={5} fill="none" stroke={color} strokeWidth={1.4} />
    <path d="M10 0V20M0 10H20" stroke={color} strokeWidth={1.4} />
  </svg>
);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const HandleHighlight: React.FC<HandleHighlightProps> = ({
  reveal = 1,
  fill = "#D9202E",
  ink = "#FFFFFF",
  handle = "#D9202E",
  handleSize = 11,
  pad = [4, 14],
  offset = 3,
  handles = "corners",
  anchor = false,
  line = 0.55,
  style,
  children,
}) => {
  const r = clamp01(reveal);
  const box = clamp01(r / 0.75); // the fill wipes over the first three quarters
  const pop = clamp01((r - 0.45) / 0.55); // handles land at the end
  const popScale = pop === 0 ? 0 : 0.4 + 0.6 * pop + Math.sin(pop * Math.PI) * 0.25;
  const corners: [string, string][] = [["0%", "0%"], ["100%", "0%"], ["100%", "100%"], ["0%", "100%"]];
  if (handles === "transform") corners.push(["50%", "0%"], ["100%", "50%"], ["50%", "100%"], ["0%", "50%"]);
  const nudge = (v: string) => (v === "0%" ? -offset : v === "100%" ? offset : 0);
  return (
    <span style={{ position: "relative", display: "inline-block", padding: `${pad[0]}px ${pad[1]}px`, color: fill ? ink : undefined, ...style }}>
      {fill ? (
        <span style={{ position: "absolute", inset: 0, background: fill, clipPath: `inset(0 ${(1 - box) * 100}% 0 0)` }} />
      ) : (
        <span style={{ position: "absolute", inset: 0, border: `1.5px solid ${handle}`, opacity: line * box }} />
      )}
      <span style={{ position: "relative" }}>{children}</span>
      {anchor ? <AnchorMark color="rgba(40,40,40,0.75)" size={handleSize * 1.7} scale={popScale} /> : null}
      {corners.map(([x, y], i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: `calc(${x} + ${nudge(x)}px)`,
            top: `calc(${y} + ${nudge(y)}px)`,
            width: handleSize,
            height: handleSize,
            background: handle,
            outline: "1.5px solid rgba(255,255,255,0.9)",
            transform: `translate(-50%,-50%) scale(${popScale})`,
          }}
        />
      ))}
    </span>
  );
};

/**
 * CompFrame (comp view): the whole shot as the comp itself, a pale warm canvas with the comp's own eight red ticks on its
 * edges (corners and midpoints). Put the layers inside; give each one `HandleHighlight handles="transform" fill={null}`.
 */
export const CompFrame: React.FC<{ ground?: string; tick?: string; tickSize?: number; children?: React.ReactNode }> = ({
  ground = "#EFEEEA",
  tick = COMP_RED,
  tickSize = 12,
  children,
}) => {
  const spots: [string, string][] = [["0%", "0%"], ["50%", "0%"], ["100%", "0%"], ["100%", "50%"], ["100%", "100%"], ["50%", "100%"], ["0%", "100%"], ["0%", "50%"]];
  return (
    <div style={{ position: "absolute", inset: 0, background: ground, overflow: "hidden" }}>
      {children}
      {spots.map(([x, y], i) => (
        <span key={i} style={{ position: "absolute", left: x, top: y, width: tickSize, height: tickSize, background: tick, transform: "translate(-50%,-50%)" }} />
      ))}
    </div>
  );
};
