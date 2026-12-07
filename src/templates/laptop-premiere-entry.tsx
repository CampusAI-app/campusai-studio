// Remotion entry for the "Laptop premiere" template (2026-12-07), kept out of Root.tsx.
// A new film is a new JSON file shaped like laptop-premiere.example.json, passed as props. three.js, so --gl=angle.
// On Jacob's Mac public/ is huge: render with the Node API and symlinkPublicDir: true, from studio/:
//   node ../films/laptop-premiere-proof/render.mjs out/my-film.mp4 Template-LaptopPremiere-9x16 path/to/my-film.json
// Elsewhere (add --timeout=120000 if a frame times out while the film on the glass loads):
//   npx remotion render src/templates/laptop-premiere-entry.tsx Template-LaptopPremiere-9x16 out/my-film.mp4 --gl=angle --props=path/to/my-film.json
import React from "react";
import { Composition, registerRoot } from "remotion";
import { LaptopPremiere, LP45_H, LP_FPS, LP_H, LP_W, calculateLaptopPremiereMetadata, laptopPremiereFrames, type LaptopPremiereProps } from "./LaptopPremiere";
import example from "./laptop-premiere.example.json";

const defaults = example as LaptopPremiereProps;

const Root: React.FC = () => (
  <>
    <Composition id="Template-LaptopPremiere-9x16" component={LaptopPremiere} durationInFrames={laptopPremiereFrames(defaults)} fps={LP_FPS} width={LP_W} height={LP_H}
      defaultProps={defaults} calculateMetadata={calculateLaptopPremiereMetadata} />
    {/* the same shot for the feed: the same lens cropped, the caption higher */}
    <Composition id="Template-LaptopPremiere-4x5" component={LaptopPremiere} durationInFrames={laptopPremiereFrames(defaults)} fps={LP_FPS} width={LP_W} height={LP45_H}
      defaultProps={defaults} calculateMetadata={calculateLaptopPremiereMetadata} />
  </>
);
registerRoot(Root);
