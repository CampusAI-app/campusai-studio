// Remotion entry for the screen copy (2026-12-03, Muse, remade after Jacob's note), kept out of Root.tsx.
//   npx remotion render src/trials/proof-screen-copy-entry.tsx ProofScreenCopy-9x16 out/proof-screen-copy.mp4
import React from "react";
import { Composition, registerRoot } from "remotion";
import { PSC_FPS, PSC_FRAMES, ProofScreenCopy } from "./proof-screen-copy";

const Root: React.FC = () => (
  <Composition id="ProofScreenCopy-9x16" component={ProofScreenCopy} durationInFrames={PSC_FRAMES} fps={PSC_FPS} width={1080} height={1920} />
);

registerRoot(Root);
