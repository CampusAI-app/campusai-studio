// Remotion entry for the Dec 7 kinetic type proofs (TypeWall, BentWord), kept out of Root.tsx.
//   npx remotion render src/trials/proof-kinetic-1207-entry.tsx TypeWall-Proof-9x16 out/kit-typewall.mp4
//   npx remotion render src/trials/proof-kinetic-1207-entry.tsx BentWord-Proof-9x16 out/kit-bentword.mp4
// On Jacob's Mac public/ is huge: render with the Node API and symlinkPublicDir: true (see src/templates/LaptopNight.tsx).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { BentWordProof, K1207_FPS, K1207_FRAMES, TypeWallProof } from "./proof-kinetic-1207";

const Root: React.FC = () => (
  <>
    <Composition id="TypeWall-Proof-9x16" component={TypeWallProof} durationInFrames={K1207_FRAMES} fps={K1207_FPS} width={1080} height={1920} />
    <Composition id="BentWord-Proof-9x16" component={BentWordProof} durationInFrames={K1207_FRAMES} fps={K1207_FPS} width={1080} height={1920} />
  </>
);

registerRoot(Root);
