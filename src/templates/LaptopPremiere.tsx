/**
 * Template: Laptop premiere (2026-12-07), from the evy.io laptop reel Jacob sent through Muse ("almost exactly").
 *
 * The look: ONE phone shot of a real laptop on a desk in a purple LED room (kit LaptopRoom, `led` preset). A launch film
 * plays full screen on the glass at its own speed, with its own sound. A white caption box with one black line sits
 * above the laptop the whole time and never moves. The first 1.6 s are handheld: the phone starts low and close on the
 * keyboard, lifts and pulls back into the locked pose with a shake that dies out, and the screen wakes at about 1.1 s
 * as if a key was pressed (no hand is drawn). From 1.6 s to the end the shot is locked off, with only a phone's
 * micro-drift (under 3 px).
 *
 * Everything about one film is a prop, so a new film is a new JSON file: see `laptop-premiere.example.json` and
 * `LaptopPremiereProps` below. Times are plain seconds, never frames.
 *
 * The truest version is real phone footage of a real MacBook playing our film (skill/lanes/product-films.md,
 * "Laptop premiere", has the shoot note). This is the code-drawn stand-in.
 *
 * Render: three.js, so `--gl=angle`. The studio's public/ folder is huge on Jacob's Mac: render with the Node API and
 * `symlinkPublicDir: true` there (a plain `npx remotion render` copies public/ first). The entry file says how.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Freeze, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { getVideoMetadata } from "@remotion/media-utils";
import { loadFont } from "@remotion/google-fonts/BarlowCondensed";
import { LaptopRoom } from "../kit/pass/stage/LaptopRoom";
import type { CamKey, Vec3 } from "../four/real-laptop";

/* ================================================================== the props (what a teammate fills in) */

/** What plays on the glass. A video (with its own sound) or a frame sequence. Paths under public/. */
export type PremiereFilm = {
  /** A video file under public/ ("laptop-premiere/our-film.mp4"). Give this or `frames`. */
  video?: string;
  /** A frame sequence under public/, in order. Give this or `video`. */
  frames?: string[];
  /** Frames per second of `frames`. Default 30. */
  framesFps?: number;
  /** Seconds into the film where playback starts. Default 0. */
  from?: number;
  /** Seconds of the film to play. Default: to the end of the film. The last frame holds after it ends. */
  length?: number;
  /** When the film starts on the glass, seconds from the start of the reel. Default 1.1 with the opening (the
   *  moment the key is pressed), 0 without it. Before it the screen is on but dark. */
  at?: number;
  /** "contain" (default): the whole film, with black bands if its shape differs from the screen, as a real laptop
   *  playing a 16:9 film full screen shows. "cover": fills the glass and crops the overflow. */
  fit?: "contain" | "cover";
  /** Loudness of the film's own sound, 1 as recorded, 0 for silent. Default 1. */
  volume?: number;
};

export type LaptopPremiereProps = {
  film: PremiereFilm;
  /** The caption box above the laptop: one line, white box, black type. It never animates. */
  pill: { text: string; show?: boolean };
  /** The handheld settle at the start (0 to 1.6 s). Default true. */
  opening?: boolean;
  /** A voiceover laid over the reel. Skipped if the file is not on this computer. */
  narration?: { src: string; at?: number; volume?: number } | null;
  /** A music bed. Skipped if the file is not on this computer. `from`: seconds into the track. */
  music?: { src: string; from?: number; volume?: number } | null;
  /** The reel's length in seconds. Default: the film's end plus 0.6 s. */
  length?: number;
  /** Filled in by the template itself (calculateMetadata): the film's length and the optional files that are missing.
   *  Leave both out of the JSON. */
  filmSeconds?: number;
  missing?: string[];
};

/* ================================================================== constants of the look */

export const LP_FPS = 30;
export const LP_W = 1080;
export const LP_H = 1920;
export const LP45_H = 1350;

const barlow = loadFont("normal", { weights: ["600"], subsets: ["latin"] });

