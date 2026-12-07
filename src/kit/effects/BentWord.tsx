/**
 * Bent word (2026-12-07, from @johnbucog_'s TikTok, tiktok.com/@johnbucog_/video/7712539563553541397, 7.4 to 9.4 s;
 * Jacob: "I love this caption and animation and movement style"). Measured frame by frame by Lucius; our own build. The
 * note it answers: `skill/lanes/talking-heads.md`, "The type is the edit".
 *
 * What the original does: over a warm, dark shot of him lying on a rug with his phone, the key phrase ("know exactly")
 * sits in red heavy lowercase bent along a gentle wave, every letter tilted to the curve and each a little bigger or
 * smaller than the next, with small white light words ("and I", "where", "went, it") floating round it at different
 * angles. The words arrive one per spoken beat, 0.2 to 0.3 s apart, each with a small pop and a little overshoot, and
 * the whole group drifts slowly with the shot.
 *
 * Ours: each word is placed by hand (`x`, `y` frame px of its centre, `rotate` deg). A key word is laid letter by letter
 * on a sine wave (`amp` px, `wave` px wavelength, `phase` rad): each letter sits on the curve, tilts to its slope and
 * takes a fixed size wobble (seeded, so a re-render is identical). A word pops in on its first frame from 60% with a
 * spring that overshoots about 8% and settles in about 8 frames, its opacity up in 2 frames. The group drifts (`drift`:
 * px and deg per second, scale growth per second) and the footage under it pushes in slowly and can be dimmed (`dim`,
 * 0 to 1) so white words read on a pale wall.
 *
 * Props: `words` ({ text, at in seconds, key?, x, y, rotate?, size?, amp?, wave?, phase? }), `bg` ({ clip | still under
 * public/, from? seconds, rate? }), `color` (key words; default CampusAI red from kit/brand), `joinColor` (default
 * white), `keySize` (default 215 px), `joinSize` (default 72 px), `dim`, `push` (footage scale growth per second),
 * `drift`. Faces: Archivo Black for the key words (a heavy wide grotesk like the original's), Inter 500 for the joining
 * words (from the kit).
 *
 *   <BentWord bg={{ clip: "thanksgiving-reel/IMG_6963.mp4" }} dim={0.5} words={[
 *     { text: "and I", at: 0.3, x: 300, y: 1290, rotate: -4 },
 *     { text: "know", at: 0.55, key: true, x: 420, y: 1430, rotate: -7 }, ...]} />
 *
 * Proof: src/trials/proof-kinetic-1207.tsx (BentWord-Proof-9x16, own entry file).
 */
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadArchivoBlack } from "@remotion/google-fonts/ArchivoBlack";
import { brand } from "../brand";
import { INTER } from "../parts";
import { measureLine } from "./DeskFlow";

const { fontFamily: ARCHIVO_BLACK } = loadArchivoBlack("normal", { weights: ["400"], subsets: ["latin"] });
const RED = brand("campusai").color.accent;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type BentWordItem = {
  text: string;
  /** Seconds from the start of the part. */
  at: number;
  /** A key word: red, heavy, bent on the wave. */
  key?: boolean;
  /** Centre of the word, frame px. */
  x: number;
  y: number;
  rotate?: number;
  /** Size multiplier on keySize / joinSize. */
  size?: number;
  /** Wave height (px), wavelength (px) and phase (rad) for a key word. */
  amp?: number;
  wave?: number;
  phase?: number;
};

export type BentWordProps = {
  words: BentWordItem[];
  bg?: { clip?: string; still?: string; from?: number; rate?: number };
  color?: string;
  joinColor?: string;
  keySize?: number;
  joinSize?: number;
  dim?: number;
  push?: number;
  drift?: { x?: number; y?: number; rotate?: number; scale?: number };
  ground?: string;
};

// a fixed wobble per letter, so each letter is a little bigger or smaller than the last (seeded, never random)
const wobble = (i: number, seed: number) => {
  const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1; // -1 to 1
};

