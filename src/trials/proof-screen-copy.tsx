/**
 * The XZE screen copy (Muse send, XZE Creative's "Spotify 2.0" film, instagram.com/reel/DgPzBIGIfig, read frame by frame
 * Nov 27). Only what played on their TV, full frame, no room. Built over Jacob's notes on 2026-12-03, four rounds:
 *  1-2: copy the screen only, "mostly how the words move and then leading into the chat", 16:9, smooth words.
 *  3: dark AND light; "And get a real answer" stays while the chat starts; the chat box rebuilt big; a follow-up.
 *  4: the background gradient banded (now a flat ground, a wide soft vignette and grain); the box "is the old one" (now the
 *     current box, measured on umd.dev.campusai.app/ai: thin grey border at rest, red border and a red-gradient send
 *     while typing); the question is about events, not classes, and shows the thinking ("8 found, 3 found"); the
 *     follow-up goes to the bottom of the answer and taps its button; UMD marks in the light version.
 *
 * Beat by beat:
 *  1. "See what's happening [logos] this week." tracks in word by word, the logos standing in as a word (their faces).
 *  2. "And what's worth your time" tracks in and stays; the chat box rises under it; the question types in.
 *  3. Send. Cut into the real thread; "In seconds." over the first beat of the real wait, then the real thinking, close:
 *     "Checking this week's events" -> 8, "Checking your calendar", "Matching them to your goals" -> 3.
 *  4. The real answer in Cards: three ranked events. The camera goes down to the follow-up and taps it.
 *  5. The real second answer: what to ask at the Evercore chat. The logo.
 *
 * What is real and what is rebuilt: the thread is the campusai-demo /ai page recorded at real speed on 2026-12-03
 * (films/screen-copy/events-run.mjs, dark and light; Cards is the view the product remembers once a student picks it).
 * Only the thread column is shown: the app's header, sidebar and its own (older) chat box are clipped away, and the
 * page's own auto-scroll is measured frame by frame (events-<theme>/scroll.json) and taken out, so the page holds
 * still and only the camera moves. The big chat box is a rebuild of the current product box; it types the words the
 * recording sends.
 *   (round 9: the voiceover is the only sound; the bed and sound beats sit behind SOUND, off)
 *   npx remotion render src/trials/proof-screen-copy-entry.tsx ProofScreenCopy-16x9 out/proof-screen-copy.mp4
 *   npx remotion render src/trials/proof-screen-copy-entry.tsx ProofScreenCopyLight-16x9 out/proof-screen-copy-light.mp4
 */
import React from "react";
import { AbsoluteFill, Audio, Img, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Spark3D, SparkLockup } from "../kit/effects/DeskFlow";
import { TrackIn } from "../kit/effects/TrackIn";
import { PointerAt } from "../kit/Pointer";
import { camAlong, type PageCam } from "../kit/camera";
import { Bed, IN, OUT, SWING, Sfx, k, mix } from "../kit/effects/shared";
import recDark from "../../public/screen-copy/events-dark/frames.json";
import recLight from "../../public/screen-copy/events-light/frames.json";
import scrollDark from "../../public/screen-copy/events-dark/scroll.json";
import scrollLight from "../../public/screen-copy/events-light/scroll.json";