/** The locked pose, fitted to the reel (strip at 3.0 s and 48.3 s): glass 2% from each side, its top at 27% of the
 *  frame, the hinge at 62%, the keys from 64% to 77%, the palm rest running off the bottom. A phone's wide lens. */
type Layout = { pose: Omit<CamKey, "at">; pillY: number; pillSize: number };
const L916: Layout = { pose: { pos: [0, 31.63, 30.2], target: [0, 14.87, -2.68], fov: 65.83 }, pillY: 0.2, pillSize: 62 };
/** 4:5, the same lens cropped: glass top at 16%, the caption above it. */
const L45: Layout = { pose: { pos: [0, 19.43, 32.99], target: [0, 7.32, -16.39], fov: 48.4 }, pillY: 0.085, pillSize: 56 };

const OPEN_END = 1.6; // the handheld part, seconds
const SETTLE = 1.35; // the lift and pull back lands here, then only the shake finishes
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const norm = (p: string) => p.replace(/^\/+/, "");
const isUrl = (p: string) => /^(https?:|data:|blob:)/.test(p);
const src = (p: string) => (isUrl(p) ? p : staticFile(norm(p)));

/* ================================================================== timing from the props */

const filmAt = (p: LaptopPremiereProps) => p.film.at ?? ((p.opening ?? true) ? 1.1 : 0);
const filmLen = (p: LaptopPremiereProps) => {
  const total = p.film.frames ? p.film.frames.length / (p.film.framesFps ?? 30) : (p.filmSeconds ?? 10);
  return Math.max(0.1, Math.min(p.film.length ?? Infinity, total - (p.film.from ?? 0)));
};
const totalOf = (p: LaptopPremiereProps) => p.length ?? filmAt(p) + filmLen(p) + 0.6;
export const laptopPremiereFrames = (p: LaptopPremiereProps) => Math.max(1, Math.round(totalOf(p) * LP_FPS));

const probe = async (path: string) => {
  if (isUrl(path)) return true;
  try {
    return (await fetch(staticFile(norm(path)), { method: "HEAD" })).ok;
  } catch {
    return false;
  }
};

/** Works out the length, and checks every file first. The film is required: if it is missing the render stops and
 *  says so. Narration and music are optional and go silent when missing. */
export const calculateLaptopPremiereMetadata: CalculateMetadataFunction<LaptopPremiereProps> = async ({ props }) => {
  const f = props.film;
  if (!f.video && !f.frames?.length) throw new Error("LaptopPremiere: give the film as `video` (a file under public/) or `frames` (a list of images under public/).");
  const required = f.video ? [f.video] : [f.frames![0], f.frames![f.frames!.length - 1]];
  const ok = await Promise.all(required.map(probe));
  const lost = required.filter((_, i) => !ok[i]);
  if (lost.length) throw new Error(`LaptopPremiere: the film is not in the studio's public/ folder: ${lost.join(", ")}. Put it at public/<that path>, then check the path in your JSON.`);
  let filmSeconds = props.filmSeconds;
  if (f.video && filmSeconds === undefined) {
    try {
      filmSeconds = (await getVideoMetadata(src(f.video))).durationInSeconds;
    } catch {
      filmSeconds = f.length !== undefined ? (f.from ?? 0) + f.length : 10;
    }
  }
  const optional = [props.narration?.src, props.music?.src].filter((s): s is string => !!s).map(norm);
  const optOk = await Promise.all(optional.map(probe));
  const next = { ...props, filmSeconds, missing: optional.filter((_, i) => !optOk[i]) };
  return { durationInFrames: laptopPremiereFrames(next), fps: LP_FPS, props: next };
};

/* ================================================================== the camera */

const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** A smooth wobble made of three sines that never line up, so it never reads as a loop. */
const wob = (t: number, seed: number, hz: number) =>
  Math.sin(t * hz * 6.283 + seed) * 0.55 + Math.sin(t * hz * 2.31 * 6.283 + seed * 1.7) * 0.3 + Math.sin(t * hz * 4.13 * 6.283 + seed * 2.9) * 0.15;

