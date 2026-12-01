/**
 * Sound stack (2026-12-01, from MCvisuals' Granola sound-design timeline, Muse send 5c00581c; Jacob: "I love this"). Read
 * frame by frame (Lucius's watch notes, every 0.4 s, plus one full-size frame of the timeline at 4 s).
 *
 * What the timeline shows: under an 11 s ad, about nine sound lanes plus one music lane, three to five clips sounding at
 * any moment, two to four new sounds a second. Every visible motion gets its own small STACK, not one sound: a swell or
 * whoosh whose loudest point lands on the motion (the clip starts early so its peak meets the hit), the hit itself (a tap,
 * pop or click), and often a soft tail (air, sparkle). Clip ends carry short fades. The music lane runs under all of it.
 *
 * SoundStack turns a list of motion cues into those stacks. Each recipe layer names a licensed file, the frame offset its
 * PEAK should land on relative to the cue, and a gain. Peaks are measured from the files (2026-12-01) so a whoosh is
 * placed by its loudest point, not its first sample. SoundTimeline draws the same cues as lanes of clips under a playhead,
 * the reference's proof format, so a film can show its own sound design.
 *
 * Files: `public/sound/sfx/<name>.mp3`, copied from `Content/video-studio/shots/audio/sfx` (Mixkit, free for commercial use,
 * no credit). They are not in the repo (public media is never committed); a teammate copies the same names from Mixkit.
 * Worked example: src/whatitread/WhatItRead.tsx (PostWhatItRead-9x16) and its SoundStack proof.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

/** Where each file is loudest (s) and how long it runs (s), measured 2026-12-01 at 8 kHz, 50 ms windows. */
export const SFX_PEAKS: Record<string, { peak: number; len: number }> = {
  "air-woosh-deep": { peak: 0.45, len: 2.98 },
  "air-woosh-quick": { peak: 0.23, len: 1.51 },
  "bass-hit-short": { peak: 0.07, len: 1.1 },
  "chime-crystal": { peak: 0.17, len: 2.0 },
  "click-like-button": { peak: 0.03, len: 0.53 },
  "data-scan": { peak: 0.3, len: 2.03 },
  "glass-plate-slide": { peak: 0.15, len: 1.13 },
  "key-single-press": { peak: 0, len: 1.21 },
  "light-sweep-magic": { peak: 1.68, len: 4.75 },
  "marker-pen-line": { peak: 0, len: 1.24 },
  "notification-bubble-pop": { peak: 0.03, len: 0.38 },
  "pop-hard-click": { peak: 0, len: 1.17 },
  "pop-soap-bubble": { peak: 0.03, len: 1.14 },
  "sparkle-touch": { peak: 0.53, len: 2.33 },
  "sweep-fast-small": { peak: 0.25, len: 0.78 },
  "switch-tap": { peak: 0, len: 1.11 },
  "swoosh-quick-accent": { peak: 0.07, len: 1.1 },
  "swoosh-quick": { peak: 0.25, len: 0.78 },
  "typing-laptop": { peak: 10.9, len: 19.63 },
};

export type SoundLayer = { file: string; /** frames from the cue to this layer's peak */ at: number; gain: number; /** max frames to play */ max?: number; /** start this many seconds into the file */ from?: number };

/** One stack per kind of motion. Gains are relative; the measured levels of the files differ by up to 25 dB. */
export const SOUND_RECIPES: Record<string, SoundLayer[]> = {
  // a box squashing to a line: a short sweep peaking on the squash, a dry tap as it closes
  squash: [{ file: "sweep-fast-small", at: 0, gain: 0.32 }, { file: "switch-tap", at: 2, gain: 0.45 }],
  // a box opening into its next state: the swell lands on the open, a soft pop, a little air after
  open: [{ file: "swoosh-quick-accent", at: 0, gain: 0.34 }, { file: "pop-soap-bubble", at: 1, gain: 0.28 }, { file: "sparkle-touch", at: 6, gain: 0.5 }],
  // a press: a click on the frame, a tiny key under it
  press: [{ file: "pop-hard-click", at: 0, gain: 0.5 }, { file: "key-single-press", at: -1, gain: 0.35 }],
  // a card landing and settling: a glass slide whose peak meets the landing, a soft click as it stops
  land: [{ file: "glass-plate-slide", at: 0, gain: 0.7 }, { file: "click-like-button", at: 3, gain: 0.6 }],
  // a red outline drawing on
  mark: [{ file: "marker-pen-line", at: 0, gain: 1.0, max: 20 }],
  // typing: a run of real keys, cut to the length of the line
  type: [{ file: "typing-laptop", at: 0, gain: 0.55, from: 2.0 }],
  // the answer streaming in
  stream: [{ file: "data-scan", at: 0, gain: 0.22 }],
  // the payoff line: a deep air pull peaking on the word, a low hit
  hit: [{ file: "air-woosh-deep", at: 0, gain: 0.3 }, { file: "bass-hit-short", at: 0, gain: 0.42 }],
  // the logo: a light sweep that crests as the mark lands, a crystal tap
  logo: [{ file: "light-sweep-magic", at: 0, gain: 0.55 }, { file: "chime-crystal", at: 2, gain: 0.6 }],
  // a quick travel with no landing
  whoosh: [{ file: "air-woosh-quick", at: 0, gain: 0.28 }],
};

