/**
 * The XZE screen copy (Muse send, XZE Creative's "Spotify 2.0" film, instagram.com/reel/DgPzBIGIfig, read frame by frame
 * Nov 27). Only what played on their TV, full frame, no room. Built over Jacob's notes on 2026-12-03:
 *  "copy it as much as we can instead of showing the full product" / "just the tv/monitor" / "mostly just how the words
 *  move and then leading into the chat" / "16x9" / "the texts come in not smooth" (TrackIn now glides) /
 *  round 3: a light version too; "And get a real answer" stays while the chat starts; the typing in the chat "does NOT
 *  look good" (it was the raw recording blown up), so the box is rebuilt big; a follow-up on the question asked.
 *
 * Beat by beat:
 *  1. "Ask [spark] what to take next." tracks in word by word (their "See what your [faces] are playing.").
 *  2. "And get a real answer" tracks in and stays; the chat box rises under it, the question types in big.
 *  3. Send. Cut into the real thread; "In seconds." sits over it while the real steps run and shrinks away as the real
 *     answer starts (their "In real-time"). The wait shown is the real one: 1.97 s from send to the first words.
 *  4. The answer streams at real speed, the camera rides it and pushes onto BMGT434.
 *  5. The box rises again over the thread: the follow-up "How heavy is the workload if I take both?" types, sends, and
 *     the real second answer streams (BMGT434 modeling-intensive, average GPA 3.36, pair it with a lighter course).
 *  6. The logo.
 *
 * What is real and what is rebuilt: the thread, its steps and both answers are the campusai-demo /ai page recorded at real
 * speed on 2026-12-03 (films/screen-copy/chat-run.mjs, dark and light). The big chat box is a rebuild of the product's own
 * box at a size that reads on a phone: same shape, red edge and glow, paperclip, mic and red send button, measured off
 * the recording; the words typed into it are the words the recording sends.
 *   npx remotion render src/trials/proof-screen-copy-entry.tsx ProofScreenCopy-16x9 out/proof-screen-copy.mp4
 *   npx remotion render src/trials/proof-screen-copy-entry.tsx ProofScreenCopyLight-16x9 out/proof-screen-copy-light.mp4
 */
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Spark3D, SparkLockup } from "../kit/effects/DeskFlow";
import { TrackIn } from "../kit/effects/TrackIn";
import { camAlong, type PageCam } from "../kit/camera";
import { Bed, IN, OUT, SWING, Sfx, k, mix } from "../kit/effects/shared";
import recDark from "../../public/screen-copy/chat-dark/frames.json";
import recLight from "../../public/screen-copy/chat-light/frames.json";

export type Theme = "dark" | "light";
export const PSC_FPS = 30;
export const PSC_FRAMES = 600;
const W = 1920;
const H = 1080;
const RED = "224, 51, 71"; // the send button, measured off the recording
const inter = loadInter("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;
const SYS = 'ui-sans-serif, system-ui, -apple-system, "SF Pro Text", sans-serif'; // the chat's own font (computed on /ai)

const PAL = {
  dark: { ground: "rgb(15, 9, 11)", glow: "rgba(224, 51, 71, 0.16)", ink: "#f4f1ee", soft: "rgba(244,241,238,0.42)", key: "#ff4d5e",
    box: "rgb(34, 22, 24)", field: "rgb(34, 22, 24)", edge: "rgba(224, 51, 71, 0.38)", fieldEdge: "rgba(224, 51, 71, 0.30)", icon: "rgba(244,241,238,0.55)",
    scrim: "rgba(15, 9, 11, 0.72)", chipBg: "#140709", logoInk: "#f7efe6", shadow: 0.45 },
  light: { ground: "rgb(244, 241, 236)", glow: "rgba(224, 51, 71, 0.10)", ink: "#1a1214", soft: "rgba(26,18,20,0.38)", key: "#d9202e",
    box: "#ffffff", field: "#ffffff", edge: "rgba(224, 51, 71, 0.28)", fieldEdge: "rgba(220, 173, 179, 0.9)", icon: "rgba(26,18,20,0.45)",
    scrim: "rgba(244, 241, 236, 0.76)", chipBg: "#ffffff", logoInk: "#1a1214", shadow: 0.1 },
};
type Pal = (typeof PAL)["dark"];

const Q1 = "What classes should I take next semester?";
const Q2 = "How heavy is the workload if I take both?";

/* beats, film frames */
const T = {
  l1: 6,
  l2: 78,
  box1: 98, // the box rises under "And get a real answer"
  type1: 122,
  l2Out: 150,
  send1: 166,
  cutA: 172,
  secs: 180,
  ride: [230, 262] as const,
  pushA: [280, 306] as const,
  box2: 322,
  type2: 336,
  send2: 382,
  cutB: 386,
  pushB: [470, 500] as const,
  logo: 518,
  type: 530,
  home: 552,
};
const CPS = 1; // characters per frame: the recording typed at 32 ms a character, about one a frame
const REC_LAG = 0.12; // the cut lands this long after the real send, as the bubble appears

/* the real recording */
type Rec = { marks: Record<string, number>; frames: { t: number; name: string }[] };
/** The product streams markdown, so for about 0.15 s as a bold line starts it paints the raw "**" (and once a "[").
 *  Over those windows (measured frame by frame, recording seconds) the film holds the frame just before, so the bold
 *  text simply appears; nothing else is touched and every other moment plays at real speed. */
const RAW: Record<Theme, [number, number][]> = {
  dark: [[4.86, 5.0], [14.32, 14.495]],
  light: [[4.86, 5.0], [14.21, 14.375]],
};
const recAt = (rec: Rec, theme: Theme, t0: number) => {
  const hit = RAW[theme].find(([a, b]) => t0 >= a && t0 < b);
  const t = hit ? hit[0] - 0.001 : t0;
  const FR = rec.frames;
  let lo = 0, hi = FR.length - 1;
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1;
    if (FR[m].t <= t) lo = m;
    else hi = m - 1;
  }
  return `screen-copy/chat-${theme}/${FR[lo].name}`;
};
/** Recording time for a film frame. Real speed through each turn, never stretched; frozen on turn 1's last frame while
 *  the follow-up types in the big box. */
