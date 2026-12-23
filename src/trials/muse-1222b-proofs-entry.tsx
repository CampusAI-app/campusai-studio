// The Dec 22 evening Muse pass proof, its own entry so Root.tsx is never touched.
// npx remotion render src/trials/muse-1222b-proofs-entry.tsx OneObject-Proof-16x9 out/muse1222b/one-object.mp4
// Captures: public/one-object (the phone app in the simulator and campusai-demo on the web, both Dec 22, demo student).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { OBJ, OneObject } from "../kit/effects/OneObject";
import { CAMPUSAI_MARK } from "../kit/effects/campusaiMark";

const D = "one-object/";
const Root: React.FC = () => (
  <Composition id="OneObject-Proof-16x9" component={OneObject} durationInFrames={OBJ.end} fps={30} width={1920} height={1080}
    defaultProps={{
      mark: CAMPUSAI_MARK,
      object: { front: D + "ticket-front.png", done: D + "ticket-added.png", back: D + "ticket-back.png", edge: D + "ticket-edge.png", w: 816, h: 1047, onPhone: { x: 48, y: 919, w: 816 }, tap: { x: 597, y: 971 } },
      phone: { dir: D + "phone", last: 323, keys: [[128, 0], [146, 7], [151, 15], [166, 100], [178, 183], [188, 211], [204, 280], [216, 318]] as [number, number][], tap: { x: 325, y: 1731 } },
      web: { before: D + "cal-without.jpg", after: D + "cal-with.jpg", w: 1440, h: 900, slot: { x: 1059.3, y: 423.5, w: 115.6, h: 80 } },
      tiles: [{ src: D + "t-job.jpg" }, { src: D + "t-degree.jpg" }, { src: D + "t-career.jpg" }, { src: D + "t-classes.jpg" }, { src: D + "t-money.jpg" }, { src: D + "t-life.jpg" }],
      tileCal: { x: 811, y: 122, w: 489, h: 412 },
      bar: { text: "All in one place.", faces: ["jobs", "classes", "events", "scholarships"].map((n) => D + n + ".webp") },
      words: { ask: "Just ask.", lift: "Worth going.", turn: "Here’s why.", tap: "One tap.", there: "It’s there.", end: "The AI agent system for college." },
    }} />
);
registerRoot(Root);