/** The pose this frame, and the camera's roll in degrees (a phone held in a hand tilts; LaptopRoom has no roll, so
 *  the roll is turned on the whole picture). */
const camAt = (t: number, lay: Layout, opening: boolean): { cam: Omit<CamKey, "at">; roll: number } => {
  const lock = lay.pose;
  let pos = lock.pos, target = lock.target, roll = 0;
  if (opening && t < OPEN_END) {
    // Start: low and close over the keyboard, a little off to the left, aimed lower on the lid.
    const off: Vec3 = [lock.pos[0] - lock.target[0], lock.pos[1] - lock.target[1], lock.pos[2] - lock.target[2]];
    const startPos = add(add(lock.target, off, 0.68), [-3.0, -8.5, 1.5]);
    const startTarget = add(lock.target, [2.2, -6.5, 1.0]);
    const p = Easing.bezier(0.3, 0.02, 0.18, 1)(Math.min(1, t / SETTLE));
    pos = lerp(startPos, lock.pos, p);
    target = lerp(startTarget, lock.target, p);
    // The hand's shake: strongest while the phone is moving, gone by 1.6 s.
    const a = Math.pow(1 - Math.min(1, t / OPEN_END), 1.6);
    pos = add(pos, [wob(t, 1.1, 1.7) * 0.55 * a, wob(t, 2.3, 1.3) * 0.45 * a, wob(t, 4.2, 1.1) * 0.3 * a]);
    target = add(target, [wob(t, 5.1, 1.9) * 0.45 * a, wob(t, 0.7, 1.5) * 0.4 * a, 0]);
    roll = -2.4 * (1 - p) + wob(t, 3.3, 1.2) * 0.9 * a;
  }
  // The phone's micro-drift, always on: about 2 px, so the shot breathes without moving.
  const d = 0.045;
  pos = add(pos, [Math.sin(t * 0.71 + 0.4) * d, Math.sin(t * 0.53 + 1.9) * d, 0]);
  target = add(target, [Math.sin(t * 0.61 + 2.2) * d, Math.sin(t * 0.47 + 0.3) * d, 0]);
  return { cam: { pos, target, fov: lock.fov }, roll };
};

/* ================================================================== the screen */

/** The film on the glass. Before `at` the screen is on but dark; after the film ends its last frame holds. */
const Screen: React.FC<{ p: LaptopPremiereProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const at = Math.round(filmAt(p) * LP_FPS);
  const len = Math.max(1, Math.round(filmLen(p) * LP_FPS));
  const from = Math.round((p.film.from ?? 0) * LP_FPS);
  const fit = p.film.fit ?? "contain";
  const media: React.CSSProperties = { width: "100%", height: "100%", objectFit: fit, display: "block" };
  let body: React.ReactNode = null;
  if (f >= at) {
    if (p.film.video) {
      body = (
        <Freeze frame={at + len - 1} active={f >= at + len}>
          <Sequence from={at} layout="none">
            <OffthreadVideo src={src(p.film.video)} trimBefore={from || undefined} muted style={media} />
          </Sequence>
        </Freeze>
      );
    } else if (p.film.frames) {
      const ffps = p.film.framesFps ?? 30;
      const i = Math.min(p.film.frames.length - 1, Math.floor(((Math.min(f, at + len - 1) - at) / LP_FPS + (p.film.from ?? 0)) * ffps));
      body = <Img src={src(p.film.frames[Math.max(0, i)])} style={media} />;
    }
  }
  return (
    <div style={{ position: "absolute", inset: 0, background: f >= at ? "#000" : "linear-gradient(180deg, #14151d 0%, #0d0e14 100%)" }}>
      {body}
    </div>
  );
};

/* ================================================================== the caption box */