const Bent: React.FC<{ item: BentWordItem; size: number; color: string; seed: number }> = ({ item, size, color, seed }) => {
  const amp = item.amp ?? size * 0.2;
  const wave = item.wave ?? size * 3.2;
  const phase = item.phase ?? 0;
  const letters = [...item.text];
  // lay the letters out at their own sizes, tight, then centre the run on 0
  let x = 0;
  const placed = letters.map((ch, i) => {
    const s = size * (1 + 0.15 * wobble(i, seed));
    const w = ch === " " ? size * 0.28 : measureLine(ch, `400 ${s}px ${ARCHIVO_BLACK}`) * 0.9;
    const cx = x + w / 2;
    x += w;
    return { ch, s, cx };
  });
  const total = x;
  return (
    <>
      {placed.map(({ ch, s, cx }, i) => {
        const u = cx - total / 2;
        const th = (2 * Math.PI * u) / wave + phase;
        const y = -amp * Math.sin(th);
        const slope = (-amp * 2 * Math.PI * Math.cos(th)) / wave;
        const tilt = (Math.atan(slope) * 180) / Math.PI;
        return (
          <span key={i} style={{ position: "absolute", left: u, top: y, fontFamily: ARCHIVO_BLACK, fontWeight: 400, fontSize: s, lineHeight: 1, color,
            whiteSpace: "pre", transformOrigin: "50% 72%", transform: `translate(-50%, -72%) rotate(${tilt.toFixed(2)}deg)` }}>
            {ch}
          </span>
        );
      })}
    </>
  );
};

export const BentWord: React.FC<BentWordProps> = ({
  words, bg, color = RED, joinColor = "#FFFFFF", keySize = 215, joinSize = 72, dim = 0, push = 0.025, drift = {}, ground = "#0b0708",
}) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps;
  const { x: dx = -12, y: dy = -10, rotate: dr = -0.5, scale: ds = 0.02 } = drift;

  const fill: React.CSSProperties = { position: "absolute", inset: 0, width: W, height: H, objectFit: "cover" };
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: ground }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${(1.02 + push * t).toFixed(4)})`, filter: dim > 0 ? `brightness(${(1 - dim).toFixed(3)}) saturate(1.1) sepia(0.12)` : undefined }}>
        {bg?.clip ? (
          <OffthreadVideo src={staticFile(bg.clip)} startFrom={Math.round((bg.from ?? 0) * fps)} playbackRate={bg.rate ?? 1} muted style={fill} />
        ) : bg?.still ? (
          <Img src={staticFile(bg.still)} style={fill} />
        ) : null}
      </div>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 60%", transform: `translate(${(dx * t).toFixed(2)}px, ${(dy * t).toFixed(2)}px) rotate(${(dr * t).toFixed(3)}deg) scale(${(1 + ds * t).toFixed(4)})` }}>
        {words.map((w, i) => {
          const local = f - w.at * fps;
          if (local < 0) return null;
          // motion: a small pop, 60% to an overshoot of about 8%, settled in about 8 frames
          const pop = spring({ frame: local, fps, config: { damping: 11, stiffness: 260, mass: 0.55 } });
          const scale = 0.6 + 0.4 * pop;
          const opacity = interpolate(local, [0, 2], [0, 1], clamp);
          const size = (w.key ? keySize : joinSize) * (w.size ?? 1);
          return (
            <div key={i} style={{ position: "absolute", left: w.x, top: w.y, width: 0, height: 0, opacity, transform: `rotate(${w.rotate ?? 0}deg) scale(${scale.toFixed(4)})` }}>
              {w.key ? (
                <Bent item={w} size={size} color={color} seed={i + 1} />
              ) : (
                <span style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -50%)", whiteSpace: "pre", fontFamily: INTER, fontWeight: 500,
                  fontSize: size, lineHeight: 1, letterSpacing: `${-0.02 * size}px`, color: joinColor, textShadow: "0 2px 14px rgba(0, 0, 0, 0.35)" }}>
                  {w.text}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
