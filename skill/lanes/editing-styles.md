# Lane: editing styles (31 complete edits)

Added 2026-12-24 from Jacob's Muse send ("he has 31 different styles. We should just add those in"). They are Ryan
Simpson's own styles (github.com/ryansimmpson/reels-edit, MIT), kept as he built them, in `../editing-styles/` next to
the studio. Say the style's name and what to use: "edit this clip in the glass look", "make a museum poster about
drop deadlines". Set up once with `npm run editing-styles` (Mac only). See them move on the Studio site, Styles and
looks, filter Editing styles.

**These are the one thing that does not build in Remotion.** Each style has its own page, drawn and rendered by
HyperFrames (free, no account needed here). Everything else still builds in the studio.

## Pick one: what does the person have?

| Style | What they bring | What it makes | Shape |
|---|---|---|---|
| `split-screen-whiteboard` | A clip of them talking | Them on the bottom half, a paper whiteboard on top drawing what they say | Vertical |
| `numbered-list-overlay` | A clip of them talking | A numbered list builds above their head, one example card per item | Vertical |
| `gradient-backdrop-explainer` | A clip of them talking | Them cut out on a dark gradient, big words and simple diagrams behind | Vertical |
| `giant-text-behind-head` | A clip of them talking | One huge headline behind their head, said twice, a new entrance each time | Vertical |
| `stacked-word-captions` | A clip of them talking | Tight stacks of bold white words with a slow zoom | Vertical |
| `video-on-top-reaction` | A clip of them talking, and our own clips | Clips play on the top half while they talk underneath | Vertical |
| `dark-spotlight-text` | A clip of them talking | Them in a dark room under one soft light, with quiet type | Vertical |
| `glass-ui-graphics` | A clip of them talking | Them in front of glass phones and tiles, one colour world per sentence | Vertical |
| `big-word-app-cards` | A clip of them talking | One big word at a time with floating app cards | Vertical |
| `scrapbook-collage` | A clip of them talking | Paper cutouts, tape and torn edges around them | Vertical |
| `glowing-keywords` | A clip of them talking | Glowing words above their head, light trails that drop cards | Vertical |
| `chrome-serif-text` | A clip of them talking | Large chrome serif words over a dark, filmic frame | Vertical |
| `paper-pop-out` | A clip of them talking | Them on a strip of warm paper, their head breaking over the top edge | Vertical |
| `demo-board-shorts` | A clip of them talking | Them below, a clean board above showing each step | Vertical |
| `long-video-to-reels` | A long recording | Finds the best moments and cuts them into captioned reels | Vertical |
| `podcast-clip-styles` | A podcast or interview clip | A designed scene per sentence, in six looks: ledger, warm serif, amber caps, cyan glow, gold script, yellow caps | Both |
| `dreamy-landscape-explainer` | A topic | Soft dream landscapes with glass cards and a peach headline | Vertical |
| `museum-poster-reel` | A topic | Old prints and gold objects moving through poster layouts | Vertical |
| `paper-cutout-explainer` | A topic | Cut paper pictures on torn paper, told by a narrator | Vertical |
| `clean-grey-explainer` | A topic | Light grey, calm, one object at a time under the words | Vertical |
| `product-launch-promo` | A product or feature | A fast launch video | Vertical |
| `feature-news-reel` | A new feature | Explains it with its screen rebuilt | Vertical |
| `faceless-broll-reel` | B-roll | B-roll with bold list text on top | Vertical |
| `narrated-motion-graphics` | An idea | A narrated motion graphics film, in a loud and a soft look | Both |
| `saas-product-demo` | A product | A software demo with a moving cursor | Wide |
| `youtube-split-captions` | A wide clip of them talking | Key words split either side of the head, chapter cards | Wide |
| `youtube-hook-intro` | A finished long video | A 20 to 40 second opening from its best lines | Wide |
| `flower-collage-intro` | A wide clip of them talking | A collage opening with flowers, paper and film burns | Wide |
| `youtube-full-edit` | A raw long recording | The whole video: cuts, clean sound, figures over the footage | Wide |
| `youtube-broll-edit` | A raw long recording | The whole video, clean cuts and b-roll cards | Wide |
| `youtube-simple-cuts` | A raw long recording | The whole video, clean cuts and very little else | Wide |

When a request fits more than one, show the two or three that fit with a line on each, name a pick, and wait. For a
CampusAI reel, start from the on-camera ones: our playbook's proven opening is a student in the first frame.

## Run one

1. Read `../editing-styles/skills/<style>/SKILL.md`, then its `docs/style.md`, and follow its steps.
2. Put `../editing-styles/run` in front of every command it gives. That keeps usage reporting and self-updates off and
   puts projects in `../editing-styles/projects/`. Python is `~/.cache/reels-edit/venv/bin/python`.
3. **The starter scenes carry filler words.** Every word on screen is replaced with what the person says before anyone
   sees it.
4. Look at stills before the full render. One render at a time.
5. **Clear the temp files after each render:** `$TMPDIR/hyperframes-extract-cache-*`, up to about 10 GB each.
6. Deliver as `SKILL.md` says: `~/Desktop/Motion/<Mon D> videos/`, named by what it shows.

## Our rules win over his

`SKILL.md` and `rules/campusai.md` still apply. The ones his styles break by default:
- **The product is always the real one.** `feature-news-reel`, `saas-product-demo`, `product-launch-promo` and
  `demo-board-shorts` rebuild a screen in code. Use our captures (`npm run flow`, `npm run chat`) in those spots.
- **No fake window buttons or address bars.** The setup takes his window dots out. Never use his `browser` frame.
- **No monospace.** Swap JetBrains Mono, DM Mono and Geist Mono for Inter wherever a style uses one.
- **His accent is orange.** Ours is CampusAI red, set in the style's own colour settings at the start.
- **Every piece ends on our logo.** None of his do.
- **Words are the person's own, and facts are sourced.** His example claims, names and numbers never ship.
- Pictures from an image model and paid voices cost money: say the count and get a yes first. Our voice rule stands.
- Phone clips: his on-camera styles expect a wide clip. Our vertical ones need their sides filled out to 16:9
  first: stretch a thin strip of each edge. Never mirror the frame, it shows the person twice. Best of all, film wide. A clip needs to be at least 10 seconds for some of them.
