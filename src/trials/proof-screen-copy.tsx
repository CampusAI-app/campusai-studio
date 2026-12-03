/**
 * Remade after Jacob's note (2026-12-03): "I basically want to copy it as much as we can instead of showing the full
 * product", "just the tv/monitor, not the screen that shows the computer and monitor and background", "it's mostly
 * just how the words move and then leading into the chat". From XZE Creative's "Spotify 2.0" film
 * (instagram.com/reel/DgPzBIGIfig), read frame by frame on Nov 27. Only what played on their TV, full frame, no room.
 *
 * Their words, beat for beat, made ours:
 *  - "See what your [faces] are playing." builds word by word, each word spread wide and pulling together, the faces
 *    inline as a word, the key word in the brand colour  ->  "Ask [the CampusAI spark] what to take next."
 *  - a hard cut to a small "And react to it"  ->  "And get a real answer"
 *  - a bigger "In real-time" that shrinks away  ->  "In seconds."
 * Then, where theirs went to the logo, ours leads into the chat: the real question typed into the real chat box, a whip
 * up as it sends, the steps, the answer streaming at real speed with the camera riding it, a push onto the first course,
 * and the logo.
 *
 * Product: the real /ai page of campusai-demo recorded at real speed on 2026-11-25 (public/post-desk-flow/chat2, from
 * post-desk-flow). The question and answer are the demo's own (films/post-desk-flow/facts.md). Never sped up, so
 * "In seconds." is what the recording shows: about 2.2 s from send to the first words of the answer.
 *   npx remotion render src/trials/proof-screen-copy-entry.tsx ProofScreenCopy-9x16 out/proof-screen-copy.mp4
 */
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Spark3D, SparkLockup } from "../kit/effects/DeskFlow";
import { TrackIn } from "../kit/effects/TrackIn";
import { camAlong, type PageCam } from "../kit/camera";
import { Bed, IN, OUT, SWING, Sfx, k, mix } from "../kit/effects/shared";
import rec from "../../public/post-desk-flow/chat2/frames.json";

export const PSC_FPS = 30;
export const PSC_FRAMES = 410;
const W = 1080;
const H = 1920;
const RED = "217, 32, 46";
const inter = loadInter("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

/* beats, frames */
const T = {
  l1: 6,
  l2: 76,
  l3: 102,
  l3Out: 114,
  chat: 128, // hard cut into the chat; the recording reads 0.85 s here (typing starts)
  send: 184, // recording 2.71 s
  whip: [184, 198] as const,
  stream: 250, // recording 4.9 s, the answer starts
  ride: [252, 284] as const,
  push: [300, 322] as const,
  cut: 332,
  star: 334,
  type: 346,
  home: 368,
};

/* the real recording */
const FR = rec.frames as { t: number; name: string }[];
const recAt = (t: number) => {
  let lo = 0, hi = FR.length - 1;
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1;
    if (FR[m].t <= t) lo = m;
    else hi = m - 1;
  }
  return `post-desk-flow/chat2/${FR[lo].name}`;
};

/* the camera over the 1440 x 900 page (CSS px): centre and scale, eased between keys */
type Key = { t: number; cx: number; cy: number; s: number };
const KEYS: Key[] = [
  { t: T.chat, cx: 500, cy: 815, s: 2.4 }, // the chat box, the question typing
  { t: 176, cx: 520, cy: 815, s: 2.5 },
  { t: T.whip[0], cx: 520, cy: 815, s: 2.5 },
  { t: T.whip[1], cx: 1120, cy: 135, s: 2.4 }, // whip up onto the sent question
  { t: 214, cx: 1110, cy: 138, s: 2.45 },
  { t: 236, cx: 560, cy: 178, s: 2.4 }, // across to the steps ("Checking your degree audit")
  { t: T.stream, cx: 565, cy: 185, s: 2.35 },
  { t: T.ride[1], cx: 590, cy: 300, s: 2.05 }, // ride down with the answer as it streams
  { t: T.push[0], cx: 590, cy: 310, s: 2.05 },
  { t: T.push[1], cx: 540, cy: 262, s: 2.6 }, // push onto BMGT434, its start on the left edge
  { t: T.cut, cx: 534, cy: 262, s: 2.7 },
];
const camAt = (f: number) => {
  // camAlong works on {cx, cy, cw}; carry the scale as a view width
  const keys = KEYS.map((q) => ({ t: q.t, cam: { cx: q.cx, cy: q.cy, cw: W / q.s } as PageCam }));
  const c = camAlong(f, keys);
  return { cx: c.cx, cy: c.cy, s: W / c.cw };
};

