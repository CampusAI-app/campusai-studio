/**
 * Launch type (2026-12-01, from Skromatic's Lumen launch video, Muse send cffc8515; Jacob: "I like the fonts and the way
 * things move but not the visuals in there. If we do CampusAI stuff it'll look a lot better"). Read frame by frame
 * (Lucius's watch notes: 0.5 s over all 27.5 s, 0.12 s over the "Product" build and the "well..." snap); our build.
 *
 * The reference's type is a tight neo-grotesk (Muse called it a serif; the frames show a grotesk), medium weight, tracking
 * pulled in about 4%. Three moves, taken without its dot-field visuals:
 *   CoolWord: one word set far bigger than the frame, cropped by the edge it sits on, filled with a hot gradient (red,
 *     orange, gold) that cools to plain ink over ~0.85 s while the word drifts ~3% sideways (2.1 to 2.96 s in the reference).
 *     `snapTo` jumps it to a tight crop of its own end ("Produc" to "ct." at 3.3 s): a cut that reads as a push.
 *   BracketLine: a phrase between thin brackets; the brackets start together around one word and spring apart while the
 *     rest of the phrase fades in on both sides ("[ Growth ]" to "[ Growth isn't the same as understanding ]", 8.5 to 10.5 s).
 *   WordStack: words land one under another, each with a small dot; the newest is ink with a filled dot, the earlier ones
 *     fade to 35% with hollow dots ("Let's / talk / about / your", 0.5 to 2 s, a word every ~0.4 s).
 * Use them for a hook or a payoff line, one per beat, in the film's own colours. Worked example:
 * src/whatitread/WhatItRead.tsx (PostWhatItRead-9x16).
 */
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { loadFont as loadInterTight } from "@remotion/google-fonts/InterTight";

const { fontFamily: INTER_TIGHT } = loadInterTight("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });
export const LAUNCH_TYPE_FONT = INTER_TIGHT;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

export const CoolWord: React.FC<{
  text: string;
  /** Frame it appears (already hot) and starts cooling. */
  at: number;
  /** Left edge and baseline-ish top of the word, canvas px. */
  x: number;
  y: number;
  size: number;
  /** The colour it cools to. */
  ink: string;
  /** The hot gradient it starts in (left to right). */
  hot?: [string, string, string];
  /** Frames to cool. Default 26 (~0.85 s). */
  cool?: number;
  /** Sideways drift over its life, px (negative drifts left). */
  drift?: number;
  life?: number;
  weight?: number;
}> = ({ text, at, x, y, size, ink, hot = ["#D9202E", "#F0642B", "#F2B33D"], cool = 26, drift = -40, life = 60, weight = 500 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const c = interpolate(f, [at, at + cool], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.6, 1) });
  const dx = interpolate(f, [at, at + life], [0, drift], clamp);
  return (
    <div style={{ position: "absolute", left: x + dx, top: y, fontFamily: INTER_TIGHT, fontWeight: weight, fontSize: size, lineHeight: 0.9,
      letterSpacing: "-0.045em", whiteSpace: "nowrap", color: ink,
      backgroundImage: `linear-gradient(90deg, ${hot[0]}, ${hot[1]} 55%, ${hot[2]})`, WebkitBackgroundClip: "text", backgroundClip: "text" }}>
      <span style={{ color: "transparent" }}>{text}</span>
      {/* the ink copy on top, fading in as the gradient cools */}
      <span style={{ position: "absolute", left: 0, top: 0, color: ink, opacity: c }}>{text}</span>
    </div>
  );
};

export const BracketLine: React.FC<{
  /** The whole phrase; `core` is the part the brackets first hug. */
  text: string;
  core: string;
  at: number;
  cx: number;
  y: number;
  size: number;
  ink: string;
  bracket?: string;
  /** Frames the brackets hug the core before opening. Default 8. */
  hold?: number;
}> = ({ text, core, at, cx, y, size, ink, bracket, hold = 8 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const i = text.indexOf(core);
  const before = i >= 0 ? text.slice(0, i) : "";
  const after = i >= 0 ? text.slice(i + core.length) : "";
  const coreIn = interpolate(f, [at, at + 6], [0, 1], { ...clamp, easing: OUT });
  const open = interpolate(f, [at + hold, at + hold + 16], [0, 1], { ...clamp, easing: OUT });
  // each side opens to its own width (about 0.56 em a letter at this weight) while it fades in
  const side = (str: string, align: "right" | "left") => (
    <span style={{ display: "inline-block", maxWidth: open * str.length * size * 0.6, overflow: "hidden", whiteSpace: "pre",
      textAlign: align, direction: align === "right" ? "rtl" : "ltr", opacity: open, verticalAlign: "bottom" }}>
      <span style={{ direction: "ltr", unicodeBidi: "isolate" }}>{str}</span>
    </span>
  );
  const b = bracket ?? ink;
  return (
    <div style={{ position: "absolute", left: cx, top: y, transform: "translateX(-50%)", fontFamily: INTER_TIGHT, fontWeight: 500, fontSize: size,
      letterSpacing: "-0.03em", color: ink, whiteSpace: "nowrap", opacity: coreIn, display: "flex", alignItems: "baseline" }}>
      <span style={{ color: b, fontWeight: 400, marginRight: size * 0.28 }}>[</span>
      {side(before.trimEnd(), "right")}
      <span style={{ whiteSpace: "pre", marginLeft: before.trim() ? size * 0.26 * open : 0, marginRight: after.trim() ? size * 0.26 * open : 0 }}>{core}</span>
      {side(after.trimStart(), "left")}
      <span style={{ color: b, fontWeight: 400, marginLeft: size * 0.28 }}>]</span>
    </div>
  );
};

export const WordStack: React.FC<{
  words: string[];
  /** Frame each word lands. */
  at: number[];
  x: number;
  y: number;
  size: number;
  ink: string;
  dot?: string;
  lineGap?: number;
}> = ({ words, at, x, y, size, ink, dot, lineGap = 1.12 }) => {
  const f = useCurrentFrame();
  let newest = -1;
  at.forEach((a, i) => { if (f >= a) newest = i; });
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: INTER_TIGHT, fontWeight: 500, fontSize: size, letterSpacing: "-0.03em" }}>
      {words.map((w, i) => {
        const k = interpolate(f, [at[i], at[i] + 7], [0, 1], { ...clamp, easing: OUT });
        if (k <= 0) return null;
        const active = i === newest;
        const fade = active ? 1 : interpolate(f, [at[i + 1] ?? 1e9, (at[i + 1] ?? 1e9) + 6], [1, 0.35], clamp);
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: i * size * lineGap, display: "flex", alignItems: "center", gap: size * 0.35,
            opacity: k * fade, transform: `translateY(${((1 - k) * size * 0.4).toFixed(1)}px)`, color: ink, whiteSpace: "nowrap" }}>
            <span style={{ width: size * 0.22, height: size * 0.22, borderRadius: "50%", boxSizing: "border-box",
              border: `${Math.max(2, size * 0.035)}px solid ${dot ?? ink}`, background: active ? dot ?? ink : "transparent" }} />
            {w}
          </div>
        );
      })}
    </div>
  );
};
