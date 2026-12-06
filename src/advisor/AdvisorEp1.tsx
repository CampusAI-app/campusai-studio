/**
 * The Advisor, episode 1: internships (2026-12-04, Muse send: the @pr0ject47 "brand storytelling in 60 seconds" TikTok,
 * Jacob: "let's do one of these for campus ai"). Same format as the original: a vintage man talks to camera in an old
 * office, a two-line title band above the picture, yellow italic phrase captions on the picture, hard cuts between three
 * framings (standing, seated, seated closer). When he names CampusAI the film cuts away to the REAL product, big
 * (2026-12-05, Jacob: the small pop-ups "don't look so good... rather show it, maybe asking the chat or showing the job
 * match"), and round 4 the live demo chat (pipeline, cards, Text, Compare) and the whole Job Match page, see Cutaway.
 *
 * The man is an invented character (Gemini image, Flow / Omni 1.2 Flash for the talking clips). He is not modelled on
 * any real person. Post with the platform's AI-generated label on.
 *
 * Timings live in public/advisor-ep1/edit.json, written by scripts/advisor-edit.py from the clips' measured loudness.
 * Render: npx remotion render src/advisor/entry.ts AdvisorEp1-9x16 out/advisor/AdvisorEp1-9x16.mp4
 */
import React from "react";
import { AbsoluteFill, Composition, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { brand as getBrand, camAlong, clampCam, FlowRecording, LogoEnd, PointerAt, pointerAt, toCanvas } from "../kit";
import type { PageCam } from "../kit";
import chatRec from "../../public/advisor-ep1-chat/flow/frames.json";
import jobsRec from "../../public/advisor-ep1-jobs/flow/frames.json";
import edit from "../../public/advisor-ep1/edit.json";

const { fontFamily: POPPINS } = loadPoppins("normal", { weights: ["700"] });
const { fontFamily: MONT } = loadMontserrat("italic", { weights: ["600"] });

const FPS = 30;
const W = 1080;
const H = 1920;
const B = getBrand("campusai");
const DIR = "advisor-ep1";

// picture band, 16:9 at full width, as in the original's letterboxed crop
const PIC_H = Math.round((W * 9) / 16);
const PIC_TOP = 620;

type Seg = { src: string; from: number; to: number; zoom?: number; fx?: number; fy?: number };
type Cap = { text: string; start: number; end: number };
type Cut = { kind: "chat" | "jobs"; start: number; end: number; from?: number; speed?: number };
type Edit = { segments: Seg[]; captions: Cap[]; cutaways: Cut[]; logoAt: number; total: number; title: [string, string]; accent: string };
const E = edit as Edit;

const sec = (s: number) => Math.round(s * FPS);

const Title: React.FC = () => {
  const [a, b] = E.title;
  const word = (line: string) =>
    line.split(" ").map((w, i) => (
      <span key={i} style={{ color: w.replace(/[^a-z]/gi, "").toLowerCase() === E.accent ? B.color.accent : "#FFFFFF" }}>
        {w}{" "}
      </span>
    ));
  return (
    <div style={{ position: "absolute", top: PIC_TOP - 200, left: 60, right: 60, textAlign: "center", fontFamily: POPPINS,
      fontWeight: 700, fontSize: 62, lineHeight: 1.18, letterSpacing: -0.5 }}>
      <div>{word(a)}</div>
      <div style={{ color: B.color.accent }}>{b}</div>
    </div>
  );
};

// Old-footage look (2026-12-05, Jacob: "too good a quality... see how it's a little grainy?"). Measured on the
// original: about 3 to 10 times less fine detail than the Flow clips (Laplacian variance at the same size), the look
// of standard-definition film blown up, darker and warmer than the clips. So the picture is softened, darkened and warmed,
// and carries moving grain and a soft vignette. Type and pop-ups stay sharp, as the original's overlays are.
const SOFT = 1.7; // px blur at 1080 wide: soft, not out of focus
const GRAIN = 0.65;

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const seed = (f * 7919) % 997; // new grain every frame
  const id = `adv-grain-${seed}`;
  return (
    <svg width={W} height={PIC_H} style={{ position: "absolute", inset: 0, opacity: GRAIN, mixBlendMode: "overlay" }}>
      <filter id={id}><feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={2} seed={seed} /><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncR type="linear" slope="2.6" intercept="-0.8" /><feFuncG type="linear" slope="2.6" intercept="-0.8" /><feFuncB type="linear" slope="2.6" intercept="-0.8" /></feComponentTransfer></filter>
      <rect width={W} height={PIC_H} filter={`url(#${id})`} />
    </svg>
  );
};

const Picture: React.FC = () => {
  let at = 0;
  return (
    <div style={{ position: "absolute", top: PIC_TOP, left: 0, width: W, height: PIC_H, overflow: "hidden", background: "#000" }}>
      <div style={{ position: "absolute", inset: 0, filter: `blur(${SOFT}px) contrast(1.06) saturate(0.95) sepia(0.2) brightness(0.88)`, transform: "scale(1.03)" }}>
        {E.segments.map((s, i) => {
          const dur = sec(s.to - s.from);
          const from = at;
          at += dur;
          const z = s.zoom ?? 1;
          return (
            <Sequence key={i} from={from} durationInFrames={dur}>
              <OffthreadVideo src={staticFile(`${DIR}/${s.src}`)} startFrom={sec(s.from)}
                style={{ width: W, height: PIC_H, transform: `scale(${z})`, transformOrigin: `${(s.fx ?? 0.5) * 100}% ${(s.fy ?? 0.5) * 100}%` }} />
            </Sequence>
          );
        })}
      </div>
      <Grain />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,10,0,0.5) 100%)" }} />
    </div>
  );
};