const SparkChip: React.FC<{ f: number; size: number }> = ({ f, size }) => (
  <div style={{ width: size * 1.5, height: size * 1.0, borderRadius: 999, border: `2px solid rgba(${RED},0.55)`, background: "#140709", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${size * 0.5}px rgba(${RED},0.35)` }}>
    <Spark3D size={size * 0.72} ry={Math.sin(f / 9) * 28} id="chip" glow={0.6} depth={4} />
  </div>
);

const Words: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 45% at 50% 50%, #12070a 0%, #050304 70%)`, justifyContent: "center", alignItems: "center" }}>
    {f < T.l2 ? <TrackIn f={f} at={T.l1} text="Ask [spark] what to *take *next." font={inter} size={58} weight={500} stagger={6} chips={{ spark: <SparkChip f={f} size={58} /> }} /> : null}
    {f >= T.l2 && f < T.l3 ? <TrackIn f={f} at={T.l2} text="And get a *real answer" font={inter} size={46} weight={500} stagger={4} /> : null}
    {f >= T.l3 ? <TrackIn f={f} at={T.l3} text="In seconds." font={inter} size={104} weight={500} stagger={5} shrinkAt={T.l3Out} shrinkTo={0.6} /> : null}
  </AbsoluteFill>
);

const Chat: React.FC<{ f: number }> = ({ f }) => {
  const t = 0.85 + (f - T.chat) / PSC_FPS; // real speed, never stretched
  const { cx, cy, s } = camAt(f);
  const whip = k(f, T.whip[0], T.whip[1], SWING);
  const blur = Math.sin(Math.PI * whip) * 7;
  const press = f >= T.send - 2 && f < T.send + 6 ? Math.sin(((f - T.send + 2) / 8) * Math.PI) : 0;
  const fadeIn = k(f, T.chat, T.chat + 5, OUT);
  return (
    <AbsoluteFill style={{ background: "#050304" }}>
      <div style={{ position: "absolute", left: W / 2 - cx * s, top: H / 2 - cy * s, width: 1440 * s, height: 900 * s, opacity: fadeIn,
        filter: blur > 0.2 ? `blur(${blur}px)` : undefined, transform: `scale(${1 - press * 0.012})`, transformOrigin: `${cx * s}px ${cy * s}px`,
        WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 7%, #000 93%, transparent 100%)", maskImage: "linear-gradient(180deg, transparent 0%, #000 7%, #000 93%, transparent 100%)" }}>
        <Img src={staticFile(recAt(t))} style={{ width: "100%", height: "100%" }} />
      </div>
    </AbsoluteFill>
  );
};

const End: React.FC<{ f: number }> = ({ f }) => {
  const glow = k(f, T.home, T.home + 30, OUT);
  return (
    <AbsoluteFill style={{ background: "#050304" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 25% at 50% 52%, rgba(${RED},${0.35 * glow}) 0%, rgba(0,0,0,0) 70%)` }} />
      <SparkLockup f={f} at={T.star} typeAt={T.type} homeAt={T.home} cx={W / 2} cy={H / 2} width={620} id="e" />
    </AbsoluteFill>
  );
};

export const ProofScreenCopy: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#050304" }}>
      {f < T.chat ? <Words f={f} /> : f < T.cut ? <Chat f={f} /> : <End f={f} />}
      <Bed total={PSC_FRAMES} on volume={0.3} />
      <Sfx at={T.l1} name="typewriter-hit-soft" volume={0.22} on />
      <Sfx at={T.l2} name="typewriter-hit-soft" volume={0.22} on />
      <Sfx at={T.l3} name="bass-hit-short" volume={0.3} on />
      {[T.chat + 2, T.chat + 17, T.chat + 32].map((a) => <Sfx key={a} at={a} name="typewriter-hit-soft" volume={0.2} on />)}
      <Sfx at={T.send} name="switch-tap" volume={0.4} on />
      <Sfx at={T.whip[0]} name="air-woosh-quick" volume={0.35} on />
      <Sfx at={T.stream} name="data-scan" volume={0.22} on />
      <Sfx at={T.push[0]} name="swoosh-slow" volume={0.3} on />
      <Sfx at={T.star + 8} name="bass-hit-short" volume={0.4} on />
      <Sfx at={T.home} name="chime-crystal" volume={0.35} on />
    </AbsoluteFill>
  );
};
