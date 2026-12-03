/**
 * ProofPartAndRise-9x16 (Muse pass 2026-12-03). A proof, not a post: the way words and cards come up in Venkk /
 * AfterMagics' CloudFit B2B film (instagram.com/p/DgfX7L_Ewxk), put in CampusAI context in 5 s with real captures already
 * in public/ (post-storyboard-final, Nov 24 demo). Beats follow the original's slide 1: one word, the word's letters
 * parting to the edges as cards rise out of the centre into the gap, a hard cut to a question sliding in and its answer
 * cards rising, a hard cut to the mark. Pale warm canvas. Silent.
 * Round 2 (Jacob, Dec 3: "I liked how the words and things came up. I didn't really like the dots around it, and that
 * doesn't really make sense for that"): the editor handles, anchor points and edge ticks are gone; the motion stays.
 *
 *   npx remotion render src/trials/muse-1203-proofs-entry.tsx ProofPartAndRise-9x16 out/proof-part-and-rise.mp4
 */
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { B, Shot, k, mix, shotHeight, type Capture } from "../kit/effects/shared";

export const M1203_FPS = 30;
export const PCV_FRAMES = 150;
const inter = loadInter("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

const DASH = { src: "post-storyboard-final/dashboard.png", image: { w: 2880, h: 1800 } };
const ANS = { src: "post-storyboard-final/answer.png", image: { w: 2880, h: 1800 } };
const cap = (base: { src: string; image: { w: number; h: number } }, x: number, y: number, w: number, h: number): Capture => ({ ...base, crop: { x, y, w, h } });
// boxes from post-storyboard-final/capture.json (CSS px, dpr 2), doubled to image px
const HEADER = cap(DASH, 520, 596, 700, 70); // "This week, I worked on 4 things for you"
const CARDS = [cap(DASH, 520, 678, 554, 248), cap(DASH, 1094, 678, 554, 248), cap(DASH, 1666, 678, 554, 248), cap(DASH, 2240, 678, 554, 248)];
const QUESTION = cap(ANS, 2296, 744, 504, 88); // "Which of my roles close soonest?"
const PICK = cap(ANS, 595, 1128, 601, 461); // Our pick, T. Rowe Price
const NO2 = cap(ANS, 1224, 1128, 600, 461); // No. 2, Bloomberg

const CX = 540;
const CY = 960;
const GROUND = "#EFEEEA";

/** A layer centred on (x, y). */
const Layer: React.FC<{ x: number; y: number; children: React.ReactNode; opacity?: number; scale?: number }> = ({ x, y, children, opacity = 1, scale = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${scale.toFixed(4)})`, opacity }}>{children}</div>
);

const Word: React.FC<{ text: string; spread: number }> = ({ text, spread }) => {
  // letters part to the edges as the cards rise in the gap (the original's 0.85 to 1.2 s)
  const letters = [...text];
  const mid = (letters.length - 1) / 2;
  return (
    <div style={{ display: "flex", fontFamily: inter, fontWeight: 500, fontSize: 92, color: "#1d1d1d", letterSpacing: -1.5, whiteSpace: "pre" }}>
      {letters.map((ch, i) => (
        <span key={i} style={{ display: "inline-block", transform: `translateX(${((i - mid) * spread * 95).toFixed(1)}px)`, opacity: 1 - Math.max(0, spread - 0.6) * 2.5 }}>
          {ch}
        </span>
      ))}
    </div>
  );
};

export const ProofPartAndRise: React.FC = () => {
  const f = useCurrentFrame();
  const drift = (i: number) => Math.sin(f / 16 + i * 1.7) * 4;

  // A + B: the word, then the word parts and the four cards rise out of the centre
  if (f < 74) {
    const spread = k(f, 26, 40);
    const cw = 470;
    const ch = shotHeight(CARDS[0], cw);
    const spots: [number, number][] = [[CX - 248, CY - ch / 2 - 14], [CX + 248, CY - ch / 2 - 14], [CX - 248, CY + ch / 2 + 14], [CX + 248, CY + ch / 2 + 14]];
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ background: GROUND }}>
          {spread < 1 ? (
            <Layer x={CX} y={CY}>
              <div style={{ padding: "6px 22px" }}><Word text="Your week" spread={spread} /></div>
            </Layer>
          ) : null}
          {f >= 28 ? (
            <Layer x={CX} y={CY - ch - 120 + drift(9)} opacity={k(f, 38, 46)}>
              <Shot shot={HEADER} width={640} radius={10} />
            </Layer>
          ) : null}
          {CARDS.map((c, i) => {
            const t = k(f, 28 + i * 3, 44 + i * 3);
            if (t <= 0) return null;
            const [tx, ty] = spots[i];
            return (
              <Layer key={i} x={mix(CX, tx, t)} y={mix(CY, ty, t) + drift(i)} scale={mix(0.55, 1, t)} opacity={Math.min(1, t * 2)}>
                <Shot shot={c} width={cw} radius={22} />
              </Layer>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // C: hard cut to a real question and the answer's cards rising
  if (f < 122) {
    const g = f - 74;
    const qw = 560;
    const aw = 410;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ background: GROUND }}>
          <Layer x={CX + 150 + mix(30, 0, k(g, 0, 10))} y={CY - 360 + drift(1)} opacity={k(g, 0, 6)}>
            <Shot shot={QUESTION} width={qw} radius={49} />
          </Layer>
          {[PICK, NO2].map((c, i) => {
            const t = k(g, 12 + i * 4, 28 + i * 4);
            if (t <= 0) return null;
            return (
              <Layer key={i} x={CX + (i === 0 ? -218 : 218)} y={mix(CY + 300, CY + 60, t) + drift(i + 3)} opacity={Math.min(1, t * 2)}>
                <Shot shot={c} width={aw} radius={20} />
              </Layer>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // D: hard cut to the mark
  const g = f - 122;
  const lw = 480;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: GROUND }}>
        <Layer x={CX} y={CY} scale={mix(0.94, 1, k(g, 0, 20))}>
          <div style={{ padding: "18px 26px" }}>
            <Img src={staticFile(B.logo!.onLight)} style={{ width: lw, height: lw / B.logo!.ratio, display: "block" }} />
          </div>
        </Layer>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
