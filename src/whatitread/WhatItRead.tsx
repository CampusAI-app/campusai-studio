/**
 * PostWhatItRead-9x16 (2026-12-01 Muse pass). A Feature Friday post: a Maryland finance junior asks CampusAI what to do this
 * week to land a summer internship, and before it answers it shows what it checked (this week's career events, then her
 * own goal), then answers that same question with three things, ranked.
 *
 * Made from five sends Jacob loved: Calbby's morph chain (one box that never cuts: question, step, events, step, goal,
 * answer, line), Olaf Klimasz's Zapier Copilot film (the prompt becomes the steps, the run shows its work), Skromatic's
 * Lumen type (the hot word cooling to ink, the bracket that opens, the word stack), MCvisuals' Opal (each card settling one
 * at a time with a glow that blooms after it lands) and MCvisuals' Granola (a stack of sounds on every move).
 * Story, caption and every source: films/what-it-read/brief.md and facts.md. Captures: Dec 1, campusai-demo.
 */
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { INTER } from "../kit/parts";
import { B, Bed, k, OUT, IN, clampX } from "../kit/effects/shared";
import { MorphChain, type MorphStop } from "../kit/effects/MorphChain";
import { CoolWord, BracketLine, WordStack, LAUNCH_TYPE_FONT } from "../kit/effects/LaunchType";
import { Settle } from "../kit/effects/Settle";
import { SoundStack, type SoundCue } from "../kit/effects/SoundStack";
import { ChatRecording } from "../kit/ChatRecording";
import { LogoEnd } from "../kit/LogoMoment";
import { UmdOpen } from "../styles/UmdOpen";

export const WIR = { fps: 30, frames: 765, w: 1080, h: 1920 };
const S = (n: string) => staticFile(`what-it-read/stills/${n}.png`);
const INK = B.color.ink;
const RED = B.color.accent;
const QUESTION = "What should I do this week to land a summer internship?";

// ---------------------------------------------------------------- timeline (frames, 30 fps)
export const T = {
  word: -2, ask: 46, type: 62, send: 138, lift: 146, step1: 150, events: 190, bootcamp: 206, fair: 222, cardsBack: 292,
  step2: 302, goal: 345, goalZoom: 372, mark1: 386, mark2: 404, answer: 440, payoff: 620, bracket: 628, logoLine: 690, logo: 697, bio: 712,
};

// ---------------------------------------------------------------- the real chat recording (2x frames of 1440 x 900 CSS px)
// Recorded with `npm run chat what-it-read` (zoom 2.4). REC.*: where the steps and the answer sit in the 2880 x 1800 frame.
export const REC = {
  step1: 4.7, step2: 5.7, answerFrom: 6.5,
  // the step row (spinner, label, detail) and the answer column with the box under it, in recording px
  stepCrop: { x: 640, y: 660, w: 1440, h: 270 },
  answerCrop: { x: 760, y: 170, w: 1900, h: 1390 },
};