export type Theme = "dark" | "light";
export const PSC_FPS = 30;
export const PSC_FRAMES = 808; // round 9: 919 less the hover's 111 frames
const W = 1920;
const H = 1080;
const RED = "217, 32, 46"; // the product's red (the send gradient runs 217,32,46 to 182,27,40)
const inter = loadInter("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;
const SYS = 'ui-sans-serif, system-ui, -apple-system, "SF Pro Text", sans-serif'; // the chat's own font (computed on /ai)

/** Round 7 (Jacob: "it shouldn't just be UMD logos, it should be clubs, jobs and other places"): a job (Evercore), a club
 *  (the Smith Investment Fund, Maya's own), a place (McKeldin Mall) and the Maryland flag, the same in dark and light.
 *  (smith-school.png is the Maryland flag; its name is wrong, kept so older rounds still render.) */
// Round 10 (Jacob: "there also should be a little bit of UMD icons at the beginning"): the Maryland M and the UMD
// mark join; the UMD mark sits last so it is on top and reads whole. The job, club and place stay.
const LOGOS = ["evercore.png", "club-smith-investment-fund.jpg", "place-mckeldin-mall.jpg", "smith-school.png", "maryland-athletics.png", "umd.png"];
const PAL = {
  dark: { ground: "rgb(14, 9, 10)", vignette: "rgba(0,0,0,0.55)", ink: "#f2f1ef", soft: "rgba(242,241,239,0.40)", key: "#ff4d5e",
    edge: "rgba(255,255,255,0.10)", icon: "rgba(242,241,239,0.50)", sendIdle: "rgba(255,255,255,0.05)", sendIdleIcon: "rgba(255,255,255,0.55)",
    bubble: "rgb(38, 31, 33)", bubbleInk: "rgba(242,241,239,0.92)", scrim: "rgba(14, 9, 10, 0.78)", chipBg: "rgba(255,255,255,0.06)", chipEdge: "rgba(255,255,255,0.14)", logoInk: "#f7efe6", grain: 0.07,
    logos: LOGOS },
  light: { ground: "rgb(244, 241, 236)", vignette: "rgba(120,90,80,0.10)", ink: "#1a1214", soft: "rgba(26,18,20,0.38)", key: "#d9202e",
    edge: "rgba(0,0,0,0.10)", icon: "rgba(26,18,20,0.45)", sendIdle: "rgba(0,0,0,0.05)", sendIdleIcon: "rgba(26,18,20,0.50)",
    bubble: "rgb(229, 225, 219)", bubbleInk: "rgba(26,18,20,0.88)", scrim: "rgba(244, 241, 236, 0.80)", chipBg: "#ffffff", chipEdge: "rgba(0,0,0,0.10)", logoInk: "#1a1214", grain: 0.05,
    logos: LOGOS },
};
type Pal = (typeof PAL)["dark"];

const Q1 = "What should I apply to this week?"; // round 7: jobs, so Compare pairs jobs

/* beats, film frames */
const T = {
  // round 5: about a second tighter (Jacob: "the intro takes a little bit too long")
  l1: 4,
  l2: 58,
  lift: 74, // "And what's worth your time" lifts
  box1: 82, // the box rises under it
  type1: 94,
  l2Out: 128,
  send1: 136,
  cutA: 142,
  secs: 148,
  // round 7: the jobs answer arrives as Text; then real taps in the answer's own view switch, Cards then Compare (jobs
  // side by side), then the follow-up. Round 9 (Jacob: "we don't need to show the hover... we're showing everything
  // else"): the hover on a role and its growing card are cut, so every beat after it is 111 frames earlier.
  tapCards: 332,
  tapC: 398, // Compare
  tap: 476, // "How do I get in front of Evercore?" (each tap is the recording's real click)
  pushB: [679, 703] as const, // only once the follow-up answer has finished and sat a beat
  logo: 724,
  type: 736,
  home: 758,
  // round 8 (Jacob: it should say "switch between text, compare, cards"): a line over the top while the views switch
  sw: 314,
  swOut: 445,
};
/** Round 9 voiceover (Jacob: "add in a voiceover from ElevenLabs"): Victor, Casual and Friendly (ArXfhUVzPRAarfbwzkDv),
 *  eleven_v4, one line per generation, take b of each (ElevenLabs flow 2FW3cIDONOKhyB2fHcAj), levelled to -16 LUFS.
 *  The voice follows the type loosely (Jacob: "it doesn't have to be exactly that, but it should kind of be it") and
 *  never lists the view switch's options. The music bed and the sound beats are off: he posts it under a trending song. */
const VO: { at: number; file: string; line: string }[] = [
  // round 13 (Jacob: "shouldn't we phrase it as a question... making it more like a hook"): the hook is the question
  // students already ask (the r/UMD post on screen); the second line runs on as one sentence, not "Just ask." / "In
  // seconds." as separate bits
  { at: 2, file: "vo1", line: "What's actually worth your time this week?" },
  { at: 86, file: "vo2", line: "Just ask, and it'll tell you in seconds." }, // "seconds" lands with the In seconds. type
  { at: 186, file: "vo4", line: "It reads your profile, checks the new roles, and ranks the ones that fit you." },
  { at: 312, file: "vo5", line: "Then see it however you want." },
  // round 11 (Jacob: "go straight into asking how you get into Evercore... follow questions based on the context"): starts
  // as Compare lands, and "like how to get in front of Evercore" begins as the follow-up is tapped
  { at: 401, file: "vo6", line: "Ask follow-ups based on the context... like how to get in front of Evercore." },
  { at: 733, file: "vo7", line: "Campus AI." },
];
const SOUND = false; // the bed and the sound beats, kept in the source
const LAG = 0.08; // the cut lands this long after the real send

/* the real recording */
type Rec = { vh: number; marks: Record<string, number>; frames: { t: number; name: string }[] };
/** The product can paint a raw "**" for a moment as a bold run starts streaming; hold the last clean frame over it, so
 *  the bold text simply appears. Everything else plays at real speed. */
const RAW: Record<Theme, [number, number][]> = {
  // read off every frame with Apple Vision text recognition (the page's own log lagged the paint): [last clean, first clean]
  // then widened where the same check on the rendered film still caught one ("**Equity Research...", the last frames of
  // "**Evercore Coffee Chat" in light)
  dark: [[6.083, 6.333], [6.583, 7.05], [23.882, 24.13]],
  light: [[6.1, 6.333], [6.583, 7.05], [23.915, 24.12]],
};
const pick = <V,>(list: { t: number; v: V }[], t: number, dflt: V) => {
  let lo = 0, hi = list.length - 1;
  if (hi < 0 || t < list[0].t) return dflt;
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1;
    if (list[m].t <= t) lo = m;
    else hi = m - 1;
  }
  return list[lo].v;
};
/** Where the film is in the recording: real speed throughout, with the page's idle waits cut out between beats (the
 *  page sits still at every cut, so nothing jumps). [film frame it starts, recording time it starts at]. */
