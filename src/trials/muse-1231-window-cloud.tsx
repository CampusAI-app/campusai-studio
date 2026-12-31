// Dec 31 Muse pass proof: WindowCloud, from @jilrock1's 2026 recap reel. The clips are on Jacob's Mac only, so cut your own (the header says how).
// npx remotion render src/trials/muse-1231-window-cloud.tsx WindowCloud-Proof-9x16 out/muse1231/window-cloud.mp4 --gl=angle
import { Composition, registerRoot } from "remotion";
import { WindowCloud, WindowCloudProps, windowCloudFrames } from "../kit/effects/WindowCloud";

const film = (dir: string, name: string, count = 75) => ({ dir: `window-cloud/${dir}`, name, count });
const props = {
  folder: "2026", title: ["2026", "recap"],
  heroes: [film("trek", "The agents go looking"), film("roofs", "Roofs off"), film("mckeldin", "McKeldin in 8 layers"), film("coin", "The coin flip"), film("upgrade", "College got an upgrade"), film("tonight", "What's on tonight")],
  last: film("snow", "Miss campus yet?", 130),
  around: ["m-college", "m-floor", "m-night", "m-spiral", "m-throw", "m-vmh", "m-shuttle", "m-snow", "m-dorm", "n-rise"].map((n) => `window-cloud/still/${n}.jpg`),
  samples: 32,
} satisfies WindowCloudProps;
registerRoot(() => <Composition id="WindowCloud-Proof-9x16" component={WindowCloud} defaultProps={props} durationInFrames={windowCloudFrames(props.heroes.length)} fps={30} width={1080} height={1920} />);
