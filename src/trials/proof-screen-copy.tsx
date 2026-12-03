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
 *   npx remotion render src/trials/proof-screen-copy-entry.tsx ProofScreenCopy-16x9 out/proof-screen-copy.mp4
 *   npx remotion render src/trials/proof-screen-copy-entry.tsx ProofScreenCopyLight-16x9 out/proof-screen-copy-light.mp4
 */
import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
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
export const PSC_FRAMES = 813;
const W = 1920;
const H = 1080;
const RED = "217, 32, 46"; // the product's red (the send gradient runs 217,32,46 to 182,27,40)
const inter = loadInter("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;
const SYS = 'ui-sans-serif, system-ui, -apple-system, "SF Pro Text", sans-serif'; // the chat's own font (computed on /ai)

const PAL = {
  dark: { ground: "rgb(14, 9, 10)", vignette: "rgba(0,0,0,0.55)", ink: "#f2f1ef", soft: "rgba(242,241,239,0.40)", key: "#ff4d5e",
    edge: "rgba(255,255,255,0.10)", icon: "rgba(242,241,239,0.50)", sendIdle: "rgba(255,255,255,0.05)", sendIdleIcon: "rgba(255,255,255,0.55)",
    bubble: "rgb(38, 31, 33)", bubbleInk: "rgba(242,241,239,0.92)", scrim: "rgba(14, 9, 10, 0.78)", chipBg: "rgba(255,255,255,0.06)", chipEdge: "rgba(255,255,255,0.14)", logoInk: "#f7efe6", grain: 0.07,
    logos: ["evercore.png", "deloitte.png", "smith-school.png"] }, // the product's own step chip: Evercore, Deloitte, the Maryland flag
  light: { ground: "rgb(244, 241, 236)", vignette: "rgba(120,90,80,0.10)", ink: "#1a1214", soft: "rgba(26,18,20,0.38)", key: "#d9202e",
    edge: "rgba(0,0,0,0.10)", icon: "rgba(26,18,20,0.45)", sendIdle: "rgba(0,0,0,0.05)", sendIdleIcon: "rgba(26,18,20,0.50)",
    bubble: "rgb(229, 225, 219)", bubbleInk: "rgba(26,18,20,0.88)", scrim: "rgba(244, 241, 236, 0.80)", chipBg: "#ffffff", chipEdge: "rgba(0,0,0,0.10)", logoInk: "#1a1214", grain: 0.05,
    logos: ["maryland-athletics.png", "smith-school.png", "umd.png"] }, // UMD marks (Jacob): the block M, the flag, UMD
};
type Pal = (typeof PAL)["dark"];

const Q1 = "What's happening on campus this week?";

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
  // round 6 (Jacob: "show the normal response first, then switch to cards, then switch to compare"): the answer
  // arrives as Text, then real taps in its own view switch, Cards then Compare, then the follow-up
  tapCards: 386,
  tapC: 448, // Compare
  tap: 529, // the follow-up button (each tap is the recording's real click)
  pushB: [676, 706] as const, // only once the follow-up answer has finished and sat a beat
  logo: 729,
  type: 741,
  home: 763,
};
const LAG = 0.08; // the cut lands this long after the real send
const SEG_B = 366; // the page sits idle between the Text answer finishing and the Cards tap: cut that wait out here

/* the real recording */
type Rec = { vh: number; marks: Record<string, number>; frames: { t: number; name: string }[] };
/** The product can paint a raw "**" for a moment as a bold run starts streaming. The recorder logs every stretch it is
 *  on screen (events-run.mjs, marks.raw); hold the frame before, so the bold text simply appears. Round 6: the Text
 *  view streams the event names in bold, so up to 0.24 s each (padded a frame either side). Everything else plays at real speed. */