const segments = (m: Record<string, number>): [number, number][] => [
  [T.cutA, m.send1 + LAG], // the question, the thinking, the answer streaming in as Text
  [314, m.cards - 0.6], // the tap on Cards (round 9: the recording's hover, between the answer and this, is skipped)
  [386, m.compare - 0.4], // the tap on Compare, and Compare held
  [446, m.send2 - 1.0], // down to the follow-up, its tap, its answer
];
const recTime = (rec: Rec, theme: Theme, f: number) => {
  const seg = segments(rec.marks);
  let i = 0;
  while (i < seg.length - 1 && f >= seg[i + 1][0]) i++;
  let t = seg[i][1] + (f - seg[i][0]) / PSC_FPS;
  const hit = RAW[theme].find(([a, b]) => t >= a && t < b);
  if (hit) t = hit[0] - 0.001;
  return t;
};

/* the camera, in page CSS px (recorded in a window tall enough that the page never scrolls).
   Round 5 (Jacob: "I don't like that it's super zoomed in to just the pipeline, not to the rest of the chat response"):
   the whole response column is in frame at about 2x; the 8 and the 3 still read at that size. */
type Key = { t: number; cx: number; cy: number; s: number };
const KEYS: Key[] = [
  // round 8 (Jacob: "show the question when the answer is responded to"): the question stays in frame, top right, while
  // the thinking and the answer come in under it
  { t: T.cutA, cx: 831, cy: 310, s: 1.75 },
  { t: 278, cx: 831, cy: 370, s: 1.75 }, // the whole answer as Text, names underlined, the question still above it
  { t: 300, cx: 831, cy: 372, s: 1.75 },
  { t: T.tapCards, cx: 831, cy: 414, s: 1.75 },
  { t: 367, cx: 831, cy: 444, s: 1.75 }, // Cards
  { t: T.tapC, cx: 831, cy: 450, s: 1.75 },
  { t: 434, cx: 831, cy: 534, s: 1.42 }, // Compare, jobs side by side; out a little to the whole response
  { t: 446, cx: 831, cy: 538, s: 1.42 },
  { t: T.tap, cx: 640, cy: 836, s: 2.3 }, // and in on the follow-up as it is pressed
  { t: 507, cx: 831, cy: 948, s: 1.5 }, // out again: the follow-up question, its thinking, its answer
  { t: 557, cx: 831, cy: 1048, s: 1.6 },
  { t: T.pushB[0], cx: 831, cy: 1052, s: 1.6 },
  { t: T.pushB[1], cx: 740, cy: 1128, s: 2.1 }, // onto the talking points
  { t: T.logo, cx: 738, cy: 1128, s: 2.14 },
];
const camAt = (f: number) => {
  const keys = KEYS.map((q) => ({ t: q.t, cam: { cx: q.cx, cy: q.cy, cw: W / q.s } as PageCam }));
  const c = camAlong(f, keys);
  return { cx: c.cx, cy: c.cy, s: W / c.cw };
};
/** The pointer's path, page px: onto Compare in the view switch, then down to the follow-up button (both boxes measured
 *  as the recording clicked them). */
const PTR: { t: number; x: number; y: number }[] = [
  { t: 292, x: 1000, y: 534 },
  { t: T.tapCards - 2, x: 1264, y: 285 }, // Cards
  { t: 361, x: 1272, y: 304 },
  { t: T.tapC - 2, x: 1336, y: 285 }, // Compare
  { t: 444, x: 1200, y: 514 },
  { t: T.tap - 2, x: 442, y: 876 }, // the follow-up
];
const TAPS = [T.tapCards, T.tapC, T.tap];

