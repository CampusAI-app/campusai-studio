/**
 * The Advisor, episode 1: internships (2026-12-04, Muse send: the @pr0ject47 "brand storytelling in 60 seconds" TikTok,
 * Jacob: "let's do one of these for campus ai"). Same format as the original: a vintage man talks to camera in an old
 * office, a two-line title band above the picture, yellow italic phrase captions on the picture, hard cuts between three
 * framings (standing, seated, seated closer). Ours adds two pop-ups of the REAL Job Match screen (campusai-demo capture,
 * public/print/job-2-why.jpg) only while he names CampusAI, then the logo.
 *
 * The man is an invented character (Gemini image, Flow / Omni 1.2 Flash for the talking clips). He is not modelled on
 * any real person. Post with the platform's AI-generated label on.
 *
 * Timings live in public/advisor-ep1/edit.json, written by scripts/advisor-edit.py from the clips' measured loudness.
 * Render: npx remotion render src/advisor/entry.ts AdvisorEp1-9x16 out/advisor/AdvisorEp1-9x16.mp4
 */
import React from "react";
import { AbsoluteFill, Composition, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { brand as getBrand, LogoEnd } from "../kit";
import edit from "../../public/advisor-ep1/edit.json";

const { fontFamily: POPPINS } = loadPoppins("normal", { weights: ["700"] });
const { fontFamily: MONT } = loadMontserrat("italic", { weights: ["600"] });

const FPS = 30;
const W = 1080;
const H = 1920;
const B = getBrand("campusai");
const DIR = "advisor-ep1";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// picture band, 16:9 at full width, as in the original's letterboxed crop
const PIC_H = Math.round((W * 9) / 16);
const PIC_TOP = 620;

type Seg = { src: string; from: number; to: number; zoom?: number; fx?: number; fy?: number };
type Cap = { text: string; start: number; end: number };
type Pop = { src: string; start: number; end: number; w: number };
type Edit = { segments: Seg[]; captions: Cap[]; pops: Pop[]; logoAt: number; total: number; title: [string, string]; accent: string };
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

const Caption: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = E.captions.find((x) => t >= x.start && t < x.end);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", top: PIC_TOP + PIC_H - 104, left: 40, right: 40, textAlign: "center", fontFamily: MONT,
      fontStyle: "italic", fontWeight: 600, fontSize: 50, color: "#F5E663",
      textShadow: "0 2px 0 rgba(0,0,0,0.85), 0 0 12px rgba(0,0,0,0.75)" }}>
      {c.text}
    </div>
  );
};

const PopUp: React.FC<{ p: Pop }> = ({ p }) => {
  const f = useCurrentFrame();
  const a = sec(p.start);
  const b = sec(p.end);
  // in 300 ms out of a small rise, out 200 ms (exits a third faster)
  const inK = interpolate(f, [a, a + 9], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const outK = interpolate(f, [b - 6, b], [0, 1], { ...clamp, easing: (x) => x * x });
  if (f < a || f > b) return null;
  const k = inK * (1 - outK);
  return (
    <div style={{ position: "absolute", top: PIC_TOP + PIC_H + 70, left: (W - p.w) / 2, width: p.w, opacity: k,
      transform: `translateY(${(1 - inK) * 24 + outK * 8}px) scale(${0.97 + 0.03 * inK})`,
      borderRadius: 22, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)" }}>
      <Img src={staticFile(`${DIR}/${p.src}`)} style={{ display: "block", width: "100%", height: "auto" }} />
    </div>
  );
};

export const AdvisorEp1: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Picture />
      <Title />
      <Caption />
      {E.pops.map((p, i) => <PopUp key={i} p={p} />)}
      <LogoEnd brand={B} at={Math.min(sec(E.logoAt), durationInFrames - 1)} x={W / 2} y={PIC_TOP + PIC_H + 240} width={420} />
    </AbsoluteFill>
  );
};

export const AdvisorRoot: React.FC = () => (
  <Composition id="AdvisorEp1-9x16" component={AdvisorEp1} durationInFrames={sec(E.total)} fps={FPS} width={W} height={H} />
);
