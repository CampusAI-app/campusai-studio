// Remotion entry for the Dec 1 Muse proofs (agent 2), kept out of Root.tsx.
//   npx remotion render src/trials/muse-1201-proofs-entry.tsx ProofDeskGrid-9x16 out/proof-desk-grid.mp4
import React from "react";
import { Composition, registerRoot } from "remotion";
import {
  M1201_FPS, PCN_FRAMES, PDG_FRAMES, PKP_FRAMES, PPF_FRAMES,
  ProofConstellation, ProofDeskGrid, ProofKeynotePocket, ProofPageFlight,
} from "./muse-1201-proofs";

const Root: React.FC = () => (
  <>
    <Composition id="ProofDeskGrid-9x16" component={ProofDeskGrid} durationInFrames={PDG_FRAMES} fps={M1201_FPS} width={1080} height={1920} />
    <Composition id="ProofKeynotePocket-9x16" component={ProofKeynotePocket} durationInFrames={PKP_FRAMES} fps={M1201_FPS} width={1080} height={1920} />
    <Composition id="ProofConstellation-9x16" component={ProofConstellation} durationInFrames={PCN_FRAMES} fps={M1201_FPS} width={1080} height={1920} />
    <Composition id="ProofPageFlight-9x16" component={ProofPageFlight} durationInFrames={PPF_FRAMES} fps={M1201_FPS} width={1080} height={1920} />
  </>
);

registerRoot(Root);