/* ------------------------------------------------------------------ pieces */
const Grain: React.FC<{ amount: number }> = ({ amount }) => {
  const f = useCurrentFrame();
  const seed = Math.floor(random(`g${f}`) * 1000);
  return (
    <AbsoluteFill style={{ opacity: amount, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id={`pscg${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter={`url(#pscg${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** One flat ground, a very wide soft vignette and grain, so nothing bands (round 4: the red ellipse banded). */
const Ground: React.FC<{ p: Pal; children?: React.ReactNode }> = ({ p, children }) => (
  <AbsoluteFill style={{ background: p.ground }}>
    {children}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 110% at 50% 45%, rgba(0,0,0,0) 45%, ${p.vignette} 100%)`, pointerEvents: "none" }} />
    <Grain amount={p.grain} />
  </AbsoluteFill>
);

/** The logos standing in as a word: the product's step chip, a pill of overlapping round logos. */
const LogoChip: React.FC<{ p: Pal; size: number }> = ({ p, size }) => {
  const d = size * 0.86;
  return (
    <div style={{ display: "flex", alignItems: "center", height: size * 1.06, padding: `0 ${size * 0.16}px`, borderRadius: 999, background: p.chipBg, border: `1.5px solid ${p.chipEdge}` }}>
      {p.logos.map((l, i) => (
        <div key={l} style={{ width: d, height: d, borderRadius: "50%", overflow: "hidden", marginLeft: i === 0 ? 0 : -d * 0.3, boxShadow: `0 0 0 ${size * 0.05}px ${p === PAL.dark ? "rgb(30,22,24)" : "#ffffff"}`, background: "#fff" }}>
          <Img src={staticFile(`screen-copy/logos/${l}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ))}
    </div>
  );
};
const chipW = (size: number) => size * 0.86 * (1 + (LOGOS.length - 1) * 0.7) + size * 0.32 + 3;

const Icon: React.FC<{ d: string[]; size: number; color: string; stroke?: number }> = ({ d, size, color, stroke = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    {d.map((x, i) => <path key={i} d={x} />)}
  </svg>
);
const CLIP = ["m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"];
const MIC = ["M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z", "M19 10v2a7 7 0 0 1-14 0v-2", "M12 19v3"];
const SEND = ["M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z", "m21.854 2.147-10.94 10.939"];

/** The current product chat box (umd.dev.campusai.app/ai, measured 2026-12-03), rebuilt big. */
const ChatBox: React.FC<{ f: number; p: Pal; q: string; riseAt: number; typeAt: number; sendAt: number; cy: number }> = ({ f, p, q, riseAt, typeAt, sendAt, cy }) => {
  if (f < riseAt) return null;
  const BW = 1440, BH = 104;
  const rise = k(f, riseAt, riseAt + 16, OUT);
  const n = Math.max(0, Math.min(q.length, Math.floor(f - typeAt)));
  const typing = f >= typeAt;
  const caretOn = (typing && n < q.length) || Math.floor((f - typeAt) / 15) % 2 === 0;
  const press = f >= sendAt && f < sendAt + 8 ? Math.sin(((f - sendAt) / 8) * Math.PI) : 0;
  const away = k(f, sendAt + 2, sendAt + 8, IN);
  const on = k(f, typeAt - 4, typeAt + 4, OUT); // the box takes focus: red border, red send
  return (
    <div style={{ position: "absolute", left: (W - BW) / 2, top: cy - BH / 2 + (1 - rise) * 70 + away * 50, width: BW, height: BH, opacity: rise * (1 - away),
      filter: rise < 1 ? `blur(${(1 - rise) * 8}px)` : undefined, borderRadius: 30, border: `1.5px solid ${p.edge}` }}>
      <div style={{ position: "absolute", inset: -1.5, borderRadius: 30, border: `1.5px solid rgba(${RED},0.45)`, opacity: on }} />
      <div style={{ position: "absolute", left: 30, top: (BH - 38) / 2 }}><Icon d={CLIP} size={38} color={p.icon} /></div>
      {/* the field: the product draws its focus ring here while you type */}
      <div style={{ position: "absolute", left: 88, right: 170, top: 14, bottom: 14, borderRadius: 18, border: `2.5px solid rgba(${RED},${0.9 * on})` }}>
        <div style={{ position: "absolute", left: 22, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: SYS, fontSize: 38, fontWeight: 400, letterSpacing: -0.2, whiteSpace: "pre",
          color: p.ink, transform: `translateY(${-away * 30}px)` }}>
          {n === 0 ? <span style={{ color: p.soft }}>{typing ? "" : "Ask CampusAI anything…"}</span> : q.slice(0, n)}
          {typing && caretOn ? <span style={{ display: "inline-block", width: 3, height: 44, marginLeft: 3, background: p.ink, opacity: 0.85 }} /> : null}
        </div>
      </div>
      <div style={{ position: "absolute", right: 102, top: (BH - 36) / 2 }}><Icon d={MIC} size={36} color={p.icon} /></div>
      <div style={{ position: "absolute", right: 20, top: (BH - 66) / 2, width: 66, height: 66, borderRadius: 24, background: p.sendIdle, overflow: "hidden",
        display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - press * 0.12})` }}>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, rgb(${RED}) 0%, rgb(182, 27, 40) 100%)`, opacity: n > 0 ? 1 : 0 }} />
        <div style={{ position: "relative" }}><Icon d={SEND} size={32} color={n > 0 ? "#fff" : p.sendIdleIcon} stroke={2.2} /></div>
      </div>
    </div>
  );
};