/** A crop of the chat recording, drawn to fill w x h, playing from `from` seconds. */
const RecCrop: React.FC<{ crop: { x: number; y: number; w: number; h: number }; w: number; h: number; from: number; start: number; speed?: number }> = ({ crop, w, h, from, start, speed = 1 }) => {
  const s = w / crop.w;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", width: w, height: h }}>
      <div style={{ position: "absolute", left: -crop.x * s, top: -crop.y * s, width: 2880 * s, height: 1800 * s }}>
        <Sequence from={start} layout="none">
          <ChatRecording src="what-it-read/chat/frames.json" from={from} speed={speed} />
        </Sequence>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- the question box (drawn in the product's own words)
const AskBox: React.FC = () => {
  const f = useCurrentFrame();
  const typed = Math.max(0, Math.min(QUESTION.length, f - T.type));
  // motion: the caret breathes instead of blinking on and off (no one-frame pops)
  const caret = typed < QUESTION.length ? 0.55 + 0.45 * Math.cos((f / 16) * Math.PI * 2) : interpolate(f - T.type - QUESTION.length, [0, 6], [1, 0], clampX);
  const press = interpolate(f, [T.send - 3, T.send, T.send + 4], [1, 0.9, 1], clampX);
  const pull = interpolate(f, [T.send - 6, T.send - 3], [0, 4], clampX); // motion: anticipation, 4 px back before the press
  return (
    <div style={{ position: "absolute", inset: 0, padding: "46px 52px", fontFamily: INTER }}>
      <div style={{ position: "absolute", left: 52, top: 46, fontSize: 62, lineHeight: 1.18, letterSpacing: "-0.02em", color: "rgba(247,239,230,0.42)", fontWeight: 500,
        opacity: interpolate(f, [T.type - 4, T.type], [1, 0], clampX) }}>Ask CampusAI anything...</div>
      {typed === 0 ? null : (
        <div style={{ fontSize: 62, lineHeight: 1.18, color: INK, fontWeight: 500, letterSpacing: "-0.02em", maxWidth: 860 }}>
          {QUESTION.slice(0, typed)}
          <span style={{ display: "inline-block", width: 4, height: 60, marginLeft: 4, marginRight: -8, background: RED, verticalAlign: "-8px", opacity: caret }} />
          {/* the rest of the line is laid out already, unseen, so the box never changes height as it types */}
          <span style={{ color: "transparent" }}>{QUESTION.slice(typed)}</span>
        </div>
      )}
      <div style={{ position: "absolute", right: 34, bottom: 30, width: 96, height: 96, borderRadius: 26, background: typed >= QUESTION.length ? RED : "rgba(255,255,255,0.08)",
        transform: `translateX(${pull}px) scale(${press})`, display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: typed >= QUESTION.length ? `0 0 34px rgba(217, 32, 46, 0.55)` : undefined }}>
        <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 2 11 13" /><path d="M22 2 15 22 11 13 2 9 22 2z" />
        </svg>
      </div>
    </div>
  );
};

/** The pointer that presses send. */
const Pointer: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.send - 24 || f > T.send + 10) return null;
  const m = k(f, T.send - 24, T.send - 2, OUT);
  const x = 1200 - (1200 - 948) * m;
  const y = 1320 - (1320 - 1006) * m;
  const s = interpolate(f, [T.send - 2, T.send, T.send + 4], [1, 0.85, 1], clampX);
  const o = interpolate(f, [T.send + 4, T.send + 10], [1, 0], clampX);
  return (
    <svg width="64" height="64" viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, opacity: o, filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.5))" }}>
      <path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#111" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
};

/** The question, lifted to the top as her own message, kept there so the problem stays on screen to the answer. */
const AskedLine: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.lift) return null;
  const m = k(f, T.lift, T.lift + 16, OUT);
  // the recording shows her question at its own top once the answer opens, so this one steps aside
  const out = k(f, T.answer, T.answer + 8, IN);
  return (
    <div style={{ position: "absolute", right: 60, top: 200 + (1 - m) * 640, maxWidth: 820, padding: "26px 34px", borderRadius: 34,
      background: "rgba(255,255,255,0.09)", fontFamily: INTER, fontWeight: 500, fontSize: 44, lineHeight: 1.22, color: INK,
      letterSpacing: "-0.015em", opacity: m * (1 - out), transform: `scale(${0.9 + 0.1 * m})`, transformOrigin: "100% 0" }}>
      {QUESTION}
    </div>
  );
};

/** A red outline drawing round a row of the goal card (rows in the card's own CSS px). */
const Outline: React.FC<{ at: number; x: number; y: number; w: number; h: number }> = ({ at, x, y, w, h }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = k(f, at, at + 14, OUT);
  const per = 2 * (w + h);
  return (
    <svg style={{ position: "absolute", left: x - 6, top: y - 6, overflow: "visible", opacity: k(f, at, at + 4) }} width={w + 12} height={h + 12}>
      <rect x={3} y={3} width={w + 6} height={h + 6} rx={22} fill="none" stroke={RED} strokeWidth={5}
        strokeDasharray={per + 40} strokeDashoffset={(per + 40) * (1 - p)} style={{ filter: `drop-shadow(0 0 10px ${RED})` }} />
    </svg>
  );
};

// ---------------------------------------------------------------- geometry of the stops
const EV = { w: 1000, h: Math.round((1000 * 258) / 640), y: 640 };
const SMALL = { w: 470, h: Math.round((470 * 258) / 232) };
const GOAL = { w: 1000, h: Math.round((1000 * 568.6875) / 820), y: 980 };
// the three cards in one row under the answer (CSS 640 + 232 + 232 wide, 258 tall), lit as the stream reaches each name
const DOCK_S = 1000 / (640 + 232 + 232 + 24);
const DOCK_H = Math.round(258 * DOCK_S);
const DOCK_Y = 1335;
const DOCK = [
  { src: "ev-evercore", w: Math.round(640 * DOCK_S), x: 40 + (640 * DOCK_S) / 2, at: 470 },
  { src: "ev-bootcamp", w: Math.round(232 * DOCK_S), x: 40 + (640 + 12) * DOCK_S + (232 * DOCK_S) / 2, at: 503 },
  { src: "ev-fair", w: Math.round(232 * DOCK_S), x: 40 + (640 + 12 + 232 + 12) * DOCK_S + (232 * DOCK_S) / 2, at: 533 },
];

