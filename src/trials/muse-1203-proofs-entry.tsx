// Remotion entry for the Dec 3 Muse proof, kept out of Root.tsx.
//   npx remotion render src/trials/muse-1203-proofs-entry.tsx ProofCompView-9x16 out/proof-comp-view.mp4
import React from "react";
import { Composition, registerRoot } from "remotion";
import { M1203_FPS, PCV_FRAMES, ProofCompView } from "./muse-1203-proofs";

const Root: React.FC = () => (
  <>
    <Composition id="ProofCompView-9x16" component={ProofCompView} durationInFrames={PCV_FRAMES} fps={M1203_FPS} width={1080} height={1920} />
  </>
);

registerRoot(Root);