/** Round 6 (Jacob: the bubbles did not look good; "some of those should be like chats, Google searches, emails sent
 *  to advisors"). How a student hunts for this today, four places at once, each in its own shape and crisp: a group
 *  chat, a search, an email to an advisor, a campus forum post. When the CampusAI box rises they all fly into it: all of
 *  that, in one box. Generic on purpose: no search-engine logo, no mail-app screen, no browser around anything. */
/** Round 7, second note (Jacob: "I want those to look like a real Gmail notification, a message, a Reddit thread...
 *  people just see random posts and it looks worse, they want to see what they know"). So each piece is drawn the way the
 *  real app draws it, in that app's own colours: a Gmail notification, an iMessage group chat, a Google search, a Reddit
 *  post. (This replaced the tinted cards in Muse hues from the same round.) */
const SF = '-apple-system, "SF Pro Text", "Helvetica Neue", system-ui, sans-serif';
const GmailM: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.75} viewBox="0 0 48 36">
    <path d="M3 36h8V16.6L0 8.4V33a3 3 0 0 0 3 3z" fill="#4285F4" />
    <path d="M37 36h8a3 3 0 0 0 3-3V8.4l-11 8.2z" fill="#34A853" />
    <path d="M37 2.4v14.2l11-8.2V4.4c0-4.1-4.7-6.4-7.9-4z" fill="#FBBC04" />
    <path d="M11 16.6V2.4l13 9.8 13-9.8v14.2l-13 9.8z" fill="#EA4335" />
    <path d="M0 4.4v4l11 8.2V2.4L7.9.4C4.7-2 0 .3 0 4.4z" fill="#C5221F" />
  </svg>
);
const GoogleG: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.7 6c4.5-4.1 7-10.2 7-17.4z" />
    <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
  </svg>
);
const Snoo: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="20" fill="#FF4500" />
    <ellipse cx="20" cy="23" rx="11" ry="7.5" fill="#fff" />
    <circle cx="29" cy="12" r="2.4" fill="#fff" />
    <path d="M20 15.5 22 9l7 3" stroke="#fff" strokeWidth={1.6} fill="none" />
    <circle cx="16" cy="22" r="1.7" fill="#FF4500" /><circle cx="24" cy="22" r="1.7" fill="#FF4500" />
    <path d="M16 26.2c2.3 1.6 5.7 1.6 8 0" stroke="#FF4500" strokeWidth={1.3} fill="none" strokeLinecap="round" />
  </svg>
);
const SCRAMBLE: { x: number; y: number; at: number; dx: number; dy: number }[] = [
  { x: 380, y: 200, at: 2, dx: -30, dy: -10 }, // the group chat
  { x: 1540, y: 210, at: 10, dx: 30, dy: -10 }, // the search
  { x: 390, y: 845, at: 18, dx: -30, dy: 10 }, // the email to an advisor
  { x: 1530, y: 850, at: 26, dx: 30, dy: 10 }, // the forum post
  // round 11 (Jacob: "I could rather show UMD logos... like the floaty things around"): UMD marks float in the gaps too. The UMD tile that sat top middle is out (Jacob: "does not look good"); a Testudo goes there next
  // round 12 (Jacob: "Maybe do a Terp or Testudo"): the Testudo statue by McKeldin, public domain photo from Wikimedia
  // Commons (File:UMD_Testudo_Statue.JPG), cropped to the turtle and its plaque
  { x: 960, y: 160, at: 6, dx: 0, dy: -14 }, // Testudo
  { x: 150, y: 350, at: 14, dx: -24, dy: 0 }, // the Maryland M (round 13: above the longer first line)
  { x: 960, y: 890, at: 22, dx: 0, dy: 14 }, // the flag
];
const Badge: React.FC<{ src: string; round?: boolean; tilt: number; shadow: string; size?: number }> = ({ src, round, tilt, shadow, size = 112 }) => (
  <div style={{ width: size, height: size, borderRadius: round ? "50%" : size * 0.23, overflow: "hidden", background: "#fff", boxShadow: shadow, transform: `rotate(${tilt}deg)` }}>
    <Img src={staticFile(`screen-copy/logos/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </div>
);
const SEARCH_Q = "umd finance events this week";
const Scramble: React.FC<{ f: number; p: Pal; outAt: number; to: { x: number; y: number } }> = ({ f, p, outAt, to }) => {
  const sq = SCRAMBLE[1];
  const typed = Math.max(0, Math.min(SEARCH_Q.length, Math.floor((f - sq.at - 8) * 1.2)));
  const dark = p === PAL.dark;
  const ink = dark ? "#f5f5f7" : "#111";
  const sub = dark ? "rgba(235,235,245,0.6)" : "rgba(60,60,67,0.6)";
  const shadow = dark ? "0 20px 44px rgba(0,0,0,0.45)" : "0 20px 44px rgba(40,20,20,0.12)";
  const pieces = [
    // iMessage, a group chat: the incoming grey bubble with the sender's name, then a blue reply
    <div key="chat" style={{ fontFamily: SF, width: 470 }}>
      <div style={{ fontSize: 17, color: sub, marginLeft: 58, marginBottom: 4 }}>Priya</div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 10 }}>
        <div style={{ width: 42, height: 42, borderRadius: "50%", background: "linear-gradient(180deg,#a8adb8,#868b96)", color: "#fff", fontSize: 18, fontWeight: 600,
          display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>P</div>
        <div style={{ padding: "12px 18px", borderRadius: 22, borderBottomLeftRadius: 6, background: dark ? "#3a3a3c" : "#e9e9eb", color: ink, fontSize: 26, lineHeight: 1.28, maxWidth: 400 }}>
          anyone know what's actually going on this week?
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
        <div style={{ padding: "10px 18px", borderRadius: 22, borderBottomRightRadius: 6, background: "#0A84FF", color: "#fff", fontSize: 26 }}>no idea lol</div>
      </div>
    </div>,
    // Google search
    <div key="search" style={{ width: 520, height: 66, borderRadius: 33, background: dark ? "#303134" : "#fff", boxShadow: dark ? shadow : "0 2px 10px rgba(32,33,36,0.18), " + shadow,
      border: dark ? "none" : "1px solid #dfe1e5", display: "flex", alignItems: "center", gap: 16, padding: "0 22px", fontFamily: "Arial, Helvetica, sans-serif", fontSize: 25, color: dark ? "#e8eaed" : "#202124" }}>
      <GoogleG size={28} />
      <span style={{ whiteSpace: "nowrap" }}>{SEARCH_Q.slice(0, typed)}</span>
      {typed < SEARCH_Q.length || Math.floor(f / 15) % 2 === 0 ? <span style={{ width: 2, height: 30, background: dark ? "#e8eaed" : "#202124", marginLeft: -12 }} /> : null}
    </div>,
    // a Gmail notification, the way the phone shows it
    <div key="mail" style={{ width: 500, borderRadius: 26, padding: "16px 18px", fontFamily: SF, background: dark ? "rgba(44,44,46,0.96)" : "rgba(255,255,255,0.97)", boxShadow: shadow,
      display: "flex", gap: 14, color: ink }}>
      <div style={{ width: 46, height: 46, borderRadius: 11, background: "#fff", boxShadow: "0 0 0 1px rgba(0,0,0,0.06)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><GmailM size={32} /></div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, color: sub, marginBottom: 2 }}><span>Gmail</span><span>now</span></div>
        <div style={{ fontSize: 21, fontWeight: 600 }}>Smith Career Center</div>
        <div style={{ fontSize: 20, fontWeight: 500 }}>Re: Any recruiting events this week?</div>
        <div style={{ fontSize: 19, color: sub, lineHeight: 1.3 }}>Thanks for reaching out! We'll get back to you within 3 to 5 business days...</div>
      </div>
    </div>,
    // a Reddit post
    <div key="post" style={{ width: 500, borderRadius: 18, padding: "16px 20px", fontFamily: SF, background: dark ? "#0e1113" : "#fff", border: `1px solid ${dark ? "#2a3236" : "#e5ebee"}`, boxShadow: shadow, color: dark ? "#eef1f3" : "#0f1a1c" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 18, marginBottom: 8 }}>
        <Snoo size={26} /><span style={{ fontWeight: 700 }}>r/UMD</span><span style={{ color: dark ? "#8ba2ad" : "#576f76" }}>· 2 hr. ago</span>
      </div>
      <div style={{ fontSize: 25, fontWeight: 700, lineHeight: 1.28, marginBottom: 12 }}>What's actually worth going to this week?</div>
      <div style={{ display: "flex", gap: 10, fontSize: 17, fontWeight: 600 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 20, background: dark ? "#1f2a2e" : "#e5ebee" }}>
          <svg width={16} height={16} viewBox="0 0 24 24" fill="#FF4500"><path d="M12 3 3 13h5.5v8h7v-8H21z" /></svg>48</span>
        <span style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 20, background: dark ? "#1f2a2e" : "#e5ebee" }}>
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinejoin="round"><path d="M4 5h16v11H9l-5 4z" /></svg>14</span>
      </div>
    </div>,
    <Badge key="testudo" src="testudo-statue.jpg" tilt={-4} shadow={shadow} size={164} />,
    <Badge key="m" src="maryland-athletics.png" tilt={5} shadow={shadow} />,
    <Badge key="flag" src="smith-school.png" round tilt={0} shadow={shadow} />,
  ];
  return (
    <>
      {SCRAMBLE.map((q, i) => {
        const inn = k(f, q.at, q.at + 16, OUT);
        const st = outAt + i * 2;
        const fly = k(f, st, st + 17, SWING); // into the box: a visible trip, landing as the box settles
        if (inn <= 0 || fly >= 1) return null;
        const float = Math.sin((f + i * 31) / 45) * 5;
        const x = mix(q.x + q.dx * (1 - inn), to.x, fly), y = mix(q.y + q.dy * (1 - inn) + float * (1 - fly), to.y, fly);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${mix(1, 0.18, fly)})`,
            opacity: inn * (1 - k(f, st + 12, st + 17)), filter: inn < 1 ? `blur(${(1 - inn) * 6}px)` : undefined }}>
            {pieces[i]}
          </div>
        );
      })}
    </>
  );
};

