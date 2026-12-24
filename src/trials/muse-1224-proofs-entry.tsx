// Dec 24 Muse pass proof: LetterCarry, from Bezier's "Bezier x Uber" reel.
// npx remotion render src/trials/muse-1224-proofs-entry.tsx LetterCarry-Proof-16x9 out/muse1224/letter-carry.mp4
// Captures: public/letter-carry (campusai-demo /ai and /map, Dec 24, light, sample student; films/letter-carry/lc-map.json
// and capture/letter-carry-ask.mjs).
import { Composition, registerRoot } from "remotion";
import { LCA, LetterCarryAgents } from "./letter-carry-agents";
import { LC, LetterCarry, LetterCarryProps } from "../kit/effects/LetterCarry";

const D = "letter-carry/";
const local = (p: [number, number][]): [number, number][] => p.map(([x, y]) => [x + 1700, y + 1400]);
const props: LetterCarryProps = {
  words: { open: "What’s _n today?", ask: "Just ask_", found: "Found one.", where: "E_actly where." },
  map: {
    src: D + "map.jpg", w: 3000, h: 3000, cross: [2297, 1800], road: "#BEC5D8",
    // Baltimore Ave and Campus Dr, top to bottom, read off the capture
    rise: { w: 78, line: local([[1400, -270], [1000, 45], [850, 180], [740, 275], [600, 395], [440, 505], [250, 640], [0, 830], [-600, 1290]]) },
    fall: { w: 48, line: local([[-700, 300], [-300, 335], [0, 352], [180, 346], [330, 352], [470, 376], [590, 412], [690, 470], [760, 530], [810, 600], [850, 680], [885, 780], [900, 900], [895, 1010], [880, 1300]]) },
    end: { scale: 0.64, top: 1262 },
  },
  ask: { frames: Array.from({ length: 17 }, (_, i) => `${D}ask-${String(i).padStart(2, "0")}.png`), w: 2076, h: 210, box: { x: 30, y: 30, w: 2016, h: 150 }, r: 60, send: { x: 1968, y: 105, r: 51 } },
  card: { src: D + "card.jpg", w: 1320, h: 2320, box: { x: 37, y: 54, w: 1258, h: 2216 }, r: 50, press: { x: 88, y: 2113, w: 674, h: 120 } },
};
registerRoot(() => (
  <>
    <Composition id="LetterCarry-Agents-16x9" component={LetterCarryAgents} durationInFrames={LCA.end} fps={30} width={1920} height={1080} />
    <Composition id="LetterCarry-Proof-16x9" component={LetterCarry} defaultProps={props} durationInFrames={LC.end} fps={30} width={1920} height={1080} />
  </>
));
