/**
 * Track in (2026-11-27, from XZE Creative's "Spotify 2.0" desk film, Muse Nov 27; Jacob: "I love this as inspo"). Read
 * frame by frame (Lucius's watch notes: 6.0 to 7.5 s and 8.0 to 9.4 s); our own build.
 *
 * A short line that arrives spread wide and pulls together: each word fades in out of a light blur with its letters far
 * apart (about 0.6 em) and closes to normal spacing, the words landing one after another, the key words in the brand
 * colour. The reference used it for its payoff lines ("See what your [faces] are playing.", "And react to it",
 * "In real-time"), one line on black at a time, and shrank the last one before the logo. `shrinkAt` does that: the line
 * eases to `shrinkTo` of its size and fades as the next beat comes.
 *
 * Smooth by construction (2026-12-03, Jacob: "the way the texts come in here is not smooth"). The first build let the
 * browser lay the line out, so each arriving word took its full width in one frame and the whole line jumped to
 * re-centre, and the closing letter spacing nudged it every frame. Now every word is placed by hand, side by side at
 * its own current width (never overlapping), and only the line's centring eases in over `grow` frames per word, so
 * the line glides to its new centre.
 *
 * Words are split on spaces; mark a key word with a leading `*` ("See what's *left"). A picture can stand in for a word,
 * written "[name]" with the node in `chips` (the reference's avatar stack). `f` is the current frame.
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { measureLine } from "./DeskFlow";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CLOSE = Easing.bezier(0.22, 1, 0.36, 1);
const GROW = Easing.bezier(0.45, 0, 0.25, 1); // eases in AND out, so the line never kicks when a word arrives

export const TrackIn: React.FC<{
  f: number;
  at: number;
  text: string;
  font: string;
  size: number;
  weight?: number;
  ink?: string;
  accent?: string;
  /** Frames between one word and the next. */
  stagger?: number;
  /** Frames for a word to close up. */
  close?: number;
  /** Frames for a word's room to open in the line. */
  grow?: number;
  /** Start of the shrink-and-fade out, if any. */
  shrinkAt?: number;
  shrinkTo?: number;
  style?: React.CSSProperties;
  /** Inline pictures standing in for a word, written in the text as "[name]". */
  chips?: Record<string, React.ReactNode>;
  /** Width of a chip, px. Default 1.5 x size. */
  chipWidth?: number;
}> = ({ f, at, text, font, size, weight = 600, ink = "#f4f1ee", accent = "#e0313d", stagger = 5, close = 22, grow = 18, shrinkAt, shrinkTo = 0.62, style, chips = {}, chipWidth }) => {
  if (f < at) return null;
  const words = text.split(" ");
  const out = shrinkAt === undefined ? 0 : interpolate(f, [shrinkAt, shrinkAt + 16], [0, 1], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const scale = 1 - (1 - shrinkTo) * out;
  const fade = shrinkAt === undefined ? 1 : interpolate(f, [shrinkAt + 8, shrinkAt + 18], [1, 0], clamp);
  const gap = size * 0.26;
  const fontCss = `${weight} ${size}px ${font}`;
  const cw = chipWidth ?? size * 1.5;
  const lineH = size * 1.2;

  // lay the line out by hand: each word's room = (its width now + a gap) x how far its room has opened
  const items = words.map((w, i) => {
    const a = at + i * stagger;
    const key = w.startsWith("*");
    const word = key ? w.slice(1) : w;
    const chipM = /^\[(\w+)\]$/.exec(w);
    const chip = chipM && chips[chipM[1]] !== undefined ? chips[chipM[1]] : null;
    const t = interpolate(f, [a, a + close], [0, 1], { ...clamp, easing: CLOSE });
    const o = interpolate(f, [a, a + close * 0.6], [0, 1], clamp);
    const e = interpolate(f, [a, a + grow], [0, 1], { ...clamp, easing: GROW });
    const spacing = (0.6 * (1 - t) - 0.01) * size;
    const width = chip ? cw : measureLine(word, fontCss) + word.length * spacing;
    return { i, key, word, chip, t, o, e, spacing, width, room: (width + gap) * e, on: f >= a };
  });
  const live = items.filter((it) => it.on);
  const last = live[live.length - 1];
  // words sit side by side at their full width, so they never overlap; only the line's centring follows the eased
  // rooms, so the whole line glides left as each word opens in
  const total = live.reduce((s, it) => s + it.room, 0) - (last ? gap * last.e : 0);
  let x = -total / 2;

  return (
    <div style={{ position: "relative", width: 0, height: lineH, transform: `scale(${scale})`, opacity: fade, ...style }}>
      {live.map((it) => {
        const left = x;
        x += it.width + gap;
        const blur = (1 - it.o) * size * 0.08;
        if (it.chip) {
          return (
            <div key={it.i} style={{ position: "absolute", left, top: (lineH - size) / 2, width: cw, height: size, display: "flex", alignItems: "center", justifyContent: "center",
              opacity: it.o, transform: `scale(${0.7 + 0.3 * it.t})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
              {it.chip}
            </div>
          );
        }
        return (
          <span key={it.i} style={{ position: "absolute", left, top: 0, lineHeight: `${lineH}px`, whiteSpace: "nowrap", fontFamily: font, fontWeight: weight, fontSize: size,
            color: it.key ? accent : ink, letterSpacing: `${it.spacing}px`, opacity: it.o, filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
            textShadow: it.key ? `0 0 ${size * 0.5}px ${accent}55` : undefined }}>
            {it.word}
          </span>
        );
      })}
    </div>
  );
};