const Center: React.FC<{ y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, children, style }) => (
  <div style={{ position: "absolute", left: W / 2, top: y, ...style }}>{children}</div>
);

/* ------------------------------------------------------------------ scenes */
const Opening: React.FC<{ f: number; p: Pal }> = ({ f, p }) => {
  const lift = k(f, T.lift, T.lift + 18, SWING);
  const l2out = k(f, T.l2Out, T.l2Out + 12, IN);
  return (
    <Ground p={p}>
      <Scramble f={f} p={p} outAt={T.box1 - 8} to={{ x: W / 2, y: 560 }} />
      {f < T.l2 ? (
        <Center y={H / 2 - 42}>
          <TrackIn f={f} at={T.l1} text="What's actually *worth *your *time [logos] this week?" font={inter} size={54} weight={500} stagger={6} ink={p.ink} accent={p.key}
            chips={{ logos: <LogoChip p={p} size={54} /> }} chipWidth={chipW(54)} />
        </Center>
      ) : (
        <Center y={mix(H / 2 - 38, 330, lift) - l2out * 30} style={{ opacity: 1 - l2out, filter: l2out > 0 ? `blur(${l2out * 8}px)` : undefined }}>
          <TrackIn f={f} at={T.l2} text="*Just *ask." font={inter} size={62} weight={500} stagger={5} ink={p.ink} accent={p.key} />
        </Center>
      )}
      <ChatBox f={f} p={p} q={Q1} riseAt={T.box1} typeAt={T.type1} sendAt={T.send1} cy={560} />
    </Ground>
  );
};

