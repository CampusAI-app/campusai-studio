// Remotion entry for the Dec 8 cut-sounds proof (cues appear, strips, flash, word), kept out of Root.tsx.
// On Jacob's Mac public/ is huge: render with the Node API and symlinkPublicDir: true (see src/templates/LaptopNight.tsx).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { CS_FPS, CS_FRAMES, CutSoundsProof } from "./proof-cutsounds-1208";

const Root: React.FC = () => (
  <Composition id="CutSounds-Proof-9x16" component={CutSoundsProof} durationInFrames={CS_FRAMES} fps={CS_FPS} width={1080} height={1920} />
);

registerRoot(Root);