const RAW: Record<Theme, [number, number][]> = {
  // read off every frame with Apple Vision text recognition (the page's own log lagged the paint): [last clean, first clean]
  dark: [[6.133, 6.433], [7.099, 7.349], [7.849, 8.0]],
  light: [[5.966, 6.233], [6.983, 7.149], [7.699, 7.849]],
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
const recTime = (rec: Rec, theme: Theme, f: number) => {
  const m = rec.marks;
  let t = f < SEG_B ? m.send1 + LAG + (f - T.cutA) / PSC_FPS : m.cards + (f - T.tapCards) / PSC_FPS;
  const hit = RAW[theme].find(([a, b]) => t >= a && t < b);
  if (hit) t = hit[0] - 0.001;
  return t;
};

/* the camera, in page CSS px (recorded in a window tall enough that the page never scrolls).
   Round 5 (Jacob: "I don't like that it's super zoomed in to just the pipeline, not to the rest of the chat response"):
   the whole response column is in frame at about 2x; the 8 and the 3 still read at that size. */
type Key = { t: number; cx: number; cy: number; s: number };
const KEYS: Key[] = [
  { t: T.cutA, cx: 735, cy: 390, s: 2.15 }, // the thinking at the top of the response, room below for the answer
  { t: 238, cx: 762, cy: 420, s: 2.0 }, // the logos and 8, then the 3, with the answer starting under them
  { t: 272, cx: 831, cy: 452, s: 1.75 }, // the whole answer as Text
  { t: T.tapCards, cx: 831, cy: 462, s: 1.75 },
  { t: T.tapC, cx: 831, cy: 486, s: 1.75 }, // Cards
  { t: 478, cx: 831, cy: 522, s: 1.45 }, // Compare; then out a little to the whole response (Jacob: zoom out, not scroll)
  { t: 500, cx: 831, cy: 528, s: 1.45 },
  { t: T.tap, cx: 640, cy: 800, s: 2.3 }, // and in on the follow-up as it is pressed
  { t: 560, cx: 831, cy: 900, s: 1.5 }, // out again as the follow-up turn appears
  { t: 600, cx: 831, cy: 1044, s: 1.75 }, // its steps and its answer
  { t: T.pushB[0], cx: 831, cy: 1046, s: 1.75 },
  { t: T.pushB[1], cx: 740, cy: 1066, s: 2.1 }, // onto the questions worth asking
  { t: T.logo, cx: 738, cy: 1066, s: 2.14 },
];
const camAt = (f: number) => {
  const keys = KEYS.map((q) => ({ t: q.t, cam: { cx: q.cx, cy: q.cy, cw: W / q.s } as PageCam }));
  const c = camAlong(f, keys);
  return { cx: c.cx, cy: c.cy, s: W / c.cw };
};
/** The pointer's path, page px: onto Compare in the view switch, then down to the follow-up button (both boxes measured
 *  as the recording clicked them). */
const PTR: { t: number; x: number; y: number }[] = [
  { t: 362, x: 1020, y: 560 },
  { t: T.tapCards - 2, x: 1228, y: 286 }, // Cards
  { t: 420, x: 1236, y: 300 },
  { t: T.tapC - 2, x: 1300, y: 286 }, // Compare
  { t: 488, x: 1180, y: 430 },
  { t: T.tap - 2, x: 462, y: 851 }, // the follow-up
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
const chipW = (size: number) => size * 0.86 * (1 + 2 * 0.7) + size * 0.32 + 3;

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
const Piece: React.FC<{ p: Pal; w: number; children: React.ReactNode }> = ({ p, w, children }) => (
  <div style={{ width: w, padding: "18px 22px", borderRadius: 22, background: p.bubble, border: `1.5px solid ${p.edge}`, fontFamily: SYS, color: p.ink,
    boxShadow: p === PAL.dark ? "0 18px 40px rgba(0,0,0,0.35)" : "0 18px 40px rgba(60,30,30,0.10)" }}>
    {children}
  </div>
);
const SCRAMBLE: { x: number; y: number; at: number; dx: number; dy: number }[] = [
  { x: 380, y: 200, at: 2, dx: -30, dy: -10 }, // the group chat
  { x: 1540, y: 210, at: 10, dx: 30, dy: -10 }, // the search
  { x: 390, y: 845, at: 18, dx: -30, dy: 10 }, // the email to an advisor
  { x: 1530, y: 850, at: 26, dx: 30, dy: 10 }, // the forum post
];
const SEARCH_Q = "umd finance events this week";
const Scramble: React.FC<{ f: number; p: Pal; outAt: number; to: { x: number; y: number } }> = ({ f, p, outAt, to }) => {
  const sq = SCRAMBLE[1];
  const typed = Math.max(0, Math.min(SEARCH_Q.length, Math.floor((f - sq.at - 8) * 1.2)));
  const pieces = [
    <div key="chat" style={{ display: "flex", gap: 14, alignItems: "flex-end" }}>
      <div style={{ width: 44, height: 44, borderRadius: "50%", background: `rgba(${RED},0.85)`, color: "#fff", fontFamily: SYS, fontSize: 20, fontWeight: 600,
        display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>P</div>
      <div>
        <div style={{ fontFamily: SYS, fontSize: 18, color: p.soft, marginBottom: 6, marginLeft: 6 }}>Priya · finance kids</div>
        <Piece p={p} w={440}><div style={{ fontSize: 27, lineHeight: 1.3 }}>anyone know what's actually going on this week?</div></Piece>
      </div>
    </div>,
    <Piece key="search" p={p} w={500}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 27 }}>
        <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={p.icon} strokeWidth={2.2} strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <span>{SEARCH_Q.slice(0, typed)}</span>
        {typed < SEARCH_Q.length || Math.floor(f / 15) % 2 === 0 ? <span style={{ width: 2.5, height: 30, background: p.ink, opacity: 0.8, marginLeft: -10 }} /> : null}
      </div>
    </Piece>,
    <Piece key="mail" p={p} w={500}>
      <div style={{ fontSize: 19, color: p.soft, marginBottom: 8 }}>To: Smith Career Center</div>
      <div style={{ fontSize: 26, fontWeight: 600, marginBottom: 8 }}>Any recruiting events this week?</div>
      <div style={{ fontSize: 21, color: p.soft, lineHeight: 1.35 }}>Hi, I'm a junior in finance and wanted to ask what's worth going to before break...</div>
    </Piece>,
    <Piece key="post" p={p} w={480}>
      <div style={{ fontSize: 19, color: p.soft, marginBottom: 8 }}>r/UMD · 2h</div>
      <div style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.3, marginBottom: 10 }}>What's actually worth going to this week?</div>
      <div style={{ fontSize: 19, color: p.soft }}>14 comments</div>
    </Piece>,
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
          <TrackIn f={f} at={T.l1} text="See what's happening [logos] this week." font={inter} size={68} weight={500} stagger={6} ink={p.ink} accent={p.key}
            chips={{ logos: <LogoChip p={p} size={68} /> }} chipWidth={chipW(68)} />
        </Center>
      ) : (
        <Center y={mix(H / 2 - 38, 330, lift) - l2out * 30} style={{ opacity: 1 - l2out, filter: l2out > 0 ? `blur(${l2out * 8}px)` : undefined }}>
          <TrackIn f={f} at={T.l2} text="And what's *worth *your *time" font={inter} size={62} weight={500} stagger={5} ink={p.ink} accent={p.key} />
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
      <Bed total={PSC_FRAMES} on volume={0.3} />
      <Sfx at={T.l1} name="typewriter-hit-soft" volume={0.22} on />
      <Sfx at={T.l2} name="typewriter-hit-soft" volume={0.22} on />
      <Sfx at={T.box1} name="transition-soft" volume={0.28} on />
      {[0, 14, 28].map((d) => <Sfx key={`a${d}`} at={T.type1 + d} name="typewriter-hit-soft" volume={0.18} on />)}
      <Sfx at={T.send1} name="switch-tap" volume={0.4} on />
      <Sfx at={T.secs} name="bass-hit-short" volume={0.3} on />
      <Sfx at={202} name="data-scan" volume={0.2} on />
      <Sfx at={237} name="paper-slide" volume={0.28} on />
      <Sfx at={T.tapCards} name="switch-tap" volume={0.35} on />
      <Sfx at={T.tapC} name="switch-tap" volume={0.35} on />
      <Sfx at={470} name="swoosh-slow" volume={0.22} on />
      <Sfx at={T.tap} name="switch-tap" volume={0.4} on />
      <Sfx at={T.pushB[0]} name="swoosh-slow" volume={0.25} on />
      <Sfx at={T.logo + 8} name="bass-hit-short" volume={0.4} on />
      <Sfx at={T.home} name="chime-crystal" volume={0.35} on />
    </AbsoluteFill>
  );
};

export const ProofScreenCopy: React.FC = () => <Film theme="dark" />;
export const ProofScreenCopyLight: React.FC = () => <Film theme="light" />;
