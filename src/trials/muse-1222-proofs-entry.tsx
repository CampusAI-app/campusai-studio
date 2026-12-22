// The Dec 22 Muse pass proof, its own entry so Root.tsx is never touched.
// npx remotion render src/trials/muse-1222-proofs-entry.tsx SketchToObject-Proof-9x16 out/muse1222/sketch.mp4 --gl=angle
import React from "react";
import { Composition, registerRoot } from "remotion";
import { SKETCH, SketchToObject } from "../kit/effects/SketchToObject";

const Root: React.FC = () => (
  <Composition id="SketchToObject-Proof-9x16" component={SketchToObject} durationInFrames={SKETCH.end} fps={30} width={1080} height={1920}
    defaultProps={{ questions: ["What do I register for?", "Am I on track to graduate?", "What even fits me?"], button: "Ask CampusAI", screen: "howto/stills/jobmatch.jpg" }} />
);
registerRoot(Root);