// the push-in on the goal card: its left 470 CSS px, from just above "Save 10 target firms" to under "Go to their info sessions"
const ZC = { x: 8, y: 140, w: 480, h: 310 };
const ZOOM = { w: 1000, h: Math.round((1000 * ZC.h) / ZC.w) };
const GoalZoom: React.FC = () => {
  const s = ZOOM.w / ZC.w;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Img src={S("goal-steps")} style={{ position: "absolute", left: -ZC.x * s, top: -ZC.y * s, width: 820 * s, height: 568.6875 * s }} />
      <Outline at={T.mark1} x={(14 - ZC.x) * s} y={(158 - ZC.y) * s} w={460 * s} h={62 * s} />
      <Outline at={T.mark2} x={(14 - ZC.x) * s} y={(372 - ZC.y) * s} w={460 * s} h={62 * s} />
    </div>
  );
};

const STOPS: MorphStop[] = [
  // the hot word: no box of its own, it squashes into the line that opens as the question box
  { at: 0, x: 900, y: 905, w: 1700, h: 270, r: 0, fill: "rgba(0,0,0,0)",
    content: () => <CoolWord text="Internship?" at={T.word} x={0} y={-6} size={300} ink={INK} drift={-110} life={70} /> },
  { at: T.ask, via: "line", x: 540, y: 960, w: 980, h: 420, r: 52, glow: 0.7, content: () => <AskBox /> },
  { at: T.step1, via: "line", x: 540, y: 900, w: 1000, h: 188, r: 94, glow: 0.4,
    content: () => <RecCrop crop={REC.stepCrop} w={1000} h={188} from={REC.step1} start={T.step1 + 8} speed={0.3} /> },
  { at: T.events, x: 540, y: EV.y, w: EV.w, h: EV.h, r: 30, glow: 0.6,
    content: () => <Img src={S("ev-evercore")} style={{ width: EV.w, height: EV.h, display: "block" }} /> },
  { at: T.step2, via: "line", x: 540, y: 900, w: 1000, h: 188, r: 94, glow: 0.4,
    content: () => <RecCrop crop={REC.stepCrop} w={1000} h={188} from={REC.step2} start={T.step2 + 8} speed={0.3} /> },
  { at: T.goal, x: 540, y: GOAL.y, w: GOAL.w, h: GOAL.h, r: 32, glow: 0.6,
    content: () => <Img src={S("goal-steps")} style={{ width: GOAL.w, height: GOAL.h, display: "block" }} /> },
  { at: T.goalZoom, x: 540, y: 960, w: ZOOM.w, h: ZOOM.h, r: 32, glow: 0.5, content: () => <GoalZoom /> },
  { at: T.answer, via: "line", x: 540, y: 800, w: 1040, h: Math.round((1040 * REC.answerCrop.h) / REC.answerCrop.w), r: 36, glow: 0.35,
    content: () => <RecCrop crop={REC.answerCrop} w={1040} h={Math.round((1040 * REC.answerCrop.h) / REC.answerCrop.w)} from={REC.answerFrom} start={T.answer + 9} /> },
  { at: T.payoff, via: "line", x: 540, y: 1080, w: 900, h: 150, r: 75, fill: RED, glow: 1,
    content: () => (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER, fontWeight: 600,
        fontSize: 56, color: "#fff", letterSpacing: "-0.02em" }}>Ask CampusAI anything.</div>
    ) },
  // the last line: the pill squashes to a dot that the logo blooms out of
  { at: T.logoLine, x: 540, y: 900, w: 24, h: 24, r: 12, fill: RED },
];