const recTime = (rec: Rec, f: number) => {
  const m = rec.marks;
  if (f < T.box2) return m.send1 + REC_LAG + (f - T.cutA) / PSC_FPS;
  if (f < T.cutB) return Math.min(m.send1 + REC_LAG + (T.box2 - T.cutA) / PSC_FPS, m.type2 - 0.05);
  return m.send2 + REC_LAG + (f - T.cutB) / PSC_FPS;
};

/* the camera over the 1440 x 900 page (CSS px) */
type Key = { t: number; cx: number; cy: number; s: number };
const KEYS: Key[] = [
  { t: T.cutA, cx: 820, cy: 280, s: 2.0 }, // the sent question and the steps
  { t: T.ride[0], cx: 815, cy: 285, s: 2.0 },
  { t: T.ride[1], cx: 780, cy: 390, s: 1.7 }, // ride down the answer as it streams
  { t: T.pushA[0], cx: 780, cy: 392, s: 1.7 },
  { t: T.pushA[1], cx: 640, cy: 292, s: 2.6 }, // onto BMGT434
  { t: T.box2, cx: 636, cy: 292, s: 2.68 },
  { t: T.cutB, cx: 820, cy: 560, s: 2.0 }, // the follow-up, its steps, its answer
  { t: T.pushB[0], cx: 800, cy: 585, s: 2.0 },
  { t: T.pushB[1], cx: 650, cy: 602, s: 2.5 }, // onto "modeling-intensive" and 3.36
  { t: T.logo, cx: 646, cy: 602, s: 2.56 },
];
const camAt = (f: number) => {
  const keys = KEYS.map((q) => ({ t: q.t, cam: { cx: q.cx, cy: q.cy, cw: W / q.s } as PageCam }));
  const c = camAlong(f, keys);
  return { cx: c.cx, cy: c.cy, s: W / c.cw };
};

