# Lane: motion

No footage: kinetic type, logo builds, stat reveals, animated backgrounds, loops. Built in the
same studio, from the same kit, with the same rules.

## Where the pieces are
- **Names:** `Design/motion-vocabulary.md` Part 4. The families that matter here: Typography
  (112), Shape and vector (84), Broadcast and data (111, including 37 chart moves), Principles and
  timing (101). Look a move up from plain words with the one-liner in Part 4, and write its
  definition beside it in the shot list.
- **Exact keyframes:** Animista in Part 1 (662, all at `Design/parts-bin/animista/`), shrunk from
  landing-page distances to ours.
- **Shots with code:** `shots/` categories Opening and Brand, Typography, Data. Kit parts:
  `TypeLine`, `BlurLines`, `Odometer`, `NumberWheel`, `PatternField`, the logo moments.
- **Measured motion:** Raylight's title_text and logo_brand beat sheets
  (`Lucius/memory/motion-raylight-templates.md`).
- **Style:** Data Storytelling for numbers; Swiss Motion for type-led pieces.
- **Finished pieces to measure against:** posts.design, the launch films, clips, headers and post graphics
  1,350+ brands actually shipped, updated daily (free to browse with an account; filter by Launches, Feature,
  Teaser or Update). Before inventing a move, find two or three shipped pieces doing the same job, sheet their
  frames and name what each one does. Take the move, never the brand's assets. (2026-12-19, Muse send; Jacob:
  "LOVE this for motion design references".)

## How it differs from a product film
- There is no product to show, so the carrier object matters more: one shape or word every
  scene is made of, so nothing just cuts.
- Numbers on screen are still facts: every stat comes from `facts.md`.
- **Loops are the default here when the piece has no ending to land:** the last frame hands
  back to the first, checked by sheeting frame 0 beside the final frame. A piece that ends on
  the logo plays once and holds instead.
- Backgrounds stay calm: they sit behind everything, so slow drift, low contrast, nothing that
  competes with type.

## Named styles, one prompt each (2026-11-01)
Say the style and one subject: `/teardown the planner`, `/map-route Stamp to Iribe`. Our own build of
the names in Shaan Johari's reel; his prompts are gated and were never seen. **The style is the
structure, so a named style skips the idea and structure pitch.** It never skips the facts: every word
and number still goes in `films/<name>/facts.md` with its source, and if a source is missing, stop and
ask for it. Everything else in `SKILL.md` applies. All are vertical today. Feed and wide are not built.

To make one:
1. Copy the style's example from `src/styles/examples.ts` into `films/<name>/style.json`, change only
   the subject, and write `facts.md`. Each piece has its own folder, so nothing in `src/styles/` changes.
2. Render: `npx remotion render src/styles/entry.ts Style-<Name> out/<name>.mp4 --props=../films/<name>/style.json`
3. Run the review loop on the finished video, then deliver by the naming rule.