const Thread: React.FC<{ f: number; p: Pal; theme: Theme; rec: Rec; scroll: { t: number; v: number }[] }> = ({ f, p, theme, rec, scroll }) => {
  const t = recTime(rec, theme, f);
  const src = `screen-copy/events-${theme}/${pick(rec.frames.map((x) => ({ t: x.t, v: x.name })), t, rec.frames[0].name)}`;
  const o = pick(scroll, t, 0) / 2; // the page's own scroll, CSS px
  const { cx, cy, s } = camAt(f);
  // the window onto the thread: the page's viewport below the header and above its own chat box, in content px
  const WX = 250, WY = 64, WW = 1160, WH = 1500; // between the app's sidebar and the column; its sides fade out just short of the text
  const left = W / 2 + (WX - cx) * s, top = H / 2 + (WY + o - cy) * s;
  // "In seconds." over the first beat of the real wait, then the thinking is left clear
  const secsOut = T.secs + 22;
  // full from the cut's first frame: ramping it in let the page's own red glow flash for a frame (round 4 and 5)
  const scrim = 1 - k(f, secsOut - 2, secsOut + 12, IN);
  // the pointer down to the follow-up
  let seg = 0;
  while (seg < PTR.length - 2 && f >= PTR[seg + 1].t) seg++;
  const pk = k(f, PTR[seg].t, PTR[seg + 1].t, SWING);
  const qx = mix(PTR[seg].x, PTR[seg + 1].x, pk), qy = mix(PTR[seg].y, PTR[seg + 1].y, pk);
  const px = W / 2 + (qx - cx) * s, py = H / 2 + (qy - cy) * s;
  const pOn = k(f, PTR[0].t, PTR[0].t + 8) * (1 - k(f, T.tap + 14, T.tap + 24));
  const lastTap = [...TAPS].reverse().find((x) => f >= x) ?? null;
  const mask = "linear-gradient(to bottom, transparent 0%, #000 6%, #000 90%, transparent 100%), linear-gradient(to right, transparent 0%, #000 4.5%, #000 95.5%, transparent 100%)";
  return (
    <Ground p={p}>
      <div style={{ position: "absolute", left, top, width: WW * s, height: WH * s, overflow: "hidden", WebkitMaskImage: mask, maskImage: mask, WebkitMaskComposite: "source-in", maskComposite: "intersect" }}>
        <Img src={staticFile(src)} style={{ position: "absolute", left: -WX * s, top: -WY * s, width: 1440 * s, height: rec.vh * s, maxWidth: "none" }} />
      </div>
      {scrim > 0 ? <AbsoluteFill style={{ background: p.scrim, opacity: scrim }} /> : null}
      {f < secsOut + 14 ? (
        <Center y={H / 2 - 64}>
          <TrackIn f={f} at={T.secs} text="In *seconds." font={inter} size={124} weight={500} stagger={6} ink={p.ink} accent={p.key} shrinkAt={secsOut - 6} shrinkTo={0.6} />
        </Center>
      ) : null}
      {f >= T.sw - 4 && f < T.swOut + 16 ? (
        <>
          <AbsoluteFill style={{ background: `linear-gradient(180deg, ${p.ground} 0%, ${p.ground} 18%, transparent 36%)`, opacity: k(f, T.sw - 4, T.sw + 8) * (1 - k(f, T.swOut, T.swOut + 12)) }} />
          <Center y={112} style={{ opacity: 1 - k(f, T.swOut, T.swOut + 12) }}>
            <TrackIn f={f} at={T.sw} text="Switch between *Text, *Cards and *Compare." font={inter} size={64} weight={500} stagger={5} ink={p.ink} accent={p.key} />
          </Center>
        </>
      ) : null}
      {pOn > 0 ? <PointerAt x={px} y={py} since={lastTap !== null ? (f - lastTap) / PSC_FPS : null} accent={`rgb(${RED})`} size={60} opacity={pOn} /> : null}
    </Ground>
  );
};