const Pill: React.FC<{ text: string; lay: Layout; W: number; H: number }> = ({ text, lay, W, H }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: lay.pillY * H, display: "flex", justifyContent: "center", transform: "translateY(-50%)" }}>
    <div
      style={{
        background: "#fcfcfc",
        color: "#0d0d0f",
        fontFamily: barlow.fontFamily,
        fontWeight: 600,
        fontSize: lay.pillSize,
        lineHeight: 1,
        letterSpacing: "-0.005em",
        padding: `${Math.round(lay.pillSize * 0.33)}px ${Math.round(lay.pillSize * 0.42)}px`,
        borderRadius: Math.round(lay.pillSize * 0.2),
        whiteSpace: "nowrap",
        boxShadow: "0 2px 10px rgba(30, 0, 60, 0.18)",
      }}
    >
      {text}
    </div>
  </div>
);

/* ================================================================== sound */

const Sound: React.FC<{ p: LaptopPremiereProps }> = ({ p }) => {
  const missing = new Set(p.missing ?? []);
  const has = (s?: string) => !!s && !missing.has(norm(s));
  const at = Math.round(filmAt(p) * LP_FPS);
  const len = Math.max(1, Math.round(filmLen(p) * LP_FPS));
  const from = Math.round((p.film.from ?? 0) * LP_FPS);
  const vol = p.film.volume ?? 1;
  return (
    <>
      {p.film.video && vol > 0 ? (
        <Sequence from={at} durationInFrames={len} layout="none">
          {/* a short fade at the cut so the first and last sample never click */}
          <Audio src={src(p.film.video)} trimBefore={from || undefined} volume={(f) => vol * interpolate(f, [0, 3, len - 6, len], [0, 1, 1, 0], clamp)} />
        </Sequence>
      ) : null}
      {p.narration && has(p.narration.src) ? (
        <Sequence from={Math.round((p.narration.at ?? 0) * LP_FPS)} layout="none">
          <Audio src={src(p.narration.src)} volume={p.narration.volume ?? 1} />
        </Sequence>
      ) : null}
      {p.music && has(p.music.src) ? (
        <Audio src={src(p.music.src)} trimBefore={Math.round((p.music.from ?? 0) * LP_FPS) || undefined} volume={p.music.volume ?? 0.3} />
      ) : null}
    </>
  );
};

/* ================================================================== the reel */

export const LaptopPremiere: React.FC<LaptopPremiereProps> = (p) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const lay = H === LP45_H ? L45 : L916;
  const t = f / LP_FPS;
  const opening = p.opening ?? true;
  const { cam, roll } = camAt(t, lay, opening);
  // The screen wakes at the key press: its light on the desk and its halo come up with the film.
  const at = filmAt(p);
  const wake = at <= 0 ? 1 : interpolate(t, [at - 0.02, at + 0.2], [0.3, 1], { ...clamp, easing: Easing.bezier(0.2, 0, 0, 1) });
  // Cover the corners while the picture is rolled: the smallest scale that keeps the frame full.
  const r = (Math.abs(roll) * Math.PI) / 180;
  const cover = Math.cos(r) + Math.max(W / H, H / W) * Math.sin(r);
  return (
    <AbsoluteFill style={{ background: "#1b0438", overflow: "hidden" }}>
      <AbsoluteFill style={roll !== 0 ? { transform: `rotate(${roll.toFixed(3)}deg) scale(${cover.toFixed(4)})` } : undefined}>
        <LaptopRoom
          screen={{ node: <Screen p={p} /> }}
          preset="led"
          camera={cam}
          lid={1}
          light={{ spill: { color: [0.82, 0.84, 1.0], power: 70 * wake }, bloom: 0.14 * wake }}
        />
      </AbsoluteFill>
      {(p.pill.show ?? true) && p.pill.text ? <Pill text={p.pill.text} lay={lay} W={W} H={H} /> : null}
      <Sound p={p} />
    </AbsoluteFill>
  );
};