| Say | What it shows | What it needs | Keep it honest |
|---|---|---|---|
| `/teardown` | A real page comes apart into labelled plates, then closes | A capture from `public/pass/` with its `.json` boxes, and 3 or 4 sections | Labels are the page's own headings. Never rebuild the UI |
| `/paper-desk` | Real pages as printed sheets on a dark desk, one comes forward, a red pen circles the point | 3 captures and one thing to circle | Sheets are real captures. The circle marks something already on the page |
| `/headline` | A front page: headline stamps, camera pulls back, columns fill in | One true story, its source, one capture for the photo | The masthead is Campus Pulse, never an invented or real paper. Web has no Pulse yet, so never claim it |
| `/stat-chart` | One number grows while its line draws | A true series with a source | The pen drives the number. A line, never rising bars. Label what was actually counted |
| `/map-route` | Real buildings rise, the route draws, minutes count | `python3 scripts/map-route.py <name> "<from lat,lng>" "<to lat,lng>"` first, which bakes `public/styles/<name>.json` | OpenStreetMap credit stays on screen. Never present it as the product's map page, which is not working on the demo. Heights are estimated |
| `/ink-wash` | Red sun, ink mountains, then the title | A title of a few words | A title card, one thought. Drawn in code, on paper |
| `/pov-doodle` | A hand-drawn student, a POV line, sticky notes piling up while their face gets worse, then one line clears the pile | A POV line, 3 to 5 things that pile up, a payoff line | Each note is a real thing a student checks. The payoff names CampusAI but never draws its screens (real product only comes from captures). The person is Open Peeps (CC0) in `src/styles/peeps/`, so add a face or pose from CeamKrier/react-peeps there, never draw a new person by hand |
| `/flat-cartoon` | A flat lecture hall fills or empties as a true number moves, one person per N | A true series with a source, and what one person stands for | Every person is round(value / N) and the legend says N. The number never counts up from zero. Three flat brand colours, no outlines |
| `/paper-cutout` | A cut-paper storybook: a small student walks while hills, buildings and trees pop up and slide past in layers, the light going from afternoon to night, and the payoff lands at a lit window | 3 to 5 story beats (what pops up, its time of day, a caption), a payoff line with one red word, a smaller line under it | Every caption is a true thing from `facts.md`. The payoff names CampusAI but never draws its screens. The student is flat cut-paper shapes drawn in code, never a detailed person. One accent, the red backpack and the payoff word |
| `/chalkboard` | One academic idea at the board: a title, a formula, two cases side by side, a note, then the line naming CampusAI, all chalk writing itself on with dust | A title, a one-line framing, a formula (left side and a fraction), two cases (a big letter and a line or two each), a note, a payoff | Every line is a rule from a real source (the catalog, gened.umd.edu), quoted in `facts.md`. Chalk white plus ONE red chalk circle on the case that is the point. Headline and payoff in Zodiak, board work in Caveat |
| `/blueprint` | A plan drawn as an architect's elevation: one floor per year, one room per term, each dimensioned in credits, the camera riding up as it draws, then a pull back to a red overall dimension and a title block | Floors (label, two rooms, the room dimension), the overall height and width, title-block notes with their sources, a payoff | Never monospace or caps lettering, even though real blueprints use it: Zodiak, Inter, Caveat. The red overall dimension is the one accent. A dimension that is arithmetic says so in the notes |
| `/comic` | A student gag as a one-page comic: four panels ink on in reading order, Ben-Day dot shading, balloons pop, one red sound effect on a burst | A title, an opening caption and line, 3 or 4 things that pile up, a worse line, a short effect word, a payoff line | Every label that names a real thing is in `facts.md`. The payoff names CampusAI but never draws its screens. The cast is Open Peeps from `src/styles/peeps/`, never drawn by hand. The effect word is sentence case |
| `/type-slam` | Short true sentences, one card each, words slamming in one at a time while the frame shakes with each hit, then the CTA | 2 to 4 short sentences (one optional red word each), a source, a CTA | Every sentence is in `facts.md`. Cards hold for the reading rule, so the slam never outruns the read |
| `/split-flap` | A departures board: flap tiles clatter through letters and settle row by row into a true table, one row in red | A title, 3 to 6 rows (a short left and right column), a note, a source | The board's cells are fixed width, the letters are Inter, never monospace. Every row is a fact with a source |
| `/day-counter` | Days between two real dates rolling up on an odometer, a day strip riding underneath with flags popping as the count passes them | Two dated ends, 1 to 3 dates in between, a unit, a source | The count is worked out from the dates, never typed in. Dates come from the registrar or catalog |
| `/receipt` | A till receipt prints out of a slot line by line, dotted leaders to each amount, totals in bold, one red stamp | A header, 2 to 5 items (lines under each and an amount), totals, a stamp word, a source | Tabular Inter, never a monospace receipt face. Totals are the sum of the items. Say who the total is true for |
| `/before-after` | Two real captures of the same page, a divider flings across, settles, then sweeps back slowly, and a red ring finds what changed | Two captures from the same page and camera, the crop, the box that changed, a caption | Both pictures are real captures with the same framing. Never a made-ugly before. The caption is true on `main` |
| `/swiss-grid` | A Swiss style poster on paper: the grid draws, a red block slides in, one huge number and its facts snap into modules, the headline lands flush left | A headline, a hero number and its label, 2 or 3 smaller facts, a source | Every figure is in `facts.md`, worked out where it is arithmetic. Inter for figures, Zodiak for the headline |
| `/money-stack` | A true cost in parts, each a stack of bundles dropping in, the total counting up only as bundles land | Parts with whole dollar amounts, what one bundle is worth, a total label, a source | The total is the sum of the parts, and the legend says what a block is. Plain slabs, never drawn currency |
| `/iceberg` | The tip of an iceberg at the waterline with one label, the camera sinks layer by layer past what sits underneath, the deepest in red, then rises back | A tip (short name and a line), 2 to 4 things underneath, a source | Each layer is a fact from `facts.md`. Drawn in code, brand colours only |
| `/neon-silhouette` | A person drawn in red neon on a dark wall lights top to bottom, flickers and holds, then a neon line lights beside them | A face and body from `peeps/`, one or two short neon lines, a line under them, a source | The person is Open Peeps, never drawn by hand. Red tube, warm-ink core, no other neon colours |
| `/deep-time` | A timeline pulls back in stages so one small span (a term) shrinks to a red sliver inside a much longer history, dated marks appearing as the range reaches them | The small span, 1 to 3 wider stages with a caption each, dated marks, a closing line, a source | Every date is in `facts.md`. The scale is real: nothing is stretched to make the sliver look smaller |
| `/hologram` | A projector disc throws a red cone and a figure scans in as a flickering hologram, turning slightly | One true number and its label (or a real capture), a caption, a source | Red light and warm ink, never sci-fi cyan. A capture shown this way is still a real capture |
| `/ink-doodle` | Notes write themselves on ruled paper while a pen doodles on them: ticks, underlines, an arrow, one red circle on the number that matters | A title, 3 to 5 short notes each with a mark (tick, underline, arrow, circle), a source | Same boil as /pov-doodle. Caveat for the notes, Zodiak for the title. Each note is true |
| `/stick-story` | One hand-drawn scene at Maryland: a sign says who the student is, a bubble asks their question, the things they juggle blow in on the wind and circle their head, a phone pops in with the real logo, everything flies into it, a red circle lands and they lean back | A sign (who), the ask in their words, 3 or 4 short things, the answer line, a source | Student-first at Maryland (11/16). Same boil as /pov-doodle, the logo stays crisp. Caveat throughout. The answer line is true on `main` |
| `/iso-flow` | An isometric diagram: blocks rise one by one, channels draw between them, red packets run into the block they feed | 2 to 5 blocks on the iso grid (one the destination), the channels, a caption, a source | Every block and channel is something the product does on `main` today |
| `/turntable` | A real capture mounted on a slab spins one full turn on a lit turntable, light sweeping its face, and settles facing the camera | A real capture and its crop, a caption, a source | The face is the real capture, the back is the brand surface with the logo. Never a rebuilt screen |
| `/particle-logo` | Loose particles drift, then stream in and pack into the CampusAI wordmark exactly where the end card's logo lands | One line over the logo | Particles are sampled from the real logo file. A sting, so no claims |
| `/git-city` | A grid of true counts built as an isometric city: towers rise column by column, the camera drifts round, one column lights red | Rows (a label and one value per column), column labels, the column that matters, a caption, a source | Heights are the values. Not for commit or PR counts on CampusAI posts (Jacob: no code volume as proof) |
| `/agent-swarm` | A question in the middle, small agents fly out to the real sources, circle them, and stream back carrying the answer | A question, 3 to 5 sources the answer really reads, an answer line, a source | Only name sources the product actually reads for that answer. The agents are a picture, not a count |
| `/terminal-bloom` | A question typed at a prompt, Return, and the answers burst out as cards opening like petals | A command line, 3 to 6 results (some in red), a caption, a source | Drawn in Inter, never monospace, and never a fake terminal window |
| `/laptop-reveal` | The photoreal laptop opens as the camera rises from the desk, its screen already playing a real desktop recording, then a slow push in | A real desktop recording (`npm run flow`), a caption, a source | Desktop only (11/06). The device is `four/real-laptop.tsx` (CC-BY credit). Render with `--gl=angle` |
| `/notifications` | A bell rings and its badge counts while real notification rows drop in and stack, newest on top | A real desktop capture of the Notifications page and the row boxes to cut, a caption, a source | Rows are cut from the capture, never rebuilt. Only the kinds main ships |
| `/billboard` | A rainy night drive under an oxblood sky, tail lights smearing on the wet road, up to a lit billboard whose slats turn from a teaser to the ad: a real capture, a true headline and a pill, then back to red for the logo | A teaser, two road sign lines, a real capture and crop, a true headline, a real button label for the pill, a source | The capture is real, never rebuilt. The sign never names a real place or route (no map). The pill is the product's own label |
| `/branded-bag` | A matte black bag with the real logo rocks like a pendulum over pink clay paper, a serif headline types on, a hang tag carrying a real capture swings a beat behind, a rule-flanked date fades in, and the end card prints on the bag | Two headline lines, a real dated line with its source, a real capture crop for the tag | The tag is a real capture. The bag is a prop, never offered as merch or a giveaway. The date comes from the registrar or catalog |
| `/phone-alert` | Venetian-blind light drifts across an oxblood room, an alert card drops over a real capture standing on a plinth, the right button presses, a pill says what happened, and the slab turns to the page it opened | The notification's own title and body, two buttons, what the press really did, the capture on the plinth and the page it opens, a source | Only the notification kinds main ships (new matches, assignment moved, What's new). No phone chrome: CampusAI sends no phone push. The pill never claims more than the press does |
| `/countdown` | A dawn sky over a white podium holding a real capture, a counter's digits spin and stop in turn, then the seconds tick down while a search bar types the URL | A lead line, a dated target and the "as of" moment (both with offsets), the URL, the capture on the podium, a source | The count is worked out from the two times, never typed in, and the "as of" moment is on screen. Only real registrar or catalog dates, never made-up urgency. The podium never claims a feature for that date |
| `/photo-pile` | Real cards cut as instant photos drop onto tomato paper at loose angles until they cover it, then the camera pushes in and they scatter to reveal the real page, one huge number and a pill | One capture to cut the photos from and the crops, the clean shot underneath, the number, what it counts, a source | Every photo is a real crop. The number is the page's own count, ringed where the page shows it |
| `/basket` | A question in serif over bubblegum pink while real cards drop one by one into a red wire basket, each landing jostling it, then a pill with the answer | A small line, a headline with one red turn word, a capture and 3 to 5 crops, the answer pill, a source | The headline is a question, never a claim. Every item is a real crop and the pill uses the page's own words |
| `/spin-wheel` | A game-show wheel of real events spins down to a random wedge, the nameplate turns to "CampusAI picks with a reason", and the real card rises with its reason underlined and quoted | 6 to 10 real event names, the wedge it lands on, one real card capture with its reason line's box, the reason word for word, a source | Every wedge is a real listing. The card is a capture and the quote is its own words. Say whose reason it is (the demo's sample student) |
| `/perspective-floor` | Real pages lie single file on an oxblood floor running to a coral dusk horizon, and the file steps toward the camera one page at a time while the front page's own name sits in the sky | A short headline, 4 to 8 real page captures each with its sidebar name, a source | Every page is a real capture and every name is the product's own label. Leave Resume Review out unless the capture is checked for Sandy Spring (Bloop, via Muse, Nov 15) |
| `/spiral-scatter` | Real cards ride a leaning helix over rose silk, near ones big and sharp, far ones soft, climbing a slot at a time, then the spiral opens until they scatter and the one card that matters rises | A headline in the page's words, 6 to 12 real card crops, one hero crop, a source | Every card is a real crop, none covered by the chat bar. The hero is the page's own top card (Bloop, via Muse, Nov 15) |
| `/fan-shuffle` | One real card on red baize, the deck behind it fans out like a dealer's spread and gathers, then the table becomes a wall of real cards whose rows slide past each other as the camera pulls back | A one or two line headline with a true count, the hero card and 8 to 14 more in the page's own order, a source | Every card is a real crop in the page's order. The count is the page's own (Bloop, via Muse, Nov 15) |
| `/card-drop` | Real cards fall one by one as physics bodies under a crimson pool of light and pile up, the one that matters lands on top, and the camera pushes in and squares up on it | A one or two line headline, 3 to 8 real card crops, the hero crop (often the same card after the press), a source. Render with `--gl=angle` | Every card is a real crop with the page's own corners. The fall is Rapier, baked on a fixed timestep, so the same props always make the same pile (via Muse, Nov 15 trial, Jacob approved Nov 16) |
| `/paper-doc` | A Vox-style paper documentary on cream paper: each scene is one huge navy serif word with small lines on torn scraps above and below it, over cut-out pictures. Scene kinds: a title collage, a size comparison on a ruled axis (objects rise one by one, value pills with dashed guides), a torn map sheet with pins and a dashed route a cutout draws, a number counting up beside a flip calendar. Calm cuts, a red underline that draws itself | 3 to 5 scenes (kind, the line above, the word, the line below, and the kind's values), a source. Renders vertical (`Style-PaperDoc`) and wide (`Style-PaperDoc-Wide`) from the same props | Student-first at Maryland. Every value is in `facts.md`. A map only for a real place in a history story, never a CampusAI product claim (11/06). Product pictures are real captures as clippings, never drawn screens. Drawn shapes are generic cut paper, not likenesses ("Pencil to VOX" reel via Muse, Nov 18) |
| `/brick-world` | A toy-brick Maryland under a blue sky: a red brick banner drops with the student's line, a brick for every place they check piles up, sways and topples, then a brick screen lights and scrolls the real plan term by term while each term's brick clicks in under it | A student and their question, 3 to 5 places they check, the real plan as one tall capture (one panel per term), the answer, a source | Our own blocky student, no toy maker's name, logo or figure. The plan shows terms and courses, never the planner's disclaimer (11/17). Three.js, render with `--gl=angle` (Matt Penny's toy-brick look via Muse, Nov 17) |
| `/cgi-calm` | A calm dusk over still water: the student's question sits in the sky, a paper plane glides down, lands with a few rings and unfolds into a glass panel of the real chat answering it, reflected below | A student and their question, a real chat capture, one or two quiet lines that follow from the answer, a source | Plays it straight: no joke unless the screen causes it ("Finals week. Total calm." was rejected, 11/17). Sentence case serif, never wide caps. Three.js, `--gl=angle` (Matt Penny's "CGI Motion" via Muse, Nov 17) |
| `/clay-explainer` | A clay Maryland student on a pastel campus holds a phone showing the real product, says their line deadpan, the camera pushes in as the phone turns to glass, and clay pieces drop onto the real things on screen, each ringed in pink with red ripples and a two or three word caption | The student's line (1 or 2), a "what happens when" question, two captures of the same crop before and after a press, 3 to 6 steps (at most one drop), a source | The screen is never drawn: both pictures are captures and the boxes are measured from them. Three.js, `--gl=angle` (Matt Penny and Karam Mahaan via Muse, Nov 17) |
| `/glow-sketch` | Amber line art draws itself on black: McKeldin over its dotted reflection, the outline of the week in light, two paper planes carrying two feeds along dotted trails onto the real My Calendar capture as it fades up crisp | A student and their question, the two feeds, a two line answer, the real capture with its day columns and two landing marks, a source | Glow lives on the line art, never on the capture. Marcellus (Matt Penny via Muse, Nov 17) |
| `/low-poly` | A retro low-poly fly-through of McKeldin Mall: a chunky paper plane flies between blocky brick halls toward the dome, a "Quest log" billboard powers on with the real Planner capture, three title cards land | A real place, a student and their line, the answer, a real capture for the board, a source | Drawn at a third of the size with pixel snapping and dither; only the title cards and the capture are crisp. The console era is never named. Three.js, `--gl=angle` (Matt Penny via Muse, Nov 17) |
| `/minimal-line` | Black and white line art: a stick figure asks, a column builds one white rule per true count while a dot climbs it, the top rule is red, then the dot leaps onto the real card where the answer begins and rings open there | Three pairs of short lowercase lines (the student, the count, the answer), the true count, a real card and its landing point, a source | One rule per real unit, never rounded for looks. One white, one red (Karam Mahaan and Matt Penny via Muse, Nov 17) |
| `/pixel-art` | A pixel campus rises (McKeldin in brick), a student walks in and asks in a speech box, a red plane tows the page's own heading, a pixel phone rises with the real page on it, CampusAI answers and windows across campus turn red | A student and their question, the banner words, a two line answer, a real capture for the phone, a source | The capture stays crisp, never pixelated. Pixelify Sans, never a monospace face (Matt Penny via Muse, Nov 17) |
| `/rubber-hose` | A 1930s rubber-hose cartoon where every word is a thing: a red backpack (its zip pocket is its mouth) says a line one word per beat and handles each one, a word that is a ship, a word squeezed into a box, a word lifted as a barbell, then the pocket unzips and a real card rides out on its tongue | One sentence split as: two short words to camera, a word ending in SHIP, a 3 to 5 letter word to squeeze, a 4 to 6 letter word to lift, and a real card with its crop, a source | The card is a real capture, crisp, above the paint. The line is what a student says, never a product claim. Words sit on the track's own measured beats, so change `track`, never the timings (byeloya's reel via Muse, Dec 22) |
| `/red-pen` | A letter on old ruled paper gets marked up: a blue-black pen writes it, a red pen strikes words out, answers in brackets and draws on the people, then a real card is taped on, the red pen rings its reason, and the letter says that instead | 3 short lines with a word to strike or ring and the red answer to each, a question, a real card and the box to ring, the rewritten lines, a source | The rewritten letter only says what the ringed line says. The people are Open Peeps, one per ink. Never claim a cover letter writer: it is not on `main` (checked Dec 22) (byeloya's reel via Muse, Dec 22) |
| `/light-trial-reel` | Template from the Nov 24 trial reels: soft pink ground, frame 0 opens on the UMD M and the hook with the next line faint, a real product chip slides in, an optional student clip with captions, the wordmark, the real page with red outlines that lift off as cards, ending on "Made for Terps." over a sky | A hook (1 to 3 lines), real captures with the boxes to outline, optional clip and voice. Props explained in `src/templates/TrialReel.tsx`, render from `src/templates/trial-reel-entry.tsx` | Product templates (11/25) keep the real film's motion; only the content changes. Captures are fresh `npm run flow` recordings, never mockups |
| `/laptop-night` | Template from Feature Friday: a real laptop on a warm dark desk, real UMD pages pile onto the glass and collapse into the dashboard, captions build at the top with one red word, the camera pushes in until the named thing fills the width | The page captures, the dashboard, 4 to 10 beats (caption, capture, the box to push into), optional narration. Props in `src/templates/LaptopNight.tsx`, entry `src/templates/laptop-night-entry.tsx` | Same as above. Each caption names only what its capture shows |
| `/monitor-tour` | Template from Keynote round 3: the product at 1440 x 900 on a monitor in a dark room, a big line with one phrase in a red box above it, the chat answering, rows assembling, a live press, red pixel dissolves | A label, beats (each a chat or flow recording, parts or a still, and its line), an end line. Props in `src/templates/MonitorTour.tsx`, entry `src/templates/monitor-tour-entry.tsx` | Same as above. Recordings come from `npm run chat` and `npm run flow` on this computer |
| `/laptop-premiere` | Template from the evy.io laptop reel (via Muse, Dec 7): one phone shot of a real laptop in a purple LED room, a short handheld settle, then locked off for the whole piece while our finished launch film plays on the glass, a white caption box above it the whole time | A finished wide film (ours, from real captures), the caption line, optional narration. Props in `src/templates/LaptopPremiere.tsx`, entry `src/templates/laptop-premiere-entry.tsx` | Same as above. The film on the glass is ours and real. The truest version is real phone footage of a real MacBook (shoot note in lanes/product-films.md, Laptop premiere) |

**Rebuilt the same day as twenty different worlds (Jacob 11/08: "these still look pretty similar", "the fonts and the
backgrounds are also all the same"; rule in `rules/campusai.md`).** The first build put every style inside the shared
`Clip` frame in Zodiak and Inter on near-black; now each owns its frame through `src/styles/world.tsx` (`World`,
`Heading`): its own ground, face, layout and ending, with only the logo kept from the house. When adding a style, give it
a ground and a face no other style uses. Current set:

| Style | Ground | Face |
|---|---|---|
| Type Slam | full-bleed red, oxblood, coral, blush, one per card | Anton |
| Split Flap | oxblood station wall, black board | Barlow Condensed |
| Day Counter | cream desk-calendar page with red binding | Oswald |
| Receipt | walnut counter under a warm lamp | Archivo Narrow |
| Before After | blush studio | Bricolage Grotesque |
| Swiss Grid | brand-red Swiss poster | Archivo |
| Money Stack | terracotta photo studio, wooden pallet | DM Serif Display, Manrope |
| Iceberg | red-dusk sky over a deep red sea | Fraunces |
| Neon Silhouette | plum night street | Righteous |
| Deep Time | archival parchment | Gloock |
| Hologram | steel-blue lab, red light | Chakra Petch |
| Ink Doodle | coral notebook paper, red margin | Permanent Marker, Caveat |
| Iso Flow | deep rose diorama | Sora |
| Turntable | red velvet studio, one spotlight | Syne |
| Particle Logo | crimson field | Unbounded |
| Git City | blood-orange sunset skyline | Teko |
| Agent Swarm | hot red-orange field | Instrument Sans |
| Terminal Bloom | aubergine night | Space Grotesk |
| Laptop Reveal | warm blush desk | Instrument Serif |
| Notifications | red-to-pink wall | Manrope |
| Billboard | oxblood night sky over a wet highway | Big Shoulders, Overpass |
| Branded Bag | pink clay handmade paper | Cormorant Garamond |
| Phone Alert | oxblood room, venetian-blind light, stone plinth | Onest |
| Countdown | dawn sky, pale blue into rose, white podium | Fredoka |
| Photo Pile | tomato paper with grain, instant photo frames | Schibsted Grotesk |
| Basket | bubblegum pink, red wire basket | Young Serif, Gabarito |
| Spin Wheel | oxblood game-show stage, marquee bulbs, chrome | Lilita One, Figtree |
| Card Drop | crimson pool of light on a dark floor, real shadows | Urbanist |
| Paper Doc | cream paper with grain, torn white scraps, deep navy ink | Playfair Display, Libre Caslon Text |
| Brick World | studded plastic bricks on green baseplate hills, blue sky, red sloped roofs | Rubik |
| CGI Calm | deep blue sky fading to a cream horizon glow, dark islands, glassy reflecting water | Newsreader (light, italic for the second line) |
| Clay Explainer | soft clay figures and rounded pastel houses, glass that turns clear | Baloo 2 |
| Glow Sketch | pure black with hot amber line art and an ember bloom | Marcellus |
| Low Poly | purple to blue gradient sky, checkered two-green Mall, flat shaded blocky brick | Exo 2 italic |
| Minimal Line | black, one white, one red, thin rules and dotted rings | Work Sans, lowercase |
| Pixel Art | bright blue sky, chunky pixel clouds and skyline on a 6 px grid | Pixelify Sans |
| Rubber Hose | painted radial strokes, violet to magenta to brand red, checkered floors | Luckiest Guy |
| Red Pen | aged ruled paper, blue-black and red ink, real pens | Homemade Apple, Rock Salt for the red answers |

**A song line inside a screen they already use (2026-12-31, @nimanjames' Steph Curry lyric edit through Muse, Jacob: "this is
so cool. If we can make one like this that would be insane"; watched with its sound).** Eighteen seconds, about fourteen lines,
and every line is typed into a phone screen the viewer knows on sight: a music player, a YouTube row, an Instagram post, a lyrics
page, a map. The words take the place of that screen's own words (the song title, the channel name, the caption), so a new
picture every 1 to 1.5 s still reads. What to copy:
- Each line starts exactly when it is sung, and the cut is the start of the next line. The hand-over is a fast blurred slide or
  zoom in the direction the last screen was already moving.
- One line in the middle gets something that isn't a screen (his clock, with the words bent round the dial), then back to screens.
- It opens on black with one small thing and ends on one word, on black, held.
For us the screens are ours and real: the chat, a job card, My Calendar, the campus map, a class row. **The song is not a
blocker:** cut to the track, deliver it silent, and add the song inside Instagram when it's posted.

**Words as things (2026-12-22, byeloya's lyric-video reel through Muse, Jacob: "Let's learn this video styles and add to
studio").** The reel's one idea, in every look it shows: the word is never a caption, it is an object in the scene that
somebody handles. Before setting a line as type, ask what the word could physically be. The ways seen in the reel, to
borrow in any style:
- **Climbed or stood on:** block letters stacked like a wall, people hanging off them.
- **Poured or spilled:** the word is the liquid, dripping down the frame.
- **Inside a thing:** in a gum bubble, on a glass on a bar, under an umbrella, on a street sign, on a theatre curtain.
- **Worn or held:** one letter on each person's back, a cardboard sign, a jersey, a banknote.
- **Made of a material:** a pile of leaves, a rope, ice cubes, a grid of slot-machine reels.
- **Weighing something:** a barbell, an anvil that flattens whoever it lands on.
Two of its looks are built, `/rubber-hose` and `/red-pen` (samples in `films/rubber-hose-internship/`, `films/red-pen-cover-letter/`).
The parts inside them can be used alone: `PropWord` (a word as a solid object, letters moving one by one), `Hose`, `Glove`, `PieEye`
and `beatFrames` (a track's beats as film frames) from `src/styles/RubberHose.tsx`. The other stills are painted and photo looks that
code cannot draw; they would need generated images (see "Generated images" below).

**Look at stills before a render (same reel).** He had about 50 looks drawn as stills and picked from those, so no time
went into rendering a look nobody wanted. When the look is open, make one still per candidate (`npx remotion still`, a few
seconds each), put them on one sheet, and pick from the sheet. Only the pick gets animated.

**Batch 1 of the "30 Claude animations" reel (2026-11-08, Gian Angioletti through Muse, "I want all of these added to our
video creation"; his prompts were gated and never seen, so these are our own builds of the names).** Type and number looks
first: Type Slam, Split Flap, Day Counter, Receipt, Before After, Swiss Grid, Money Stack. Samples in `films/type-slam-w-not-f/`,
`split-flap-finance/`, `day-counter-fall/`, `receipt-gen-eds/`, `before-after-calendar/`, `swiss-grid-bmgt340/`, `money-stack-year/`.

**Batch 2 of the same reel (2026-11-08): scenes and stings.** Iceberg, Neon Silhouette, Deep Time, Hologram, Ink Doodle,
Iso Flow, Turntable, Particle Logo. Samples in `films/iceberg-bmgt441/`, `neon-finals/`, `deep-time-umd/`, `hologram-gen-ed/`,
`ink-doodle-gen-eds/`, `iso-flow-calendar/`, `turntable-planner/`, `particle-logo/`.

**Batch 3 of the same reel (2026-11-08).** Git City, Agent Swarm, Terminal Bloom, Laptop Reveal, Notifications. Samples in
`films/git-city-smith-core/`, `agent-swarm-gen-eds/`, `terminal-bloom-finance/`, `laptop-reveal-canvas/`, `notifications-demo/`.
Globe Arcs and Contour Map are not built: both are maps, and the 11/06 rule says no map beats because CampusAI has none.

**Black Friday Styles Part 6 (2026-11-10, Shaan Johari through Muse, Jacob's note "add this to my studio").** The reel was
watched frame by frame; his prompts are gated and were never seen, so these are our own builds. Nine looks sold a shop's
product; seven are new here (Billboard, Branded Bag, Phone Alert from his /low-battery, Countdown, Photo Pile, Basket, Spin
Wheel from his /spin-to-win). His receipt and lock-screen notification looks are already /receipt and /notifications. The
shop's "product" becomes a real CampusAI capture every time, and his urgency copy (codes, "only 20% left", sale timers) does
not come across: a count only runs to a real dated deadline and a wheel only exists to show that CampusAI is not random.
Samples in `films/billboard-calendar/`, `branded-bag-finals/`, `phone-alert-moved/`, `countdown-finals/`, `photo-pile-events/`,
`basket-clubs/`, `spin-wheel-events/`. The captures they use live in gitignored `public/` folders, so a teammate renders a
style with their own capture.

**Paper cutout (2026-11-05, from the Nov 5 Muse send of Tobi's (@tobiadonadon_) cartoon story reels; his flat paper-cutout look is the one we can draw in code).** Fixed paper grain and torn edges with a drop shadow under every layer, no boil, so it never reads as /pov-doodle.

**Chalkboard, blueprint, comic halftone (2026-11-05, from the Nov 5 Muse send "10 Claude animation styles", one scene in ten looks; its prompts were gated and never seen, so these are our own build of three of the names that fit students).** Grounds the brand has no colour for (the board's green-black, the paper's blue) are named constants in their own files; every mark on them is brand ink and the one red. Samples: `films/chalkboard-w-not-f/`, `films/blueprint-four-years/`, `films/comic-gen-eds/`.

**The cartoon pair (2026-11-04, Jacob through Muse: "cartoon graphics and animations to make reels for CampusAI").**
Both from Shaan Johari's Animation Styles Part 5 (names only, prompts DM-gated). The doodle look is one SVG
"boil" filter whose noise reseeds every 4 frames over the whole drawing, which is what reads as hand-animated.
Handwriting is Caveat (Google Fonts) for notes and tallies only; headlines stay Zodiak. Paper ground, so
they sit beside /ink-wash and /paper-desk, not the near-black films. What a recurring cartoon cast would still
need is a decision, not code: one named character we always use (a CampusAI student), drawn from Open Peeps
pieces so anyone on the team can pose them.

**Effects from @mrcreates.ai (2026-11-10): Checklist, Glass type, Cover story, UI world** are kit parts, not named
styles (`import { Checklist, GlassType, CoverStory, UIWorld } from "../kit"`). What each looks like and its measured
timing: `lanes/talking-heads.md`, "Effects from @mrcreates.ai".

**Effects from the Nov 15 repo trials (React Postprocessing, PixelFX), ported Nov 16** are kit parts too
(`import { GlowFocus, PixelBurst } from "../kit"`). Samples: `Effect-GlowFocus` and `Effect-PixelBurst` from
`src/kit/effects/entry.ts` (GlowFocus is WebGL: render with `--gl=angle`).

| Use | What it shows | What it needs | Keep it honest |
|---|---|---|---|
| `GlowFocus` | A real capture tilted in 3D, the camera pushing in onto one card while the page dims under grain and a vignette, and chosen spots glowing in turn with a real bloom, then the page swaps to the after-capture and the new state glows | A capture, its after-capture from the same camera, the focus box and each glow's box and frames, all in capture pixels | Both pages are real captures. Only light what is already on the page (via Muse, Nov 15 trial, Jacob approved Nov 16) |
| `PixelBurst` | A PixelFX pixel-art effect played over a capture at one point, such as crimson confetti off the button just pressed | A sprite sheet and its JSON in `public/pixelfx/` (the header of `PixelBurst.tsx` says how to render another effect or palette), the point, the start frame | Pinned to a real press on a real capture. PixelFX is MIT; its licence ships beside the sheets (via Muse, Nov 15 trial, Jacob approved Nov 16) |

## Generated images, for looks code cannot draw (2026-11-05)
From the Nov 5 Muse sends (Tobi's soft 3D and painterly reels; the CGI, cinematic, toy brick and PS2 looks in "10 Claude
animation styles"). Jacob: Gemini is for when it helps, not every video. Doodle, paper, chalk, ink and flat looks stay in code.
- **How (Jacob's Mac only, agy is signed in there):** `films/cartoon-test/gen.sh <out.jpg> "<scene>" [reference.jpg ...]`.
  It runs the Antigravity CLI in print mode with no permission flags: its image tool needs no approval and saves into
  agy's own folder, and the script copies the file out. Never ask agy to save a file itself, and never use
  `--dangerously-skip-permissions`. 35 to 100 s an image, 768 x 1376 for 9:16, so keep camera moves gentle.
- **One character across scenes:** pass an earlier image as the reference. Tested: same face, hair, clothes and style.
- **Illustration only.** Never generate product UI and never generate text: every prompt says no text, letters,
  numbers, logos or screens with writing (the script adds it), and all type is drawn in code. Ask for empty space
  where the type will sit, as part of the room, or the model pastes a flat band. Look at every image before using it.
- **Putting the real product in the scene:** generate the laptop with a blank screen flat to the camera and nothing
  in front of it, measure the screen, and play a real recording (`npm run flow` or `npm run chat`) inside it. Stay
  on the computer: Jacob rejected zooming into the page until it fills the reel ("it's trying to force it to fit
  within the reel format"). To make one part readable, lift that real piece out of the screen toward the camera.
- Worked example: `films/cartoon-delusional/` (`CartoonDelusional-9x16`, `src/cartoon/`): the job card's skills row
  lifts out of a cartoon laptop, then Learn a skill. In Base's video backlog, not finished.

### Say the look's real name (2026-12-07, Anthony Alexander's "AI design trends" reel via Muse; Jacob: "Add these styles to our studio")
The model makes a look when it is asked for it by name. Describe it instead ("cut out and distorted", "made of clay")
and you get a generic version. So the prompt opens with the name, then the three traits, then our scene.

| Say | Not | What it is | Where it fits for us |
|---|---|---|---|
| **Digital Cubism** | cut out, distorted, collage | Angular cut-out photo shapes, distorted poses, a face broken into overlapping offset fragments, on one flat bold ground (his examples: red, cream) | A hook or cover about being pulled in too many directions. The Dec 7 sample is milder than his: add "sliced into offset strips" to push the fragments |
| **Cutemorphism** | furry mascot, cute 3D | Soft rounded shapes, expressive faces, approachable and comforting, often plush or felt | A friendly helper character. Same family as our Soft 3D cartoon look, so pick one per piece |
| **Tactile Design** | made of clay, paper craft | Material textures, uneven cuts, visible folds; things that look made by hand | Posters, covers and stills. Our paper cutout and clay explainer styles are the code-drawn cousins; type stays drawn in code over it |

Samples (Dec 7, ~/Desktop/Motion/Dec 7 videos): a student pulled into fragments at a laptop, a plush study buddy at a
laptop, a paper backpack and books on red. All three are illustration only under the rules above: no generated text,
no product screens, the real product only played inside a blank laptop screen.

## The Zack D story shape (2026-12-11, Deser's flood film via Muse; Jacob: "I want this taken in memory")
Watched all 71 s, a frame a second. The look is photoreal 3D (our code-drawn cousin is `/clay-explainer`; a generated
look goes through "Generated images" above). What wins is the story shape, which works in any of our looks:

| Time | Beat | In the flood film |
|---|---|---|
| 0 to 2 s | The odd move, said flat, no setup | "He flooded his own basement, the day before the river could." |
| 3 to 8 s | Everyone else does the obvious thing, then we see the odd move | The street stacks sandbags; the hose goes in |
| 9 to 13 s | A foil mocks it, in a quote | Neighbor with three pumps: "Flood's not till tomorrow, pal. You're early!" |
| 14 to 22 s | He commits harder; the crowd gives it a name | Couch upstairs, power off, filled to the top step; "the indoor pool" |
| 23 to 30 s | The event hits and the foil looks right | Both houses in a brown lake, the pumps winning, "how's the pool?" |
| 31 to 42 s | The turn: one small detail that grows on a clock | A crack by sunset, wide enough for a finger by midnight, the wall bending in |
| 43 to 55 s | Why, shown with two kitchen-table props | A red truck leaning on a wall; an empty can crushes, a full one won't |
| 55 to 59 s | One authority line | "Real flood guides say let the water in until the river drops" |
| 60 to 71 s | A week later, the reversal, and it ends on the picture | His four straight walls; the neighbor's kitchen down in the basement |

How it is cut: a new shot about every 1 to 1.5 s, and the camera never holds still (push, whip, orbit, motion blur).
The hidden thing is shown as a cross-section cutaway of the house. Captions are two short white lines low in the middle,
changing about every second, read in a flat voice. No call to action; the last image is the punchline.

For CampusAI: a student does the opposite of what everyone around them does, a friend says it is wrong in a quote, the
turn is a small detail that grows (a date, a seat count), the why is a desk-top prop, and the authority line is the real
UMD rule from `facts.md`. Every step must be true; if the true version has no twist, this shape is the wrong one.
The "free skill" in the post (dsrx.vercel.app) hands nothing over until you follow him on X and type your username, so
it was never seen. "Not one video under 4.8M views" is his claim from the channel's grid, not checked.

## Reference: Island "for Agents" by adiiguu (2026-11-03, Jacob: "I love the animations and the noises")
Five-slide carousel (instagram.com/p/DfMPoqACmI3), learned through Muse. Not seen frame by frame
here, so treat timings as feel, not measured numbers. What to take, and the part we already own for each:
- **One system, not five clips.** One ground (warm cream), one type pair (black sans, ONE accent word in
  italic serif for the new thing), one cast (named cursors), one signature move. Every scene is built
  from those, so nothing just cuts. For CampusAI the ground stays our near-black and red; take the
  discipline, not the beige.
- **Tempo alternates across the piece:** fast blurred open, calm data beat, smooth product beat, slow
  type beat, fast close. Never two slow or two fast beats in a row. Write the tempo next to each beat
  in the shot list.
- **Rack focus is the signature:** only one line or tag is sharp at a time and the focus walks down a
  list ("Same visibility. / policy enforcement. / audit trail."). Ours: `BlurLines`, and the shots
  `vertical-word-roll-blur-cycle`, `avatar-bracket-carousel`, `picker-carousel-feature-cycle`.
- **Energy comes from horizontal slides with strong motion blur; product windows land on a soft eased
  stop, never a hard landing.** Ours: `depth-layer-moves`, `scanline-assemble-flyin`, `EASE_CAMERA`.
- **A dashboard feels alive without a scene change:** counters tick up and a ring fills while
  everything else holds. Ours: `Odometer`, `NumberWheel`. Every number still comes from `facts.md`.
- **Named cursors are the cast and carry the story** (humans by name, then one "AI Agent" cursor
  doing the same thing). Ours: `collab-cursor-moves`, `Pointer`. The CampusAI version is a student
  cursor and the assistant doing work side by side in the real product.
- **Logo bubbles drift with slight parallax** behind the beat, frosted, never competing with type.
- **Structure is a demo arc:** what you control today, the same control extended to the new thing,
  parity in three short lines, dark end card with the logo and one line.
- **Sound is the part people praised.** It is voiceover-led with music and effects landing on the
  transitions, not on every UI event. The individual whooshes and clicks could not be heard through
  Instagram, so nothing here says which effect sits where. Apply it as: a sound on each transition
  and each focus change, from `shots/audio/`, chosen by ear in the cut (`shots/method/sound-design.md`).

## Rebuilding a video someone sends, frame for frame (2026-11-04)
When the job is "make ours move like this" from a video file. From HyperFrames' rewritten
`reverse-any-video` skill (heygen-com/hyperframes, Apache-2.0), method only: the skill itself is a paid
HyperFrames Pro feature that signs into HeyGen, sends usage telemetry and re-shoots people with AI, so
none of it is installed or run. Our rebuild is a Remotion composition built from our own kit.
- **Rebuild what we have the right to use.** Steal timing and structure, never footage, and never play
  the original's frame in ours. A logo is the real mark from the brand's own files, never drawn by hand.
- **The original sets the frame:** our composition is its size and frame rate exactly, and its length
  is its frame count, not the music's. Write times as frames, not rounded seconds (a time rounded up
  lands a frame late).
- **Read consecutive frames wherever something changes,** a few either side of each cut, entrance and
  exit. Contact sheets a second apart miss one-to-three-frame timing, which way things enter and leave,
  blurs at cuts and one-frame flashes.
- **Graphics switch on exact frames.** Anything fully there on its first frame is set there, not faded
  in; ease only what you saw move across several frames. A blur, dissolve or wipe at a cut is part of
  the cut and is rebuilt over its measured frames.
- **Size text from its ink, not by eye:** crop the same line from their frame and ours, match the ink
  box height and width, then letter spacing. Try two or three fonts at that size before choosing.
- **Watch every large word through its whole life** (how it arrives, what it does on screen, how it
  leaves) and name what the letters are made of (solid, gradient, outline, glow) before building it.
- **Recipes that hold up frame by frame:** a fill sweeping across a word is two copies with the lit
  one's `clip-path: inset(0 100% 0 0)` driven to `inset(0)`; motion blur along a fast move is an SVG
  `feGaussianBlur` with a one-axis `stdDeviation` (`"24 0"`), because CSS `blur()` smears both ways;
  a ghost trail is two to four copies behind at about 0.5, 0.3 and 0.15 opacity; grain is a seeded
  `feTurbulence` reseeded per frame.
- **Pick the letters by the pace of the cut** (2026-12-28, @harrisonniap's "Best cinematic fonts" via Muse, 10 s, six fonts, a cut about
  every 1.6 s): wide and heavy for quick cuts, a light serif or script for slow ones. His names are Inter Black (nearly everything), Druk
  Wide, Akira Expanded, Instrument Serif, La Graziela and Advercase. For us, wide and heavy is Archivo at full width and weight, which
  we own; Instrument Serif stays banned, and the rest need a licence checked before use. **The better idea is under the names:**
  each word is shown twice, white over the shot, and again on grainy off-white with the same shot playing inside the letters.
  That needs thick letters: it reads in the wide heavy ones and gets lost in the script.
- **Check it the reanimate way** (full method on Jacob's Mac in `Lucius/memory/motion-library.md`, "Rebuilding motion from a
  reference"): film ours the same way as theirs, fix the biggest gap, stop at five rounds, never
  loosen a bar. Start, end and length within 80 ms is the pass mark.

**Liquid chrome (2026-12-31, Charles Liu's Liquid Logo reel through Muse; Jacob: "I want Lucius to make a video of CampusAi logo
like this as a hype video for a launch").** What makes metal look liquid instead of grey: a silver body that goes from near
white to charcoal, one dark core ringed white, then yellow, orange and blue, and the ring drifting slowly inside a shape that
holds still. Two traps from building ours: two rings side by side read as eyes, so let each ring run off an edge as an arc; and a
black ring touching the edge looks like a bite out of the shape, so keep a thin rim of light all the way round. Thick shapes only:
our four-point star carries it, and the wordmark needs the camera close. First cut waits on Jacob's look before it becomes a part.
