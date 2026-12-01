/**
 * Proofs for the Dec 1 Muse pass "Like" sends.
 * Settle-Proof-9x16 (MCvisuals' Opal, "Love this style"): the same three real event cards arriving two ways, a plain fade
 * on top and the Settle on the bottom (one at a time, long ease-out, the glow blooming after each lands).
 * SoundStack-Proof-9x16 (MCvisuals' Granola, "I love this"): the reference's own format, our film on top and its sound
 * stacks scrolling as lanes underneath, the playhead on what you hear.
 */
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { B, Bed, clampX } from "../kit/effects/shared";
import { Settle } from "../kit/effects/Settle";
import { SoundStack, SoundTimeline } from "../kit/effects/SoundStack";
import { LAUNCH_TYPE_FONT } from "../kit/effects/LaunchType";
import { WhatItRead, WIR, WIR_CUES } from "./WhatItRead";

export const PROOF = { settle: 180, sound: 210 };
const S = (n: string) => staticFile(`what-it-read/stills/${n}.png`);

const Label: React.FC<{ y: number; text: string }> = ({ y, text }) => (
  <div style={{ position: "absolute", left: 60, top: y, fontFamily: LAUNCH_TYPE_FONT, fontWeight: 500, fontSize: 40, color: B.color.inkSoft, letterSpacing: "-0.02em" }}>{text}</div>
);

const Cards: React.FC<{ y0: number; settle: boolean }> = ({ y0, settle }) => {
  const f = useCurrentFrame();
  const ev = { w: 820, h: Math.round((820 * 258) / 640) };
  const sm = { w: 330, h: Math.round((330 * 258) / 232) };
  const items = [
    { src: "ev-evercore", x: 540, y: y0 + 140 + ev.h / 2, ...ev, at: 14 },
    { src: "ev-bootcamp", x: 540 - 200, y: y0 + 170 + ev.h + sm.h / 2, ...sm, at: 30 },
    { src: "ev-fair", x: 540 + 200, y: y0 + 170 + ev.h + sm.h / 2, ...sm, at: 46 },
  ];
  return (
    <>
      {items.map((it) =>
        settle ? (
          <Settle key={it.src} at={it.at} x={it.x} y={it.y} w={it.w} h={it.h} radius={24}>
            <Img src={S(it.src)} style={{ width: it.w, height: it.h, display: "block" }} />
          </Settle>
        ) : (
          // before: all three fade in together, no travel, no light
          <div key={it.src} style={{ position: "absolute", left: it.x - it.w / 2, top: it.y - it.h / 2, width: it.w, height: it.h, borderRadius: 24, overflow: "hidden",
            opacity: interpolate(f, [14, 20], [0, 1], clampX) }}>
            <Img src={S(it.src)} style={{ width: it.w, height: it.h, display: "block" }} />
          </div>
        ),
      )}
    </>
  );
};

export const SettleProof: React.FC = () => (
  <AbsoluteFill style={{ background: B.color.bgDeep, backgroundImage: B.color.gradient }}>
    <Label y={70} text="Plain fade" />
    <Cards y0={20} settle={false} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 958, height: 2, background: "rgba(255,255,255,0.08)" }} />
    <Label y={1010} text="Settle, one at a time" />
    <Cards y0={960} settle />
  </AbsoluteFill>
);

const FROM = 128; // the send press, the step and the event cards
export const SoundStackProof: React.FC = () => {
  const cues = WIR_CUES.map((c) => ({ ...c, at: c.at - FROM })).filter((c) => c.at > -40 && c.at < PROOF.sound);
  const sc = 0.5;
  return (
    <AbsoluteFill style={{ background: "#0a0708" }}>
      <div style={{ position: "absolute", left: (1080 - WIR.w * sc) / 2, top: 40, width: WIR.w * sc, height: WIR.h * sc, overflow: "hidden", borderRadius: 26,
        boxShadow: "0 0 0 2px rgba(255,255,255,0.06)" }}>
        <div style={{ width: WIR.w, height: WIR.h, transform: `scale(${sc})`, transformOrigin: "0 0" }}>
          <Sequence from={-FROM} layout="none">
            <WhatItRead sound={false} />
          </Sequence>
        </div>
      </div>
      <SoundTimeline cues={cues} x={40} y={1040} w={1000} h={820} span={150} head={0.35} font={LAUNCH_TYPE_FONT} />
      <SoundStack cues={cues} />
      <Bed total={PROOF.sound} on volume={0.2} track="digital-clouds" />
    </AbsoluteFill>
  );
};