export type SoundCue = { at: number; kind: keyof typeof SOUND_RECIPES | string; /** for `type`: frames the typing lasts */ len?: number; gain?: number };

/** Every cue's layers as clips: start frame, frames, file, gain. Shared by the audio and the drawn timeline. */
export const soundClips = (cues: SoundCue[], fps = 30) =>
  cues.flatMap((c) =>
    (SOUND_RECIPES[c.kind] ?? []).map((l) => {
      const m = SFX_PEAKS[l.file] ?? { peak: 0, len: 1 };
      const from = l.from ?? 0;
      const start = Math.round(c.at + l.at - (l.from !== undefined ? 0 : m.peak * fps));
      const full = Math.round((m.len - from) * fps);
      const frames = Math.max(4, Math.min(full, c.len ?? l.max ?? full));
      return { kind: c.kind, file: l.file, start, frames, gain: l.gain * (c.gain ?? 1), from };
    }),
  );

export const SoundStack: React.FC<{ cues: SoundCue[]; on?: boolean; master?: number; dir?: string }> = ({ cues, on = true, master = 1, dir = "sound/sfx" }) => {
  const { fps } = useVideoConfig();
  if (!on) return null;
  return (
    <>
      {soundClips(cues, fps).map((c, i) => (
        <Sequence key={i} from={Math.max(0, c.start)} durationInFrames={c.frames} layout="none">
          <Audio src={staticFile(`${dir}/${c.file}.mp3`)} trimBefore={Math.round((c.from + Math.max(0, -c.start) / fps) * fps)}
            // motion: 3-frame fades on every clip end, as the reference's clips carry
            volume={(f) => master * c.gain * interpolate(f, [0, 2, c.frames - 4, c.frames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
        </Sequence>
      ))}
    </>
  );
};

/** The cues drawn as lanes of clips scrolling under a fixed playhead (the reference's lower half). */
export const SoundTimeline: React.FC<{
  cues: SoundCue[];
  x: number;
  y: number;
  w: number;
  h: number;
  /** Frames shown across the width. */
  span?: number;
  /** Where the playhead sits, 0 to 1 across. */
  head?: number;
  font: string;
  accent?: string;
}> = ({ cues, x, y, w, h, span = 120, head = 0.35, font, accent = "#D9202E" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clips = soundClips(cues, fps);
  // lanes: greedy packing, the first lane free at the clip's start
  const laneEnd: number[] = [];
  const placed = clips.map((c) => {
    let lane = laneEnd.findIndex((e) => e <= c.start);
    if (lane < 0) { lane = laneEnd.length; laneEnd.push(0); }
    laneEnd[lane] = c.start + c.frames;
    return { ...c, lane };
  });
  const lanes = Math.max(1, laneEnd.length) + 1;
  const laneH = h / lanes;
  const pxPerF = w / span;
  const x0 = f - span * head;
  const sounding = placed.filter((c) => f >= c.start && f < c.start + c.frames).length;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", background: "#120c0d", borderRadius: 18,
      boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.06)" }}>
      {placed.map((c, i) => {
        const left = (c.start - x0) * pxPerF;
        const width = c.frames * pxPerF;
        if (left > w || left + width < 0) return null;
        const live = f >= c.start && f < c.start + c.frames;
        const peak = (SFX_PEAKS[c.file]?.peak ?? 0) * fps * pxPerF;
        return (
          <div key={i} style={{ position: "absolute", left, top: c.lane * laneH + 4, width: Math.max(3, width - 2), height: laneH - 8, borderRadius: 6,
            background: live ? "rgba(217,32,46,0.55)" : "rgba(217,32,46,0.22)", boxShadow: `inset 0 0 0 1px rgba(255,120,120,${live ? 0.6 : 0.25})`, overflow: "hidden" }}>
            {/* a drawn envelope: rising to the measured peak, then falling */}
            <svg width={Math.max(3, width - 2)} height={laneH - 8} style={{ position: "absolute", left: 0, top: 0 }}>
              <path d={`M0 ${laneH - 8} L${Math.max(2, peak)} ${(laneH - 8) * 0.22} L${Math.max(3, width - 2)} ${laneH - 8} Z`} fill="rgba(255,200,200,0.35)" />
            </svg>
            <div style={{ position: "absolute", left: 6, top: 2, fontFamily: font, fontSize: Math.min(18, laneH * 0.32), color: "rgba(255,235,235,0.85)", whiteSpace: "nowrap" }}>{c.file}</div>
          </div>
        );
      })}
      {/* the music lane under everything */}
      <div style={{ position: "absolute", left: 0, top: (lanes - 1) * laneH + 4, width: w, height: laneH - 8, background: "rgba(255,255,255,0.07)", borderRadius: 6 }}>
        <div style={{ position: "absolute", left: 8, top: 2, fontFamily: font, fontSize: Math.min(18, laneH * 0.32), color: "rgba(255,255,255,0.5)" }}>music</div>
      </div>
      <div style={{ position: "absolute", left: w * head, top: 0, width: 3, height: h, background: accent, boxShadow: `0 0 12px ${accent}` }} />
      <div style={{ position: "absolute", right: 14, top: 10, fontFamily: font, fontSize: 22, color: "rgba(255,255,255,0.75)" }}>{sounding} sounding</div>
    </div>
  );
};
