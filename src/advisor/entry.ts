// Separate Remotion entry for The Advisor series, so Root.tsx is not edited.
// npx remotion render src/advisor/entry.ts AdvisorEp1-9x16 out/advisor/AdvisorEp1-9x16.mp4
import { registerRoot } from "remotion";
import { AdvisorRoot } from "./AdvisorEp1";

registerRoot(AdvisorRoot);
