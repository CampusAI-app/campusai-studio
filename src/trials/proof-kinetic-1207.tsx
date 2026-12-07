/**
 * TypeWall-Proof-9x16 and BentWord-Proof-9x16 (2026-12-07). Proofs, not posts: the two moves from @johnbucog_'s TikTok
 * (tiktok.com/@johnbucog_/video/7712539563553541397) that the kit did not have, set with CampusAI words over a pale floor and real footage
 * already in public/. Silent, 3 s each.
 * - TypeWall: the opening on a plain pale warm-grey floor (round 2; round 1 sat over broll/week-1092.mp4 and read
 *   cluttered), the camera pulling up and turning while "I have / over / 40 tabs / open / every / Sunday" stacks along
 *   the diagonal and the wall builds in a deeper red behind.
 * - BentWord: two students at their laptops (thanksgiving-reel/IMG_6963.mp4, dimmed warm), "and I / know exactly /
 *   where / it went" with the key words bent on a wave.
 *
 *   npx remotion render src/trials/proof-kinetic-1207-entry.tsx TypeWall-Proof-9x16 out/kit-typewall.mp4
 *   (on Jacob's Mac use the Node API with symlinkPublicDir: true, see src/templates/LaptopNight.tsx)
 */
import React from "react";
import { TypeWall, type TypeWallLine } from "../kit/effects/TypeWall";
import { BentWord, type BentWordItem } from "../kit/effects/BentWord";

export const K1207_FPS = 30;
export const K1207_FRAMES = 90;

// one phrase every 0.25 s, as the original's 0.2 to 0.3 s
const WALL: TypeWallLine[] = [
  { text: "I have", at: 0.1, size: 1.35 },
  { text: "over", at: 0.35, key: true },
  { text: "40 tabs", at: 0.6, key: true, size: 1.15 },
  { text: "open", at: 0.85 },
  { text: "every", at: 1.1 },
  { text: "Sunday", at: 1.35, key: true, shift: -0.35 },
];

// Round 2 (coordinator, Dec 7): over the busy outdoor shot it read cluttered and the tiles went pink. The original is red
// on a pale floor, so the proof is too: a plain warm-grey floor, no person, the stack crossing the frame on the diagonal
// as in the original's 1.5 s frame, the back tiles in a deeper red that never reads pink.
export const TypeWallProof: React.FC = () => (
  <TypeWall ground="#E6E1DA" keepClear={false} size={108} split={2} lean={0.25} tileColor="#7E1A20" tileOpacity={0.82} lines={WALL} />
);

const BENT: BentWordItem[] = [
  { text: "and I", at: 0.3, x: 300, y: 1290, rotate: -4 },
  { text: "know", at: 0.55, key: true, x: 420, y: 1430, rotate: -7 },
  { text: "exactly", at: 0.8, key: true, x: 520, y: 1620, rotate: -8, phase: 1.3 },
  { text: "where", at: 1.05, x: 560, y: 1800, rotate: -15 },
  { text: "it", at: 1.3, x: 950, y: 1670, rotate: 0 },
  { text: "went", at: 1.5, x: 935, y: 1550, rotate: -3 },
];

export const BentWordProof: React.FC = () => (
  <BentWord bg={{ clip: "thanksgiving-reel/IMG_6963.mp4", from: 0.5 }} dim={0.56} words={BENT} />
);