// over the product the captions sit low, clear of what the camera is showing
const CAP_AWAY = 1480;

const Caption: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = E.captions.find((x) => t >= x.start && t < x.end);
  if (!c) return null;
  const away = E.cutaways.some((x) => t >= x.start && t < x.end);
  return (
    <>
    {away && <div style={{ position: "absolute", left: 0, right: 0, top: CAP_AWAY - 90, height: 250,
      background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.62) 35%, rgba(0,0,0,0.62) 65%, rgba(0,0,0,0) 100%)" }} />}
    <div style={{ position: "absolute", top: away ? CAP_AWAY : PIC_TOP + PIC_H - 104, left: 40, right: 40, textAlign: "center", fontFamily: MONT,
      fontStyle: "italic", fontWeight: 600, fontSize: 50, color: "#F5E663",
      textShadow: "0 2px 0 rgba(0,0,0,0.85), 0 0 12px rgba(0,0,0,0.75)" }}>
      {c.text}
    </div>
    </>
  );
};

// The cutaway: the real CampusAI web page, full screen and never shrunk (2026-12-05, Jacob on round 4: "you're trying to
// fit it into a screen... it shrinks it... make sure you don't try to shrink it", then "this is supposed to be a web").
// The demo is recorded as a laptop page (1280 x 800, 3x sharp, npm run flow advisor-ep1-chat / advisor-ep1-jobs) and a
// camera moves over it, filling the 9:16 frame: the view is at most 450 page px wide, so the page shows at 2.4x or more,
// bigger than it looks on a laptop. The camera goes where he is talking: the question, the pipeline, the cards, Text,
// Compare, then Job Match. Camera keys are in recording seconds, so a re-cut of the edit keeps them.
// Job Match (1180 x 800 page, so "Why this fits you" fits the view): the list's top match, then across to its
// "Why this fits you" as the page scrolls (2.8 s)
const JOBS_CAM: { t: number; cam: PageCam }[] = [
  { t: 0, cam: { cx: 435, cy: 400, cw: 450 } },
  { t: 2.3, cam: { cx: 435, cy: 400, cw: 450 } },
  { t: 3.0, cam: { cx: 872, cy: 400, cw: 450 } },
];
// The chat (1280 x 800 page, recording seconds): the box as the question is typed, then along the pipeline, the
// Capital One card then Deloitte's, the Text answer's first role, and Compare's Capital One column then Deloitte's.
const at = (cx: number, cw = 450, cy = 400): PageCam => ({ cx, cy, cw });
const CHAT_CAM: { t: number; cam: PageCam }[] = [
  { t: 0, cam: at(450, 400, 445) },
  { t: 4.55, cam: at(450, 400, 445) },
  { t: 4.75, cam: at(490) },
  { t: 5.15, cam: at(490) },
  { t: 5.65, cam: at(660) },
  { t: 6.2, cam: at(535) },
  { t: 7.3, cam: at(535) },
  { t: 8.0, cam: at(1013) },
  { t: 16.8, cam: at(512) },
  { t: 20.7, cam: at(535) },
  { t: 21.7, cam: at(535) },
  { t: 22.4, cam: at(1010) },
];
type Rec = { vw: number; vh: number; moves?: Parameters<typeof pointerAt>[0] };
const RECS: Record<Cut["kind"], { src: string; file: Rec; keys: { t: number; cam: PageCam }[] }> = {
  chat: { src: "advisor-ep1-chat/flow/frames.json", file: chatRec as Rec, keys: CHAT_CAM },
  jobs: { src: "advisor-ep1-jobs/flow/frames.json", file: jobsRec as Rec, keys: JOBS_CAM },
};

const Cutaway: React.FC<{ c: Cut }> = ({ c }) => {
  const f = useCurrentFrame();
  const a = sec(c.start);
  const b = sec(c.end);
  if (f < a || f >= b) return null;
  const r = RECS[c.kind];
  const rt = (c.from ?? 0) + ((f - a) / FPS) * (c.speed ?? 1);
  const view = { x: 0, y: 0, w: W, h: H };
  const cam = clampCam(camAlong(rt, r.keys), { w: r.file.vw, h: r.file.vh }, { w: W, h: H });
  const s = W / cam.cw;
  const pt = r.file.moves?.length ? pointerAt(r.file.moves, rt) : null;
  const at = pt?.p ? toCanvas(cam, view, pt.p.x, pt.p.y) : null;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: W / 2 - cam.cx * s, top: H / 2 - cam.cy * s, width: r.file.vw * s, height: r.file.vh * s }}>
        <Sequence from={a} layout="none">
          <FlowRecording src={r.src} from={c.from ?? 0} speed={c.speed ?? 1} fit="cover" pointer={false} />
        </Sequence>
      </div>
      {at && <PointerAt x={at.x} y={at.y} since={pt!.since} accent={B.color.accent} size={56} />}
    </AbsoluteFill>
  );
};

export const AdvisorEp1: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Picture />
      <Title />
      {E.cutaways.map((c, i) => <Cutaway key={i} c={c} />)}
      <Caption />
      <LogoEnd brand={B} at={Math.min(sec(E.logoAt), durationInFrames - 1)} x={W / 2} y={PIC_TOP + PIC_H + 240} width={420} />
    </AbsoluteFill>
  );
};

export const AdvisorRoot: React.FC = () => (
  <Composition id="AdvisorEp1-9x16" component={AdvisorEp1} durationInFrames={sec(E.total)} fps={FPS} width={W} height={H} />
);
