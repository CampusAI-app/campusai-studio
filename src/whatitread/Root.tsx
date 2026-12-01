// Dec 1 Muse pass: the "what it read" post (Calbby, Olaf, Skromatic) and the Settle (Opal) and SoundStack (Granola) proofs.
import React from "react";
import { Composition } from "remotion";
import { WhatItRead, WIR } from "./WhatItRead";
import { SettleProof, SoundStackProof, PROOF } from "./Proofs";

export const WhatItReadRoot: React.FC = () => (
  <>
    <Composition id="PostWhatItRead-9x16" component={WhatItRead} durationInFrames={WIR.frames} fps={WIR.fps} width={WIR.w} height={WIR.h} />
    <Composition id="Settle-Proof-9x16" component={SettleProof} durationInFrames={PROOF.settle} fps={30} width={1080} height={1920} />
    <Composition id="SoundStack-Proof-9x16" component={SoundStackProof} durationInFrames={PROOF.sound} fps={30} width={1080} height={1920} />
  </>
);
