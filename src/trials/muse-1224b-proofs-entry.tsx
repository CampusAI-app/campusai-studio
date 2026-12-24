// Dec 24 Muse pass, second round: SoftSheets, on real CampusAI cards.
// npx remotion render src/trials/muse-1224b-proofs-entry.tsx SoftSheets-Proof-16x9 out/muse1224b/soft-sheets.mp4 --gl=angle
import { Composition, registerRoot } from "remotion";
import { SHEETS_FRAMES, SoftSheetsProof } from "./muse-1224b-soft-sheets";

registerRoot(() => <Composition id="SoftSheets-Proof-16x9" component={SoftSheetsProof} durationInFrames={SHEETS_FRAMES} fps={30} width={1920} height={1080} />);