/* ------------------------------------------------------------------ pieces */
const SparkChip: React.FC<{ f: number; size: number; p: Pal }> = ({ f, size, p }) => (
  <div style={{ width: size * 1.5, height: size, borderRadius: 999, border: `2px solid rgba(${RED},0.55)`, background: p.chipBg, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${size * 0.5}px rgba(${RED},0.3)` }}>
    <Spark3D size={size * 0.72} ry={Math.sin(f / 9) * 28} id="chip" glow={0.6} depth={4} />
  </div>
);

const Icon: React.FC<{ d: string[]; size: number; color: string; stroke?: number }> = ({ d, size, color, stroke = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    {d.map((x, i) => <path key={i} d={x} />)}
  </svg>
);
const CLIP = ["m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"];
const MIC = ["M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z", "M19 10v2a7 7 0 0 1-14 0v-2", "M12 19v3"];
const SEND = ["M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z", "m21.854 2.147-10.94 10.939"];

/** The product's chat box, rebuilt big. `typeAt` starts the typing, `sendAt` presses send. */
const ChatBox: React.FC<{ f: number; p: Pal; q: string; riseAt: number; typeAt: number; sendAt: number; cy: number }> = ({ f, p, q, riseAt, typeAt, sendAt, cy }) => {
  if (f < riseAt) return null;
  const BW = 1440, BH = 112;
  const rise = k(f, riseAt, riseAt + 16, OUT);
  const n = Math.max(0, Math.min(q.length, Math.floor((f - typeAt) * CPS)));
  const typed = q.slice(0, n);
  const typing = f >= typeAt && n < q.length;
  const caretOn = typing || Math.floor((f - typeAt) / 15) % 2 === 0;
  const press = f >= sendAt && f < sendAt + 8 ? Math.sin(((f - sendAt) / 8) * Math.PI) : 0;
  const away = k(f, sendAt + 2, sendAt + 8, IN);
  const ready = n > 0;
  return (
    <div style={{ position: "absolute", left: (W - BW) / 2, top: cy - BH / 2 + (1 - rise) * 70 + away * 50, width: BW, height: BH, opacity: rise * (1 - away),
      filter: rise < 1 ? `blur(${(1 - rise) * 8}px)` : undefined, borderRadius: 28, background: p.box, border: `1.5px solid ${p.edge}`,
      boxShadow: `0 0 60px rgba(${RED},0.16), 0 20px 50px rgba(0,0,0,${p.shadow})` }}>
      {/* the red highlight along the top edge, as the real box has */}
      <div style={{ position: "absolute", left: "30%", width: "40%", top: -1, height: 2, background: `linear-gradient(90deg, rgba(${RED},0), rgba(${RED},0.9), rgba(${RED},0))` }} />
      <div style={{ position: "absolute", left: 30, top: (BH - 40) / 2 }}><Icon d={CLIP} size={40} color={p.icon} /></div>
      {/* the field */}
      <div style={{ position: "absolute", left: 92, right: 176, top: 16, bottom: 16, borderRadius: 16, background: p.field, border: `1.5px solid ${p.fieldEdge}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 26, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: SYS, fontSize: 40, fontWeight: 400, letterSpacing: -0.2, whiteSpace: "pre",
          color: p.ink, transform: `translateY(${-away * 30}px)` }}>
          {n === 0 && f < typeAt ? <span style={{ color: p.soft }}>Ask CampusAI anything...</span> : typed}
          {f >= typeAt && caretOn ? <span style={{ display: "inline-block", width: 3, height: 46, marginLeft: 3, background: p.ink, opacity: 0.85 }} /> : null}
        </div>
      </div>
      <div style={{ position: "absolute", right: 104, top: (BH - 38) / 2 }}><Icon d={MIC} size={38} color={p.icon} /></div>
      <div style={{ position: "absolute", right: 22, top: (BH - 68) / 2, width: 68, height: 68, borderRadius: 16, background: `rgba(${RED},${ready ? 1 : 0.35})`,
        display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - press * 0.12})`, boxShadow: ready ? `0 0 ${24 + press * 30}px rgba(${RED},${0.35 + press * 0.4})` : undefined }}>
        <Icon d={SEND} size={34} color="#fff" stroke={2.2} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ scenes */
const Ground: React.FC<{ p: Pal; children?: React.ReactNode }> = ({ p, children }) => (
  <AbsoluteFill style={{ background: p.ground }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 55% at 50% 50%, ${p.glow} 0%, rgba(0,0,0,0) 70%)` }} />
    {children}
  </AbsoluteFill>
);

const Center: React.FC<{ y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, children, style }) => (
  <div style={{ position: "absolute", left: W / 2, top: y, ...style }}>{children}</div>
);

const Opening: React.FC<{ f: number; p: Pal }> = ({ f, p }) => {
  // "And get a real answer" stays and lifts as the box rises under it, then leaves as the question finishes
  const lift = k(f, T.box1, T.box1 + 18, SWING);
  const l2out = k(f, T.l2Out, T.l2Out + 12, IN);
  return (
    <Ground p={p}>
      {f < T.l2 ? (
        <Center y={H / 2 - 40}><TrackIn f={f} at={T.l1} text="Ask [spark] what to *take *next." font={inter} size={70} weight={500} stagger={6} ink={p.ink} accent={p.key} chips={{ spark: <SparkChip f={f} size={70} p={p} /> }} chipWidth={105} /></Center>
      ) : (
        <Center y={mix(H / 2 - 36, 330, lift) - l2out * 30} style={{ opacity: 1 - l2out, filter: l2out > 0 ? `blur(${l2out * 8}px)` : undefined }}>
          <TrackIn f={f} at={T.l2} text="And get a *real answer" font={inter} size={62} weight={500} stagger={5} ink={p.ink} accent={p.key} />
        </Center>
      )}
      <ChatBox f={f} p={p} q={Q1} riseAt={T.box1 + 10} typeAt={T.type1} sendAt={T.send1} cy={560} />
    </Ground>
  );
};