// ---------------------------------------------------------------- sound: a stack on every move (SoundStack)
const CUES: SoundCue[] = [
  { at: 3, kind: "open", gain: 0.7 }, { at: 9, kind: "whoosh", gain: 0.6 }, { at: 18, kind: "whoosh", gain: 0.6 },
  { at: T.ask, kind: "squash" }, { at: T.ask + 7, kind: "open" },
  { at: T.type, kind: "type", len: QUESTION.length + 2 },
  { at: T.send, kind: "press" }, { at: T.lift, kind: "whoosh" },
  { at: T.step1, kind: "squash" }, { at: T.step1 + 7, kind: "open" }, { at: T.step1 + 10, kind: "stream", gain: 0.8 },
  { at: T.events + 4, kind: "land" }, { at: T.bootcamp + 4, kind: "land" }, { at: T.fair + 4, kind: "land" },
  { at: T.cardsBack, kind: "whoosh" },
  { at: T.step2, kind: "squash" }, { at: T.step2 + 7, kind: "open" }, { at: T.step2 + 10, kind: "stream", gain: 0.8 },
  { at: T.goal + 4, kind: "land" }, { at: T.goalZoom, kind: "whoosh" }, { at: T.mark1, kind: "mark" }, { at: T.mark2, kind: "mark" },
  { at: T.answer, kind: "squash" }, { at: T.answer + 7, kind: "open" }, { at: T.answer + 12, kind: "stream" },
  { at: T.payoff, kind: "squash" }, { at: T.payoff + 7, kind: "open" }, { at: T.bracket + 2, kind: "hit" },
  { at: T.logoLine, kind: "squash" }, { at: T.logo, kind: "logo" },
];
export const WIR_CUES = CUES;

export const WhatItRead: React.FC<{ sound?: boolean }> = ({ sound = true }) => {
  const f = useCurrentFrame();
  const stackOut = k(f, 38, 50, IN);
  const evOut = T.cardsBack;
  return (
    <AbsoluteFill style={{ background: B.color.bgDeep, backgroundImage: B.color.gradient, overflow: "hidden" }}>
      {/* hook: who she is, landing one word at a time over the hot word */}
      <div style={{ opacity: 1 - stackOut, transform: `translateY(${-60 * stackOut}px)` }}>
        <WordStack words={["Junior.", "Finance.", "At Maryland."]} at={[-8, 9, 18]} x={84} y={430} size={72} ink={INK} dot={RED} />
      </div>
      <UmdOpen bigCx={820} bigCy={520} bigH={250} tagCx={540} tagCy={110} tagH={62} outAt={T.payoff} />

      <AskedLine />
      <MorphChain stops={STOPS} until={T.logo + 6} />
      <Pointer />

      {/* the two other events grow out of the Evercore card, one at a time, and go back into it */}
      <Settle at={T.bootcamp} x={540 - 255} y={EV.y + EV.h / 2 + 40 + SMALL.h / 2} w={SMALL.w} h={SMALL.h} radius={28}
        from={{ x: 540 - 150, y: EV.y + EV.h / 2 - 20, scale: 0.3 }} leaveAt={evOut}>
        <Img src={S("ev-bootcamp")} style={{ width: SMALL.w, height: SMALL.h, display: "block" }} />
      </Settle>
      <Settle at={T.fair} x={540 + 255} y={EV.y + EV.h / 2 + 40 + SMALL.h / 2} w={SMALL.w} h={SMALL.h} radius={28}
        from={{ x: 540 + 150, y: EV.y + EV.h / 2 - 20, scale: 0.3 }} leaveAt={evOut + 3}>
        <Img src={S("ev-fair")} style={{ width: SMALL.w, height: SMALL.h, display: "block" }} />
      </Settle>

      {/* everything it read, docked under the answer: each event card settles as the answer names it */}
      {DOCK.map((d) => (
        <Settle key={d.src} at={d.at} x={d.x} y={DOCK_Y} w={d.w} h={DOCK_H} radius={18} glow={0.7} leaveAt={T.payoff - 4}>
          <Img src={S(d.src)} style={{ width: d.w, height: DOCK_H, display: "block" }} />
        </Settle>
      ))}

      {/* payoff: the bracket opens round the line, over the red pill */}
      {f < T.logoLine ? (
        <div style={{ opacity: 1 - k(f, T.logoLine - 8, T.logoLine, IN) }}>
          <BracketLine text="One question. Everything it read." core="Everything it read." at={T.bracket} cx={540} y={790} size={62} ink={INK} bracket={RED} />
        </div>
      ) : null}

      <LogoEnd brand={B} at={T.logo} x={540} y={900} width={560} />
      {f >= T.bio ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1040, textAlign: "center", fontFamily: LAUNCH_TYPE_FONT, fontWeight: 500, fontSize: 50,
          color: B.color.inkSoft, letterSpacing: "-0.02em", opacity: k(f, T.bio, T.bio + 12), transform: `translateY(${(1 - k(f, T.bio, T.bio + 14)) * 20}px)` }}>
          Link in bio.
        </div>
      ) : null}

      <SoundStack cues={CUES} on={sound} />
      <Bed total={WIR.frames} on={sound} volume={0.2} track="digital-clouds" />
    </AbsoluteFill>
  );
};
