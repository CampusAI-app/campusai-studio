/**
 * CutSounds-Proof-9x16 (2026-12-08). A proof, not a post: the four new cue kinds in cues.ts (appear, strips, flash,
 * word), each played on the one move it belongs to, through the real Score with no music so the cues are heard alone.
 * From a Muse send, @1cho.mejia's "Top 5 Sound Effects" TikTok (tiktok.com/@1cho.mejia/video/7702147845599579393),
 * whose point is that a sound effect is shown on its own cut. Timings are the reel's, measured off its frames.
 * Real captures only: an Events card, the calendar week, the campus lawn.
 *
 *   Render with the Node API and symlinkPublicDir: true (public/ is huge on Jacob's Mac), entry
 *   src/trials/proof-cutsounds-1208-entry.tsx, composition CutSounds-Proof-9x16.
 */
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Score } from "../system/sound/Score";
import type { SoundEvent } from "../system/sound/cues";
import { INTER } from "../kit/parts";
import { B, OUT, clampX, k, mix } from "../kit/effects/shared";
import { glow, useBrandFonts } from "../kit/brand";

export const CS_FPS = 30;
export const CS_FRAMES = 270;

// beat windows, film frames
const APPEAR = { from: 0, hit: 26, to: 66 };
const STRIPS = { from: 66, first: 76, gap: 4, n: 5, slide: 7, to: 126 };
const FLASH = { from: 126, cut: 132, to: 174 };
const WORDS = { from: 174, first: 184, gap: 8, to: CS_FRAMES };
const WORD_LIST = ["Your", "whole", "week,", "sorted", "by", "CampusAI."];

const stripLand = (i: number) => STRIPS.first + i * STRIPS.gap;
const wordAt = (i: number) => WORDS.first + i * WORDS.gap;

export const CUT_SOUND_EVENTS: SoundEvent[] = [
  { kind: "appear", frame: APPEAR.hit, name: "appear: the event card" },
  ...Array.from({ length: STRIPS.n }, (_, i): SoundEvent => ({ kind: "strips", frame: stripLand(i), index: i, name: `strip ${i + 1}` })),
  { kind: "flash", frame: FLASH.cut, name: "flash: cut to the lawn" },
  ...WORD_LIST.map((w, i): SoundEvent => ({ kind: "word", frame: wordAt(i), index: i, name: `word: ${w}` })),
];

const Label: React.FC<{ title: string; line: string; from: number; to: number }> = ({ title, line, from, to }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const o = k(f, from, from + 8);
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", opacity: o, fontFamily: INTER }}>
      <div style={{ color: B.color.ink, fontSize: 64, fontWeight: 700, letterSpacing: -1 }}>{title}</div>
      <div style={{ color: B.color.inkSoft, fontSize: 34, marginTop: 14 }}>{line}</div>
    </div>
  );
};

const CARD_W = 940;
const CARD_H = Math.round((420 / 1148) * CARD_W);

const AppearBeat: React.FC = () => {
  const f = useCurrentFrame();
  // stays under the strips until they have covered it, so the strips read as a transition, as in the reel
  if (f >= stripLand(STRIPS.n - 1) + 1) return null;
  // the reel: a glowing white silhouette for about a frame, then the real thing
  const sil = f >= APPEAR.hit - 1 && f <= APPEAR.hit + 1 ? 1 : f > APPEAR.hit + 1 ? Math.max(0, 1 - (f - APPEAR.hit - 1) / 4) : 0;
  const real = interpolate(f, [APPEAR.hit + 1, APPEAR.hit + 7], [0, 1], clampX);
  const s = mix(0.94, 1, k(f, APPEAR.hit + 1, APPEAR.hit + 14));
  const x = (1080 - CARD_W) / 2, y = (1920 - CARD_H) / 2;
  return (
    <>
      <Img src={staticFile("campus/ev-deloitte.png")}
        style={{ position: "absolute", left: x, top: y, width: CARD_W, height: CARD_H, opacity: real, transform: `scale(${s})`, borderRadius: 28 }} />
      {sil > 0 && (
        <div style={{ position: "absolute", left: x, top: y, width: CARD_W, height: CARD_H, borderRadius: 28, background: "#fff",
          opacity: sil, boxShadow: `0 0 80px 20px rgba(255,255,255,${0.55 * sil})` }} />
      )}
    </>
  );
};