const Thread: React.FC<{ f: number; p: Pal; theme: Theme; rec: Rec }> = ({ f, p, theme, rec }) => {
  const { cx, cy, s } = camAt(f);
  const src = recAt(rec, theme, recTime(rec, f));
  // "In seconds." over the real wait, gone as the real answer starts
  const ansStart = T.cutA + (rec.marks.ans1 - rec.marks.send1 - REC_LAG) * PSC_FPS;
  const secsOn = f >= T.secs && f < ansStart + 12;
  const scrimA = f < T.cutB ? (1 - k(f, ansStart - 6, ansStart + 6, IN)) * k(f, T.cutA, T.cutA + 6, OUT) : 0;
  // the follow-up box rises over the thread
  const dim2 = f >= T.box2 && f < T.cutB ? k(f, T.box2, T.box2 + 14, OUT) * (1 - k(f, T.send2 + 2, T.cutB, IN)) : 0;
  const scrim = Math.max(scrimA * 0.85, dim2);
  return (
    <Ground p={p}>
      <div style={{ position: "absolute", left: W / 2 - cx * s, top: H / 2 - cy * s, width: 1440 * s, height: 900 * s, filter: dim2 > 0.05 ? `blur(${dim2 * 6}px)` : undefined }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%" }} />
      </div>
      {scrim > 0 ? <AbsoluteFill style={{ background: p.scrim, opacity: scrim }} /> : null}
      {secsOn ? (
        <Center y={H / 2 - 64}>
          <TrackIn f={f} at={T.secs} text="In *seconds." font={inter} size={124} weight={500} stagger={6} ink={p.ink} accent={p.key} shrinkAt={ansStart - 14} shrinkTo={0.6} />
        </Center>
      ) : null}
      {f >= T.box2 ? <ChatBox f={f} p={p} q={Q2} riseAt={T.box2} typeAt={T.type2} sendAt={T.send2} cy={H / 2} /> : null}
    </Ground>
  );
};

const End: React.FC<{ f: number; p: Pal }> = ({ f, p }) => {
  const glow = k(f, T.home, T.home + 30, OUT);
  return (
    <Ground p={p}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 34% 28% at 50% 52%, rgba(${RED},${0.3 * glow}) 0%, rgba(0,0,0,0) 70%)` }} />
      <SparkLockup f={f} at={T.logo} typeAt={T.type} homeAt={T.home} cx={W / 2} cy={H / 2} width={560} id="e" ink={p.logoInk} />
    </Ground>
  );
};

/* ------------------------------------------------------------------ the film */
const Film: React.FC<{ theme: Theme }> = ({ theme }) => {
  const f = useCurrentFrame();
  const p = PAL[theme];
  const rec = (theme === "dark" ? recDark : recLight) as unknown as Rec;
  return (
    <AbsoluteFill style={{ background: p.ground }}>
      {f < T.cutA ? <Opening f={f} p={p} /> : f < T.logo ? <Thread f={f} p={p} theme={theme} rec={rec} /> : <End f={f} p={p} />}
      <Bed total={PSC_FRAMES} on volume={0.3} />
      <Sfx at={T.l1} name="typewriter-hit-soft" volume={0.22} on />
      <Sfx at={T.l2} name="typewriter-hit-soft" volume={0.22} on />
      <Sfx at={T.box1} name="transition-soft" volume={0.28} on />
      {[0, 14, 28].map((d) => <Sfx key={`a${d}`} at={T.type1 + d} name="typewriter-hit-soft" volume={0.18} on />)}
      <Sfx at={T.send1} name="switch-tap" volume={0.4} on />
      <Sfx at={T.secs} name="bass-hit-short" volume={0.3} on />
      <Sfx at={T.ride[0]} name="data-scan" volume={0.2} on />
      <Sfx at={T.pushA[0]} name="swoosh-slow" volume={0.28} on />
      <Sfx at={T.box2} name="transition-soft" volume={0.28} on />
      {[0, 14, 28].map((d) => <Sfx key={`b${d}`} at={T.type2 + d} name="typewriter-hit-soft" volume={0.18} on />)}
      <Sfx at={T.send2} name="switch-tap" volume={0.4} on />
      <Sfx at={T.pushB[0]} name="swoosh-slow" volume={0.28} on />
      <Sfx at={T.logo + 8} name="bass-hit-short" volume={0.4} on />
      <Sfx at={T.home} name="chime-crystal" volume={0.35} on />
    </AbsoluteFill>
  );
};

export const ProofScreenCopy: React.FC = () => <Film theme="dark" />;
export const ProofScreenCopyLight: React.FC = () => <Film theme="light" />;
