// Remotion entry for the screen copy (2026-12-03, Muse, remade after Jacob's notes), kept out of Root.tsx.
//   npx remotion render src/trials/proof-screen-copy-entry.tsx ProofScreenCopy-16x9 out/proof-screen-copy.mp4
//   npx remotion render src/trials/proof-screen-copy-entry.tsx ProofScreenCopyLight-16x9 out/proof-screen-copy-light.mp4
import React from "react";
import { Composition, registerRoot } from "remotion";
import { PSC_FPS, PSC_FRAMES, ProofScreenCopy, ProofScreenCopyLight } from "./proof-screen-copy";

const Root: React.FC = () => (
  <>
    <Composition id="ProofScreenCopy-16x9" component={ProofScreenCopy} durationInFrames={PSC_FRAMES} fps={PSC_FPS} width={1920} height={1080} />
    <Composition id="ProofScreenCopyLight-16x9" component={ProofScreenCopyLight} durationInFrames={PSC_FRAMES} fps={PSC_FPS} width={1920} height={1080} />
  </>
);

registerRoot(Root);