const End: React.FC<{ f: number; p: Pal }> = ({ f, p }) => {
  const glow = k(f, T.home, T.home + 30, OUT);
  return (
    <Ground p={p}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 40% 32% at 50% 52%, rgba(${RED},${0.22 * glow}) 0%, rgba(${RED},${0.08 * glow}) 45%, rgba(0,0,0,0) 80%)` }} />
      <SparkLockup f={f} at={T.logo} typeAt={T.type} homeAt={T.home} cx={W / 2} cy={H / 2} width={560} id="e" ink={p.logoInk} />
    </Ground>
  );
};

/* ------------------------------------------------------------------ the film */
const Film: React.FC<{ theme: Theme }> = ({ theme }) => {
  const f = useCurrentFrame();
  const p = PAL[theme];
  const rec = (theme === "dark" ? recDark : recLight) as unknown as Rec;
  const scroll = ((theme === "dark" ? scrollDark : scrollLight) as [number, number][]).map(([t, v]) => ({ t, v }));
  return (
    <AbsoluteFill style={{ background: p.ground }}>
      {f < T.cutA ? <Opening f={f} p={p} /> : f < T.logo ? <Thread f={f} p={p} theme={theme} rec={rec} scroll={scroll} /> : <End f={f} p={p} />}
      <Bed total={PSC_FRAMES} on={SOUND} volume={0.3} />
      {VO.map((v) => <Sequence key={v.file} from={v.at}><Audio src={staticFile(`screen-copy/vo/${v.file}.wav`)} /></Sequence>)}
      <Sfx at={T.l1} name="typewriter-hit-soft" volume={0.22} on={SOUND} />
      <Sfx at={T.l2} name="typewriter-hit-soft" volume={0.22} on={SOUND} />
      <Sfx at={T.box1} name="transition-soft" volume={0.28} on={SOUND} />
      {[0, 14, 28].map((d) => <Sfx key={`a${d}`} at={T.type1 + d} name="typewriter-hit-soft" volume={0.18} on={SOUND} />)}
      <Sfx at={T.send1} name="switch-tap" volume={0.4} on={SOUND} />
      <Sfx at={T.secs} name="bass-hit-short" volume={0.3} on={SOUND} />
      <Sfx at={209} name="data-scan" volume={0.2} on={SOUND} />
      <Sfx at={245} name="paper-slide" volume={0.28} on={SOUND} />
      <Sfx at={T.tapCards} name="switch-tap" volume={0.35} on={SOUND} />
      <Sfx at={T.tapC} name="switch-tap" volume={0.35} on={SOUND} />
      <Sfx at={419} name="swoosh-slow" volume={0.22} on={SOUND} />
      <Sfx at={T.tap} name="switch-tap" volume={0.4} on={SOUND} />
      <Sfx at={T.pushB[0]} name="swoosh-slow" volume={0.25} on={SOUND} />
      <Sfx at={T.logo + 8} name="bass-hit-short" volume={0.4} on={SOUND} />
      <Sfx at={T.home} name="chime-crystal" volume={0.35} on={SOUND} />
    </AbsoluteFill>
  );
};

export const ProofScreenCopy: React.FC = () => <Film theme="dark" />;
export const ProofScreenCopyLight: React.FC = () => <Film theme="light" />;