const StripsBeat: React.FC = () => {
  const f = useCurrentFrame();
  if (f < STRIPS.from || f >= STRIPS.to) return null;
  const W = 1000, H = Math.round((1430 / 1924) * W), x0 = 40, y0 = (1920 - H) / 2, sw = W / STRIPS.n;
  return (
    <>
      {Array.from({ length: STRIPS.n }, (_, i) => {
        const land = stripLand(i);
        const t = k(f, land - STRIPS.slide, land);
        const dir = i % 2 === 0 ? 1 : -1; // alternate from below and above, as the reel's strips do
        const dy = (1 - t) * 1300 * dir;
        return (
          <div key={i} style={{ position: "absolute", left: x0 + i * sw, top: y0, width: sw + 1, height: H, overflow: "hidden",
            transform: `translateY(${dy}px)`, opacity: f < land - STRIPS.slide ? 0 : 1 }}>
            <Img src={staticFile("campus/cal-base.png")} style={{ position: "absolute", left: -i * sw, top: 0, width: W, height: H, maxWidth: "none" }} />
          </div>
        );
      })}
    </>
  );
};

const FlashBeat: React.FC = () => {
  const f = useCurrentFrame();
  if (f < FLASH.from || f >= FLASH.to) return null;
  const before = f < FLASH.cut;
  const white = f >= FLASH.cut ? Math.max(0, 1 - (f - FLASH.cut) / 5) : 0;
  const push = mix(1.08, 1, k(f, FLASH.cut, FLASH.to, OUT));
  return (
    <>
      {before ? (
        <Img src={staticFile("campus/cal-base.png")} style={{ position: "absolute", left: 40, top: (1920 - 743) / 2, width: 1000, height: 743 }} />
      ) : (
        <Img src={staticFile("post-living-campus/campus-lawn.jpg")}
          style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", transform: `scale(${push})` }} />
      )}
      {white > 0 && <AbsoluteFill style={{ background: "#fff", opacity: white }} />}
    </>
  );
};

const WordsBeat: React.FC = () => {
  const f = useCurrentFrame();
  if (f < WORDS.from) return null;
  const shown = WORD_LIST.filter((_, i) => f >= wordAt(i));
  const card = k(f, WORDS.from, WORDS.from + 8);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 640, height: 640, borderRadius: 48, background: B.color.surface,
      border: `1px solid rgba(255,255,255,0.08)`, boxShadow: `0 40px 120px ${glow(B, 0.25)}`, opacity: card,
      transform: `translateY(${(1 - card) * 40}px)`, display: "flex", alignItems: "center", justifyContent: "center", padding: 70 }}>
      <div style={{ fontFamily: INTER, fontSize: 96, fontWeight: 700, lineHeight: 1.12, letterSpacing: -2, color: B.color.ink, textAlign: "center" }}>
        {shown.map((w, i) => {
          const last = i === WORD_LIST.length - 1;
          const pop = k(f, wordAt(i), wordAt(i) + 4);
          return (
            <span key={w + i} style={{ display: "inline-block", marginRight: 26, color: last ? B.color.accent : undefined,
              transform: `translateY(${(1 - pop) * 14}px)`, opacity: pop }}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};

export const CutSoundsProof: React.FC = () => {
  useBrandFonts(B);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 0%, ${glow(B, 0.22)} 0%, ${B.color.bgDeep} 60%)` }}>
      <AppearBeat />
      <StripsBeat />
      <FlashBeat />
      <WordsBeat />
      <Label title="Appear" line="a charge, then the hit as it lands" from={APPEAR.from} to={APPEAR.to} />
      <Label title="Strips" line="one thud as each strip locks in" from={STRIPS.from} to={STRIPS.to} />
      {f < FLASH.cut && <Label title="Flash" line="a shutter on the hard cut" from={FLASH.from} to={FLASH.cut} />}
      <Label title="Words" line="one key per word" from={WORDS.from} to={WORDS.to} />
      <Score music={null} events={CUT_SOUND_EVENTS} />
    </AbsoluteFill>
  );
};
