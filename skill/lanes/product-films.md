# Lane: product films

The real product on screen, captured and turned into a film. Most CampusAI work lives here.

## Capturing the real product
- **Scripted page runs (the default now):** Playwright headless with the real Chrome binary
  against campusai-demo, written as `Content/video-studio/capture/<film>-run.cjs` writing to
  `studio/public/<film>/` plus a `take.json` of timings. `capture/howto-run.cjs` is the newest
  pattern; `capture/shelf-jobmatch.cjs` is the stills pattern. Scrub em dashes on capture,
  close first-visit popups, check Sandy Spring is absent.
- **A flow written as steps:** `npm run flow <film>` reads `films/<film>/flow.json` (press, type,
  scroll, go, wait) and records it from campusai-demo the same slow-motion way; play it with the
  kit's `FlowRecording`. The team's way to capture, and enough for most single-path runs.
- **Jacob recording:** Cap in Studio mode with every beautify option off, dropped in
  `studio/public/footage/`. Only when a run cannot be scripted.
- **Read the product's source, not a screenshot**, when drawing any product surface: strings
  verbatim from the component, colours from its own tokens. Every divergence is then deliberate.

## Building it
- **Take shots, do not write them.** Copy a shot from `Content/video-studio/shots/demos/` into
  `studio/src/shots/<name>/` with the `_fixtures/` it imports, swap in the real capture, the
  venture's brand from `kit/brand.ts`, and our copy. Ported shots so far live in
  `studio/src/shots/` (each with a `preview.tsx`); take from there before porting again.
- **Parts come from the kit** (`studio/src/kit/index.ts`): camera, cursor, logo moments, cards,
  type lines, device. A film that needs a part the kit lacks builds it IN the kit, then imports it.
- **One film, one folder** in `studio/src/<film>/`, registered in `Root.tsx`.
- **Every format from one set of scenes:** scenes take a small layout value (portrait or not, a
  font scale, a padding) so 16:9, 4:5 and 9:16 are three compositions of the same scenes.
  Portrait stacks what landscape puts side by side, scales type up, narrows padding.
- **Timing with transitions:** in a `TransitionSeries` total frames = sum of scene frames minus
  (number of transitions x transition frames). Compute it, never guess.
- **Device:** frameless, or `studio/src/four/real-laptop.tsx`. Never fake browser chrome.

## References before the shot list
Pick 3 to 5 and name them in `brief.md`. Start with the Studio page's launch films (What Ships),
then What Ships itself: its full catalogue with view counts is one public JSON
(`directory-index.json`); filter by category and keyword, sort by views, and sheet an opening at
0.3, 1 and 2 seconds to steal timing, never footage. Motion numbers come from Raylight's beat
sheets (`Lucius/memory/motion-raylight-templates.md`).

**Openings that work:** a cursor already moving toward a real, pressable control in frame one;
one real component scaled to fill the frame before pulling back to the full page; a notification
on a real phone as the hook; the feature name as the real UI chip inside the headline sentence;
capabilities as pills stacking under one phrase.

**Story shapes that work:**
- The question answered by the number: open on the problem as a question, close on the number.
- **The question, then everything it read** (2026-11-30, dnyxstudios' Macro ad, read frame by frame at 0.5 s; Jacob: "I like
  the beginning... ask a question and then show all the sources and things we are looking at to give them that answer").
  Structure, in 28 s: one typed line in a dark chat box, a real question, a cursor presses send (0 to 2.5 s). The screen
  explodes into every window the answer drew from, pixels breaking apart into a full desktop of apps (3 to 5.5 s). The
  hand-off to the product is an icon on a warm cream ground (6 to 7.5 s), then the name. Then two or three short real tasks,
  each typed at large size with its inputs as tinted chips (the person, the file, the tool) before the real result fills
  in. Close on three words, then the mark. The hook is the question plus the burst of sources: the viewer sees the work
  before the answer. For CampusAI the sources are real: the student's classes, the events board, jobs, the planner, so
  the question is a real student one ("what should I do this week to get an internship?") and every window is a real
  capture. Never invent sources the product does not read. Story gate: the answer must resolve the SAME question typed in
  frame one. **Built 2026-12-01 as `PostWhatItRead-9x16`** (src/whatitread/, own entry file; Muse sends from Calbby, Olaf
  Klimasz, Skromatic and MCvisuals). What it adds to the shape: the sources are the product's OWN thinking steps (the chat
  says what it is checking; record it once with `"live": true` to learn them, then author a true answer), each step is a real
  page piece the question box turns into (MorphChain: squash to a line, open as the next thing, never a cut), and the
  question stays on screen until the answer so the story never loses its problem. If the live answer and the page
  disagree (the demo chat named different days than the Events page on Dec 1), the film follows the page.
- Problem, silence, turn: the frustration, a hard cut to a beat of black, then the product solves
  the exact thing shown. The silence is a cut, never a fade.
- The UI pulled apart into single cards, every press showing where its result lands.
- **Desk stage** (2026-11-20, XZE Creative's Notion film, read frame by frame): one locked-off shot of a dark desk,
  the film plays on a big monitor that is the room's only real light, a laptop in front shows the product small and
  soft, a POV line sits above the screen the whole time. On the screen: chaos (the student's pieces drifting) pulled
  into one line, one command, a wipe off that line into the real page building part by part, three words landing over
  their real pages, the words stacked beside the pages, then the logo. Kit part `ScreenStage` (the worked example,
  `PostDeskStage-9x16`, stays local with its captures). A real filmed plate (6 s, tripod, monitor on plain white) beats the code-drawn room.
  **Desk series** (2026-11-27, XZE Creative's Spotify 2.0 film, read frame by frame): the same room is the series. Every
  episode keeps the shot and only the lamp and spill take the product's colour (ours stays red), so a viewer knows the
  format before reading a word. Inside the screen, one feature in three beats on one real page with the camera riding
  it (push to the number as it fills, ride down to the card that lifts, push into the one action and tap it), a hard cut
  to black, two short lines that track in (kit `TrackIn`, the second shrinking away), then the mark alone and the
  wordmark after it. Proof `ProofDeskSeries-9x16` (src/trials/proof-desk-series.tsx).
  Jacob, 2026-12-03: copy only what plays on the screen, full frame, no room: the words tracking in (a picture can
  stand in for a word, as their faces did), a hard cut into the real chat answering at real speed, then the logo.
  Worked example `ProofScreenCopy-16x9` (src/trials/proof-screen-copy.tsx), wide because the chat is a desktop page.
  **Desk grid world** (2026-12-01, XZE Creative's desk reel; Jacob: "I love this look"; the sent reel was gone from
  Instagram, the room read from XZE's sibling desk reel): inside the same room, a 3D world on the screen, a grid floor in
  the brand colour flying toward camera, the real tool marks (ELMS-Canvas, Testudo, TerpLink, PlanetTerp) orbiting above
  it and folding into the mark. Proof `ProofDeskGrid-9x16` (src/trials/muse-1201-proofs.tsx).
  **Desk spec ad** (2026-12-01, Riccardo Bosso's AI Amazon spec ad, all 22.4 s at 0.5 s): a real filmed desk with a dusk
  window, locked for the whole reel; inside the monitor ONE object chain carries the journey (the logo's arrow draws on,
  becomes the phone search, the order buttons, a route line drawn across a dark 3D city map, a box rising out of the
  route), then two short lines with an accent underline, then the logo. One accent colour only on black and white; a
  five-line voiceover, one line per beat. Ours: the same chain in red on real captures (the question, the real answer
  card, the walk on the campus map with kit `CampusWalk`, the plan), `ScreenStage` with a real plate, `TrackIn` lines.
- **Keynote on a monitor** (2026-11-24, bemx.studio's RunInfra launch film, read frame by frame): the launch deck plays on
  a monitor in a dark room for the whole film, the camera drifting slowly, no voice. White slides, small quiet type built a
  word at a time, ONE phrase per slide in a red `HandleHighlight` box, numbers the only big type, real captures framed by
  the same corner handles, a `PixelDissolve` into red at the open, middle and close, and it ends inside the product (the
  pointer presses a real control) before the logo. Room from `ScreenStage`. Worked example `PostKeynoteMonitor-9x16` stays local.
  Round 2 (Jacob, Nov 24: "It's clearly a screenshot... I like showing the data flowing"): never a flat screenshot on a slide.
  Each product piece is a real card cut out of the demo and played arriving with `LivePart` (frame lands, rows fill in, numbers count).
  **Keynote beats for a phone** (2026-12-01, XZE Creative's Gemini film; Jacob: "great inspo and direction for mobile
  launch vid"; the sent reel was gone from Instagram, so this is from Muse's read plus XZE's sibling reel in the same
  room): one locked wide shot of the room, the film on the big screen, an Apple-keynote run of short beats ("Meet X",
  "X can do it all", the phone in hand, then single words) into the name. Direction for the mobile coming-soon tease lives
  in `films/mobile-coming-soon/brief.md` (outside this repo). Proof `ProofKeynotePocket-9x16`.
- **Black and white beats** (2026-12-01, Venkk / AfterMagics' Cloudfit B2B teaser, a 2x2 grid of four shots, all 9.3 s at
  0.25 s; Jacob: "These all look great"): the ground flips black and white every beat; on black, small white line icons
  burst out from one short line into a drifting constellation; on white, real photo and UI cards float in as a loose
  cluster, drift, and re-grid; a pill-shaped photo strip slides as a filmstrip; a person stands with UI cards popping in
  beside them. Nothing holds still, a new composition about every 0.5 s. Proof `ProofConstellation-9x16` (the black beat
  into the white beat).
- **Part and rise** (2026-12-03, Venkk / AfterMagics' CloudFit B2B film; all of slides 1 to 3 watched at 0.5 s, beats at
  0.1 s). How words and cards come up: one word alone on a pale warm canvas (#EFEEEA), then its letters part out to the
  edges while real cards rise out of the centre into the gap (start at 0.55 scale on the centre, land on a grid over about
  0.5 s, 0.1 s apart, a slow drift once landed); hard cuts every 0.5 to 2 s; a question slides in from the side and its
  answer cards rise from below; a chat thread builds bubble by bubble. Proof `ProofPartAndRise-9x16`
  (src/trials/muse-1203-proofs.tsx). **No editor handles, anchor points or selection boxes on CampusAI films** (Jacob, Dec
  3, on the first proof that kept them: "I liked how the words and things came up. I didn't really like the dots around it,
  and that doesn't really make sense for that"). The original shows its After Effects scaffolding; take the motion only.
- **Page flight** (2026-12-01, Yassine's Plume spec trailer, all 10.4 s at 0.25 s; Jacob: "Love how this looks"): the
  product's page laid down as one long floor tilted about 60 deg, the camera flying down it section by section (about
  0.5 s a section, a quick move then a short dwell), each section's own headline standing up out of the floor as the
  camera reaches it, a giant wordmark at the end, then a fast rewind up to the hero. Proof `ProofPageFlight-9x16`.
- **Storyboard vs final** (2026-11-24, bemx.studio's "Storyboard vs. Final" reel for Linear; Jacob: "follow this for
  campusai"): use it when a film is worth showing as craft, the rough plan running above the finished cut so one post sells
  the process and the result. Kit part `StoryboardVsFinal` wraps any film (boards are your own `Rough*` sketches, one per
  beat, or frozen washed-out frames as a quick fallback); keep the film's sound outside the part. Worked example
  `PostStoryboardFinal-4x5` stays local.
  **The drawing beside the shot (2026-12-29, Miles Holden's wallet film, Instagram DhgzGiLgtAc, 15 s, via Muse).** Same idea, smaller: a pencil sketch sits
  left of the finished shot the whole time and changes with it, with notes on it like "drop, drop, drop" and "tap, they fly out". Each sketch is one move, so it
  doubles as the shot list. The film's own shape suits us: too many things pile up until they cover the screen (0 to 2.5 s), they swirl into a ring
  (2.7 to 4.2 s), the ring bursts and one icon is left, and at the end each thing flies into it. Ours would be tabs and apps going into CampusAI.
- **Constant motion** (2026-11-24, bemx.studio's Lovable promo, read frame by frame; Jacob: "you see how there's always
  something moving and to catch ur eye on"): a laptop in a dark room, the camera drifting by hand, a sticky note under the
  screen, and on the screen not one still second. The grammar, measured: an icon inside the sentence blooms to fill the
  screen in 0.2 s and collapses back; a gradient "?" draws itself while the line erases backwards a word every ~0.1 s; every
  word but the punch word drops away and a blob floods up; the logo zooms until its letters are the next scene's background;
  an oversized gradient cursor travels with intent and every click is punctuation; generation is finished pieces storming
  in and settling, never a spinner; a dark breath before the ending; the ending is a live edit (a word selected, deleted,
  retyped, the theme re-tinted, one press). The story still comes first: ours carries one problem ("Knowing what's next?")
  from the hook to the edit ("stall." becomes "start."). Kit parts `ConstantMotion` (GradientCursor, InlineBloom,
  DrawQuestion, PieceStorm, typed); room from `ScreenStage` with a plate. Worked example `PostConstantMotion-9x16` stays local.
- **Living map** (2026-11-24, Gur's Waze brand film): how CampusAI works underneath, told with people instead of a
  feature list. Real students from our footage on flat red-family cards in a `PortraitFilmstrip` with their own words, the
  mechanism line as a `ChipSentence` built from real product cards, giant cropped type, confetti dots, two first-person
  proof scenes opening the real product, a red flood to the logo. Worked example `PostLivingCampus-16x9` stays local.
  Round 2 (Jacob, Nov 24: "I'd rather show actual members of our team", and the people should not sit above the giant word):
  the real team on the cards with name plus major or role (`chipTitle`), the giant line in its own band above the strip
  (or `wordLayer="front"`), never behind faces, and "every Terp" shown through real features and non-business campus life
  (events filter, lacrosse, open mic), not more finance cards. Worked example `PostLivingCampusR2-16x9`, local.
- **Presenter demo** (2026-11-24, Alex Prompter's Cicada demo): one student job done end to end around one laptop, the
  camera moving around it (wide, push in until the screen is the frame, a close-up for the one press), the recurring
  `KaraokeKeyword` captions (`keyStyle="plain"`: Jacob, Nov 24, no box or handles over the key word, and no cartoon host needed), real desktop pages on the 3D laptop with camera hand-offs instead of dissolves, a voice, sound on every move, and a payoff the student can click. Check on
  the demo that the job really runs the way the film says before writing a line. Worked example `PostPresenterDemo-9x16` stays local.
- The pop-out, when the film highlights one specific thing.
- **Word phone** (2026-11-20, DrillUp's "I turned a song into an iPhone" reel, read frame by frame; Jacob: "I love how
  this looks for motion graphics"). The words are never captions: every word of the line lands as a phone's own text as it
  is said (suggestion bar, a search, a notification title and body, a "N more" counter, the Dynamic Island, a black pill that
  grows into an alert card whose button carries the last words), under one camera of whips (about 0.2 s, motion-blurred),
  3D tilts and push-ins, every hand-off on a beat. For CampusAI the phone is the student's own, carrying a real student's
  words from the footage library, and the alert's button pushes through into the real web product; never CampusAI on the
  phone (web only until the app ships). Kit part `WordPhone`; worked example `PostWordPhone-9x16` (local, src/trials/).
- **Pastel launch** (2026-11-20, ClickUp's 3:30 launch film, read frame by frame; Jacob: "basically the exact same layout /
  flow / visuals ... but context of campus AI"). A keynote launch without a stage: a pastel void (magenta top left,
  lavender left, blue or coral bottom right, near white centre), dark product captures floating tilted in it (settled at
  about rotateY -6 to -11 deg, turning about 2.5 deg a second), and kinetic type that builds word by word in small ink
  (about 62 px at 1080p, a word every 0.2 to 0.3 s, arriving grey and settling to ink) with ONE huge gradient word per beat
  (about 4x, fading up from washed out over 0.3 s). Every chapter opens on a black card: logo at 31% height, "A way to
  ___ it." at 50% with the verb in its gradient and underlined, the feature name small at 69%, about 2.6 s, hard cuts
  both ends. Inside a chapter, hard cuts between a wide and a tight crop of the same real screen. For CampusAI the cold
  open is student-first ("Every Terp starts with a QUESTION."), the questions are the product's own Ask chips, and the
  gradient keeps ClickUp's violet start but lands on brand red. Kit parts in `PastelLaunch` (PastelVoid, KineticType,
  FloatingScreen, ChapterCard, GlowPrompt, CaptionPill); the numbers are in `LAUNCH`. Worked example `LaunchFilm-16x9`
  (local, src/trials/).
- **Ultrawide launch** (2026-11-25, Roshan Studio's spec launch film for Kinso, read frame by frame; Jacob: "lets remake
  this almost exactly for campusai"). One locked shot of a curved ultrawide on a desk in a warm orange room, the whole film on
  its screen, music only, about 44 s. The beats: a small line set at frame 0 ("Your next opportunity / is in here"), a push
  into the last word with a pill of the student's real sources (Testudo, TerpLink, Smith Careers, PlanetTerp) standing in it
  as a letter, "Woah" on a tilted card over halftone, "You are a really busy Terp" with a bar sweeping behind the last words,
  a bar wipe ("Let's solve this first."), the spark drawing on as an outline into "Meet campusai", the real product rising as a
  window while a word stack builds beside an orb, the found item lifting as the orb settles behind it, a dark iris into the
  product's ask bar opening into the real answer, a sourced number counting, the site's own call to action, logo and
  address. Walk the room camera in on the monitor whenever the product is the subject, or its text is unreadable on a phone.
  Kit parts `ScreenLaunch` (UltrawideRoom, PillWord, HalftoneCard, HighlightSweep, BarSweep, StrokeMark, CountUp, Orb,
  Crosshair, CornerTicks). Worked example `PostKinso-9x16` (local, src/trials/).
- **Sketch to object** (2026-12-22, Nocta Digital's 26 s studio film via Muse; Jacob: "This is sick and we need to make one
  of these for campusAI app"). **Built from Muse's written beats, never from frames** (the reel is closed to logged-out
  viewers), so check it against the original before calling it a match. The idea: one unbroken 3D camera move with the
  pointer as the character. Questions land on a desk, it presses a chunky button, draws one line, the line folds up into
  an object, colour rises through it, it takes off and the camera goes with it. Why it works: every move causes the next,
  and one object passes through four states (line, paper, solid, in flight). Ours is the graduation cap, folded from its
  real flat pattern; red belongs to the pointer, the button and the ribbon only. Kit part `SketchToObject`
  (`src/kit/effects/SketchToObject.tsx`, render with `--gl=angle`), proof `SketchToObject-Proof-9x16`, 8.7 s.
  **Storyline for the full film (about 24 s, not made):** 0 to 3 s the questions pile up on the desk; 3 to 5 the pointer
  presses Ask CampusAI; 5 to 14 the line runs into the laptop and three REAL screens stand up off it as it passes (the
  four-year plan, a job match with its reason, an event added to the calendar); 14 to 19 the line comes back to the page
  and folds into the cap; 19 to 24 the toss, the sky, the logo. The middle act is the product, so it needs fresh captures.
- **One object** (2026-12-22, Zak's (@zak_editing) 44 s Amazon spec film via Muse, Instagram DhQ8sP6vXfZ, read every
  0.5 s and every 0.1 s at the joins; Jacob: "I want a vid like this for campusai (but just what's on computer) that
  shows web and mobile"). The idea: one object goes through every step and is never cut away from, so the viewer always
  knows what they are looking at. Amazon's is a pair of headphones: find, ask, every angle, one tap, packed, driven,
  delivered, opened. A plain light ground, one accent, two words a beat (a beat is 1.2 to 2 s, the drive holds for 8), and
  each place is reached by a move: the object lifts out of the phone (0.4 s), dives back in (0.3 s), the van's floor grows
  into a map. The close is the best part: the recap tiles go dark, loosen and become the letters of the name (1 s).
  Kit part `OneObject` (`src/kit/effects/OneObject.tsx`), proof `OneObject-Proof-16x9`, 23 s, no sound, 16:9 only.
  Ours follows one event: asked for on the phone, turned over to read why it fits, added with one tap, then the phone
  turns edge-on, comes round as a laptop and the event lands on the web calendar. Web and phone are one story because it is the
  same event on both. **How to pick the object:** it must exist on both surfaces with the same name, date and time, so
  record the phone app and the site on the same day (an older phone take said it clashed with a class). **Not yet:** a
  9:16 layout, sound, and a real date (Dec 24 is in the captures). The room, laptop and "Opus 5.6 cooked this" overlay in
  the reel are the creator's packaging.
- **Camera moves** (2026-12-23, two reels Jacob sent minutes apart via Muse, both watched every 0.5 s and closer at the
  joins: DAWE's "Your video isn't boring, it's static", Instagram DhQ-mR4BBV1, "Love this. Opus 5.6 should be able to do
  this"; Sasha Faivert's Blender previz reel, DhQdTFuslhW, "learn from this and try to add this to our studio").
  **The rule: pick the camera move by what the sentence means.** Push in: come closer, this is the part to read. Roll:
  something is off. Orbit: there is a whole world around this. Pull out: see where it really sits. If you cannot say why a
  line gets its move, hold the camera with a slow drift. One move a line, never two.
  **The method: settle the camera on grey blocks first,** then make the finished shot on the same path. Cheap to change,
  and the plan above the finished shot is a post in itself. Type stands in the room (behind the subject, round it, on the
  floor) so it moves with the camera. Measured: 2.2 to 2.9 s a shot and the camera never stops inside it; the next room
  tears in from the edges in streaks over 0.5 s; big words arrive letter by letter over 0.2 to 0.3 s; white hand-drawn
  arrows point the way the camera is going; one accent colour.
  Kit part `CameraMoves` (`src/kit/effects/CameraMoves.tsx`, render with `--gl=angle`): four rooms, one per move, a laptop
  with your real capture, words and marks as props, real motion blur. `view`: `final`, `split` (plan over shot), `plan`,
  or `guide` (grey blocks through the shot's own camera, the clip a video model would take). Proof 12 s, no sound, wide and
  4:5. **Different from the originals:** both star a photoreal person, which code cannot draw; ours stars the laptop.
  Putting a person in means footage of a real one, or a paid video model fed the `guide` clip (AI video is trial reels only).
- **Soft sheets** (2026-12-24, NotReal's "Click, Click, Click" for Windows 11, 25.7 s, Instagram DgaafDhNXID, via Muse, watched
  every 0.5 s and every 0.15 s on the moves; Jacob: "This is SICK"). The interface becomes paper, clay and acrylic on a pastel
  table, seen from above on a long lens. **One action per shot, about 1.9 s each, no words at all:** an invite card ripples as
  the pointer flies under it, a call button sinks and sends rings through the phone, a button unrolls like tape, a dialog
  settles on its stack of sheets. The pointer is a solid object and the only character. Two dark shots break up the pastel.
  **When to use it:** the feeling of the product being nice to touch, or a short opener. It does not explain anything on its
  own, so pair it with a film that does. **Rules:** real card captures only; the button or chip that matters is its own raised
  piece, and a press keeps its label flat (a warped label reads as a bug); sheets in a stack share one wave or they poke
  through each other. Kit part `SoftSheets` (`src/kit/effects/SoftSheets.tsx`, `--gl=angle`), proof `SoftSheets-Proof-16x9`
  (`src/trials/muse-1224b-soft-sheets.tsx`), 7.6 s, no sound, wide only. Not in ours yet: the dark shots, and motion blur.
- **Letter carry** (2026-12-24, Bezier's 28 s "Bezier x Uber", Instagram DhTfPJZO6c7, via Muse, watched every 0.5 s and
  every 0.03 to 0.1 s at the joins; Jacob: "Movements and icons is great"). **The rule: a line of type is never cleared,
  it hands over.** One character survives while the rest blurs away, and it becomes the next thing: a street window
  narrows into the o of "moving", the o flies off and lands as the full stop of "Uber.", the cup standing in for the o of
  "Coffee" slides over and opens as the order button, the square pin in the address box grows and floods the frame, the X
  of "UberXL" runs off the screen as two streets and a city builds on them, and the typing dots at the end become the
  first word again. Measured: the other letters blur out in 0.13 s, the mark travels for 0.3 to 0.5 s and holds alone for
  about 0.15 s so you see it is still the letter; shapes bend while they move and square up when they stop; words arrive
  one at a time 0.1 s apart from just below, out of a blur.
  **How to pick the mark:** write the line first, then look for the character that already looks like the next thing (o:
  a window, a cup, a coin; a full stop: a pin, a button; x: a crossing; i: a person; t: a plus). If none does, change a
  word, never force it. One carry a line. Icons follow the same rule: they stand in for a letter or a count (a person
  and a 6), never sit beside the line as decoration.
  **Never words alone** (Jacob on the first test: "a little too slow, and it's just words there"; it had words alone for 7 of
  17 s). A real product piece or an agent is on screen in every frame, a word gets half a second to a second beside it, and
  something new arrives about once a second. The version to copy is `LetterCarry-Agents-16x9`
  (`src/trials/letter-carry-agents.tsx`, 17 s): each agent answers with a word, a thing that stands in as a letter
  (magnifying glass, coin, clock, party hat) and the real card it flips into, held over its head.
  **Then give it a story** (Jacob on the 13 s list of finds: "there should be a little bit more of a storyline to it"). Want,
  find, catch, fix, win, bonus, and every beat has to cause the next. Ours: "I want to work at Goldman." A job. And they're
  coming. But your midterm's that day. It moved. You're going. Exactly where. Scholarships found. The catch is what makes it
  a story: the ground goes grey, the agents sink out of sight, and the fix is one agent moving the real calendar block.
  Look for the conflict in the sample student's own data before inventing one (the demo already had both on the 30th).
  **Agent cutouts:** use `films/letter-carry/cut-agents.py`, never a plain white key; it solves the soft edge, lifts the
  floor shadow and clears the gaps between arms and head. Check every cutout on a dark and a bright ground at full size.
  Kit part `LetterCarry` (`src/kit/effects/LetterCarry.tsx`), first proof `LetterCarry-Proof-16x9`, 17 s. Both loop, no sound, 16:9
  only. Its pieces work alone: `CarryLine`, `bentRect`, `Ring`, `strokeToRoad`. Nearest parts: `MorphChain` when the
  product's own boxes should morph, `InlineIcon` when an icon only needs to drop into a line. **Not ours yet:** the
  city built in 3D.
- **Window cloud** (2026-12-31, @jilrock1's 16 s "2026 recap", Instagram DhlEVi3qiWO, via Muse, watched every 0.5 s and every
  0.05 to 0.1 s at the joins; Jacob: "I want to make one like this"). **For showing a lot of work at once without a montage.** One
  folder opens on a laptop and everything in it flies out and hangs in the room, playing. The camera whips from one to the next,
  pulls back to the desk, and goes into the last one until it is the whole screen. No cuts. Measured: the title's letters fly out one
  by one (0.8 to 1.2 s), the films burst out in 0.3 s, each is held about 1.5 s with a slow push, a whip is 0.5 s, the dive is 0.5 s.
  **Three things make it work:** the room turns to a quiet grey grid while the films are on and gets its colour back at the end; only
  the film being visited is in focus, so twenty others can be there without a mess; the last film has to be one worth ending on,
  because it is what people are left with.
  **Whose room it is matters.** The reel is a real desk, filmed. Ours is a built one, so for a film of a person swap in their own.
  Kit part `WindowCloud` (`src/kit/effects/WindowCloud.tsx`, `--gl=angle`): give it a folder name, two title words, about six films, the
  last film and some stills. Proof `WindowCloud-Proof-9x16`, 15 s, no sound, 9:16 only. It isn't a finished film: it has no story
  yet, and needs one (what changed over the year, not only what was made). Nearest parts: `UIWorld`, `PostWall`, `OneTake`.
- **Time windows** (2026-12-31, @byuidaho's 73 s "Peak editing. Peak campus.", Instagram DgX2PC_Bhsg, via Muse, watched every 0.5 s and every
  0.1 s round four moves, sound heard by Gemini; Jacob: "Let's do this for a UMD video about campus"). **For showing off a place.** The camera
  never moves. Pieces of the frame change instead: a rectangle is suddenly night, a strip is suddenly dusk, one building is the only colour in a
  grey shot, or it builds itself out of the ground. Measured: night windows are hard cuts, 0.4 s on and 0.4 s off, one more rectangle each time;
  a strip opens from the middle to a third of the frame in 0.8 s, waits, then takes the frame in 0.4 s; a building rises middle first (0.7 s), then
  its sides, with 0.3 s of rest between; a label is a thin line out of the building, then its name.
  **It works because both versions are the same framing.** So film each spot twice, by day and after dark, from marked tripod feet, camera locked. A
  colour change of one shot passes for a flash or a strip, but nobody walks through it and it isn't a real night. One trick per place, and a hard
  cut to the next place. Small clicks and shutters land on the changes over a soft piano; nobody speaks. End wide from above with the name.
  Kit part `TimeWindows` (`src/kit/effects/TimeWindows.tsx`: `NightFlashes`, `StripTakeover`, `RiseInPieces`, `Pane`, `Grey`, `Outline`, `PlaceLabel`).
  Proof `TimeWindows-Proof-16x9`, 18.5 s, on photos of McKeldin, Tydings, Iribe and Shipley Field: clicks only, no music, 16:9 only. Not a finished film.
  **Not built:** the key-shaped opening, the stamp frames and the diamond mirrors. Nearest parts: `CampusWalk`, `GreenScreen`.
- **One take** (2026-11-21, Ilias Miah's 22 s Kestrel notifications film, read frame by frame; Jacob: "I love how this
  video looks for motion design"). No cuts at all: the product's screens are planes floating at different depths in a
  pale void, tilted 3 to 5 deg with soft shadows, and one camera travels through them. Open on the whole tableau (a big
  page behind, a second page floating in front and overlapping it); a quick dive to a steep view (about 18 deg, 0.2 to
  0.4 s), a glide that hands focus to the front page by depth (the far page blurs and pales, never a cut); the page
  squares up as the camera arrives; inside it the camera travels down the list instead of the page scrolling; an
  oversized black arrow does one real press with a soft ring, and the result plays in place from the real recording;
  a lateral slide at the same height carries to the next thing; then the pull back to the exact opening frame so it
  loops. Everything eases, nothing teleports. Kit part `OneTake` (planes, camera keys that square to a plane and set
  how big a page px looks, depth of field, softness on whips, the arrow riding its plane, in-place swaps); numbers in
  `ONE_TAKE`. Worked example `PostOneTake-4x5` (local, src/trials/).
- **Explainer anatomy** (2026-11-21, Sultan Mahmud's (@sultanmotions, Sleeko) 44 s "HowDo" explainer breakdown,
  instagram.com/reel/DcLzGYovY9B, read frame by frame; Jacob: "I love this"). Four labelled sections, measured: Intro
  0 to 2.7 s (6%), Problem 2.7 to 13.7 s (25%), Use Case 13.7 to 38.5 s (56%), Call to Action 38.5 to 44.4 s (13%).
  For a 30 to 40 s CampusAI piece that is about 2.5 to 3, 8 to 9, 17 to 20 and 5 to 6 s; our reading-time rule can
  stretch the Intro and the CTA. What each section does for us:
  1. Intro: the hook and the logo together. The real product already on screen and moving, a UMD student naming who
     they are ("Junior at Maryland."), the logo by 2 s. Theirs: the hero device, the wordmark, shapes floating in.
  2. Problem: the student's problem in their own words, no product claims. Word by word kinetic type on the off-white
     (each word out of a blur, about 5 frames apart), one picture of the mess made of real pieces (theirs: a swirl of
     tilted cards round "you just want the solution"), then one punch word opened out letterspaced over a blueprint
     grid that hands into the product (theirs: "Simple" into the logo ring).
  3. Use Case: the real product answering that exact problem, most of the runtime, one continuous camera (One take, or
     the reel's push through a monitor into the page), every press showing where it lands.
  4. Call to Action: one line typed and then corrected (theirs: "Do it" becomes "Make it Done!"), the logo, "Link in bio".
  Sections hand off with a move, never a fade. The breakdown frame (the film in a rounded card over the brand ground,
  four pills whose near-black highlight and red playhead advance with the sections, a tick ruler) is kit part
  `SectionFrame`, for "how we built it" cuts and teaching posts; the post itself goes out without it. Worked examples
  `PostFitExplainer-4x5` and `PostFitExplainerFrame-4x5` (local, src/trials/).
- **The meeting nobody needs** (2026-11-04, Echo's monday.com launch spot, learned through Muse; Jacob:
  "a great video, learn from it and apply"). One before/after argument in about a minute. The
  before is the pain in the customer's own words, quoted as they would say it ("Same as last
  week." "Almost there." "Waiting on review."). The turn is one line naming the product. Then
  exactly three named capabilities, each with one plain verb (read every task, flag what is stuck,
  push it forward). The proof is countable and shown moving (3 trends found, statuses flipping to
  Done), never claimed. It closes on ONE real UI gesture that lands the point (a toggle flipping the
  status meeting to Cancelled), then the logo. For CampusAI the pain lines come from real students
  (survey answers, walk-ups), every count from `facts.md`, and the gesture is a real control in the
  demo. Seen once through Muse, not frame by frame, so its timings are feel, not numbers.
- **The NestPay hand-offs** (2026-11-10, Jimmy's 21 s NestPay launch film, @thejimmy.vision, learned
  through Muse; Jacob: "It's more about the transition and how it moves it"). Stepped frame by frame.
  The lesson is how each beat hands to the next, never a cut to a fresh layout. One object carries the
  eye per hand-off, exits speed up, entrances slow down, and fast moves carry motion blur.
  1. Line to product. The product rises from below the frame tipped back about 50 degrees and
     straightens as it climbs (0.7 s, ease-out), passing up through the line, which leaves the moment
     the product crosses it. Then a 0.3 s drift, never a dead hold.
  2. Push through. A fast push-in (about 0.4 s, 1.5x) until the screen content is the frame, then a
     glide along the one list or row that matters (0.8 s, blurred while it moves).
  3. Turn away into the dark. The surface swings on its vertical axis and drifts right while it blurs
     and goes black (0.4 s), then about 0.1 s of near black before the next line.
  4. Words. Each word fades in left to right about 0.08 s apart, lit in the accent as it lands.
  5. Line to logo. The line shrinks toward the centre and vanishes (0.2 s), and the logo opens from that
     same point (0.25 s), holds 0.5 s, then completes.
  6. Scale hand-off across a hard cut. The logo shrinks about 15% (0.2 s), hard cut, and the next object
     arrives about 1.5x and blurred and settles to size in 0.25 s. The only hard cut in the film.
  7. Tip over. The object tips back on its bottom edge and falls out the bottom (about 0.9 s,
     accelerating) while the next one rises behind it from about 0.85x (decelerating).
  8. Spin in. The next object enters from the frame edge showing its back and turns about 180 degrees
     on its vertical axis on the way to the centre (0.6 s).
  9. Accumulation. The number rolls up digit by digit (about 2.4 s) while the pieces it counts fade in
     around the object, one side then the other, about 0.35 s apart.
  10. Sink and rhyme. The object sinks out the bottom (0.6 s), 0.15 s of empty ground, and the logo
     builds exactly as it did the first time.
  For CampusAI: the product is a real capture lifted as one panel (the week, a dialog, a card), every
  count comes from `facts.md`, and our reading-time rule still wins over the reel's short holds (its
  lines sat about 0.4 s). Worked example `src/launch-transitions/` (`LaunchTransitions-16x9`, its own
  entry file), which uses hand-offs 1 to 7, 9 and 10.

- **Phone walkthrough** (2026-11-26, the NestPay film again, now on mobile; Jacob: "let's make one of these for
  mobile"). The hand-offs above with a phone as the one carrier: rise on the number, roll away, the reframe question,
  the logo whose spark opens the light ground, the phone stands, tips flat into the list, one card stands up out of the
  screen, the phone spins through its back onto the result, chips orbit in while the number ticks. Kit part
  `PhoneMove`; worked example `PostPhoneWalk-9x16` (src/phonewalk/). Screens are simulator screenshots of the real app
  in progress, and the copy says the app is being built. On a preserve-3d layer, opacity and filter flatten the phone:
  put them on the flat layer outside the perspective.
- **Feature beats for a phone** (2026-12-15, Zak's Whop concept film via Muse, Instagram Dg_E1FEPh7y, read every
  0.25 s on the film itself; Jacob: "love this as inspo for CampusAI video for mobile"). The shape: five features in
  16.5 s, about 2.5 to 3 s each, one phone as the only actor on a soft peach ground with diagonal light streaks. Every beat
  is a two-word headline at the top, verb then noun, the noun in the brand accent ("Build a course", "Take payments",
  "Track sales", "Build community", "Cash out"), the phone on that feature's real screen, and ONE number that moves
  ($49.00 lands, a total counts $3,185 to $3,234 over about 1.3 s, a stat ticks 65 to 66). The joins are moves, never
  cuts: the phone spins through its back onto the next screen (3.8 to 4.3 s), an accent ring pulses behind it as a beat
  opens, and twice a full-frame accent sheet sweeps the diagonal to change scene (6.0 and 9.1 s, each about 0.3 s).
  Two moves the shelf did not have: *screen to cards*, the phone drops away and its screen's parts float on as separate
  cards (notification, total, chart, two stat tiles) rising in a stagger, then fold back into the phone; and *the last
  state becomes the logo*, the closing confirm tick lifts off the phone alone, turns edge-on and comes back round as the
  logo tile, which then slides the wordmark out of itself. Build it from what we have: `PhoneMove` (rise, spin, lift),
  `phone-fan` (Build community's one phone splitting into three and back), `FrostDepth` (floating cards in a warm mesh),
  `LivePart` or the liquid glass counter (the number), `BarWipe` (the accent sweep). For CampusAI the beats are a
  student's verbs with an honest number each (Find jobs with the match percent, Plan classes with credits left, Join
  clubs, Track deadlines with days left, Ask anything), screens from the real phone app. The laptop, room and "an AI
  made this" overlay around the film in the reel are the creator's packaging, not the work.
- **Inspiration shelf, Nov 26 Muse pass** (each read frame by frame from Lucius's notes; one proof clip each):
  - *Placed* (Halmarr, a career and placement SaaS film): a mascot orb carries the story; stat cards tick beside a
    rising chart; "Build your [icon] path", a real app icon dropping into the headline (kit `InlineIcon`); lesson cards
    fan in 3D; a swoosh wipe into a 100/100 score. Take: one recurring character or object for the whole film, numbers
    that move instead of sit, the product's own icon standing in for a word. Fits CampusAI as the Job Match and degree
    stories, a near twin of what we sell.
  - *JustPaid* (Halmarr): the look. A warm peach to violet mesh world, frosted glass cards of the product floating in
    depth with parallax, giant type beside a tilted device, one deep accent word (kit `FrostDepth`). Take: the ground is
    a living gradient, never flat, and depth of field does the layering.
  - *Pulse* (thejimmy.vision): pain hook, reframe question, product answers, benefit imperatives, call to action; a
    typed headline whose key word sits in a filled pill; a funnel of dark pills joined by arrows with % tags (kit
    `PillType`). Take: one pill per line, on the word the line is about, and every % from the facts file.

**Stageshow's rules worth keeping** (2026-11-18, from Stageshow, Muse send; Benji Taylor's skill, MIT, trialled
and security-passed first). `npm run gate` checks the motion faults; these are the framing and craft calls it can't.
- **Poster = the payoff state**, never a frame mid-change. It is also what a reduced-motion viewer sees. The film still
  ends on the logo; the poster PNG is the answer, the filled week, the number landed.
- **Loops reset with a seen cause or out of view.** Data never rewinds in view: a count, a list or an answer that runs
  backwards to restart reads as a glitch. Cut, cover, or let the last frame hand back to the first.
- **Added layers leave in one reverse stagger,** 40 to 80 ms apart, last in first out, never all at once and never one by one at reading pace.
- **Numbers roll last digit first,** and reserve the width of the final number so the line never re-centres when a digit
  column arrives (the gate caught that on `LaunchTransitions-16x9` at 14.7 s: the line jumps 23 px when 9 becomes 10).
- **A status word changes on its own pill:** the pill holds its place and its word changes inside it; the row around it never re-lays out.
- **Crop to where the story happens.** One gutter, either full bleed or a full gutter, the same on every side that has
  one; nothing the story opens (the window, the answer, the card) cut by the frame edge.
- **A word budget of 3 to 7 real strings** a viewer must read in the whole film, product text included. Over 7, cut words or cut a beat.

**Film styles to borrow motion from** (Studio page, "Film styles"): Dark Tech Keynote for
CampusAI launches (its grammar only: one accent for what the product does, transitions only as
UI expanding or collapsing, numbers resolving from noise), Swiss Motion for FigBlossom, Data
Storytelling for numbers, One-line Drawing for Fig. A style is its rules, not its palette.

## Laptop premiere (2026-12-07, the evy.io laptop reel via Muse; Jacob: "almost exactly")
**What it is.** One phone shot of a laptop on a desk in a purple LED room, our launch film playing full screen on the
glass at its own speed with its own sound, one white caption box above the laptop the whole time ("What if your college
had a launch video"). The first 1.6 s are handheld: the phone starts low and close on the keyboard, lifts and pulls back
into a locked pose with a shake that dies out, and the screen wakes at about 1.1 s as if a key was pressed. Then the shot
is locked to the end, no cuts. Template `src/templates/LaptopPremiere.tsx` (props in `laptop-premiere.example.json`,
compositions `Template-LaptopPremiere-9x16` and `-4x5` in `laptop-premiere-entry.tsx`), on kit `LaptopRoom` with the
`led` preset. Skill `/laptop-premiere`. Proof: `Motion/Dec 7 videos/Laptop premiere, our launch film on a purple LED
laptop, proof, vertical (Dec 7).mp4`.

**A second way to light the room (2026-12-29, EyesOn Studio's Google Maps film, Instagram DhgpXxCg9r1, 22.6 s, via Muse; Jacob: "Great vid").** One light
washes the whole wall and changes colour the whole time: green, blue, violet, red, back to green, about 6 s a lap. **It does not change on the cuts**, it
drifts across them, so a fast film feels calm. The desk is glossy and shows the screen upside down underneath. A hand taps a key at 0.6 s to start it.
The film on the glass is worth copying too: one round light becomes the search bar, then a ring, and the ring turns edge-on and comes back as the map pin
(5.4 to 7.0 s). A calm voice says one short line a beat, and each line is two or three words on screen ("Search / The area"). For us the shape that travels
could be the Ask CampusAI bar: a dot, the bar, then the pin on the campus map. Not built.

**When to use it.** When a full launch film already exists and the post should feel like someone found it playing on a
laptop, not like an ad: the premiere of a launch film, a feature film shown to the people it is for, a school or partner
"what if yours had one". The room carries the post; the film on the glass carries the story and ends on the logo.

**The film on the glass: the default structure** (evy.io's, read frame by frame over 49.5 s). A pain hook in two lines
("Hiring is tough. We just made it easy."), the AI introduces itself (a gradient orb, "Hi, I'm Evy, your AI
interviewer"), setup steps with a cursor clicking glass cards, the core moment (the live interview), the results, a
number-led payoff (a count from 3% to 50% with avatars popping in round the orb), the tagline, the logo and the call to
action. Word-by-word headlines with one gradient word, a voice throughout. Ours: the student's pain, CampusAI saying what
it is, one real setup step, the real chat or plan doing the core job, a true number from `facts.md`, the logo.

**The truest version is real phone footage of a real MacBook playing our film**, which beats the code-drawn room. Shoot note:
- A dark room, one purple LED strip on the wall behind the laptop, a little above the lid.
- Phone locked on a tripod at keyboard height, slightly above, the screen almost the full frame width.
- The film full screen (no dock, no menu bar), brightness up, keyboard backlight on.
- One take, nothing moves; the caption box goes on in the edit.
- Start the take with a hand reaching in to press a key, which starts the film.

## Archive swap (2026-12-12, Angus Sewell reel via Muse, Instagram Dg0LzIXSVIq; Jacob: "We should def do a few of these")

A real TV commercial from before 1964 whose copyright was never renewed is public domain. Take one, keep every shot
as it is, and swap only the product. The footage is genuinely old film, so the ad does not read as AI. It is the
opposite method to "The Advisor" (an invented 1960s man, generated): here nothing is generated except the one object.

What the reel showed (watched all 60.4 s, a frame every 2 s): a black and white 1960 still with a white rounded title
card ("How to cash a dead commercial"); "1960 / Yours" split frames, the original packshot above and the swapped one
below; proof cards (a news headline about retro AI ads, the copyright table, the Archive record reading "Usage: Public
Domain"); the swap prompt on screen; Before / After of the same shot. His swap prompt asks for only the new product in
colour, but in his finished shot the bottle came out black and white with the film. Decide which on purpose.

The recipe:
1. Source. Search archive.org (Prelinger and the classic TV commercials collections are the richest) for a 1950s or
   early 1960s spot about something students do: studying, the telephone, a typewriter, a guidance or "plan your
   future" film. Open its record and keep it only if Usage reads Public Domain and the date is before 1964. Save the
   record link with the project. Never a spot whose brand is still trading under that mark.
2. Shots. Break the film into shots with times and say which object in each is the product.
3. Swap. One reference image of the new object per shot, and a preservation prompt: name the exact object to replace,
   anchor it to the reference, give its framing and lean to match the original packshot, demand the original's camera
   jitter, grain, lighting and softness, keep printed text exact, and ban voice, graphics, extra objects and the old
   brand mark. Higgsfield's model is what he used; Flow (which "The Advisor" already uses) is the first thing to try,
   because it costs no new account.
4. CampusAI's product is software, so the swapped object is a phone (or a laptop) with a plain screen, and the real
   product is composited onto that screen in Remotion from a real capture. Never let the video model draw our screen:
   a drawn screen is a fake product. Then cut to the real product big, as "The Advisor" does, and end on the logo.
5. Post with the AI-generated label on, and keep the Archive record link in the caption notes in case anyone asks.

Where it goes: the weekly post run pitches it. Not made in the Muse pass. Spends credits on the swap shots.

## 3D that looks real: three checks and twelve words (2026-12-24)
From Graphy Arshad's "Why your 3D render looks fake" (Instagram DhSETtNuYYt; Jacob: "Need this to be applied to our stuff") and
Ali's twelve graphics words (DhVKMwOzeMP), both via Muse. **Every new 3D shot passes all three before it is shown:**
1. **Big, soft lights.** A smooth surface looks like whatever it reflects, so give it something: `SoftLight` in `SoftSheets.tsx`
   (a softbox, side strips, and one wide light made of nine lamps, so shadows are tight at the contact and soft further out).
   A single `directionalLight` over the stock room is what made ours look like plastic.
2. **No sharp edges.** Real edges are rounded and catch a line of light. `slab()`, or a bevel with 8 or more segments.
3. **Break up the surface.** Fibre, brush lines or grain in the gloss, never one even value. `grain("paper")` or `grain("fine")`.

**Where our 3D stood that day (read from the code):** almost nothing passed the third check. The realistic laptop passes the
first. The phone film, Sketch to object, Card drop, Low poly, Brick world and Clay explainer light with one hard lamp. Bring a piece up to
this the next time it is used; finished films stay as they are. Low poly and Brick world are flat on purpose, so only light
applies. Before and after on our own phone: `SoftPhone-Proof-9x16`.

**Ask for the technique, never "make it realistic".** The words, and what each one buys: procedural noise (flat colour becomes
sand or paper), normal mapping (cracks and dents), roughness map (chrome against rust), ambient occlusion (dark gaps), soft
directional shadows (things sit on the ground), subsurface scattering (light through cloth, skin, wax), planar reflection (wet
floor, glass table), water caustics, fresnel rim light (an edge glows), volumetric fog (depth), emissive bloom (fire, screens),
ACES filmic tone mapping (ties it together). **For our screens use neutral tone mapping instead of ACES:** ACES shifts CampusAI
red and greys the whites. A product shot needs about five of these: roughness, occlusion, soft shadows, rim, tone mapping.

**Building a place, not a product (2026-12-25).** Nine more words, from @twentyai.xyz's sky temple (Instagram DhUiQOSNx2b, via
Muse; 54 s, all three.js, one word added at a time): signed distance fields (smooth lumps become rock), procedural architecture
(real columns and trim), instanced foliage (many trees, cheap), world dressing (lamps, flags, people, so it has a size), flow maps
and mist (a blue strip becomes a waterfall), global illumination, volumetric clouds, god rays, cinematic finish. The order is the
lesson: shapes, then things that show scale, then light, then the finish. In the frames the biggest jumps were the architecture
and the light, not the finish. Keep the camera path the same between versions, so a before and after reads at once.

## A whole ad in Blender (2026-12-28, seungho__yeo's Mammoth Coffee spec ad, Instagram DhXMbFGhegO, 29 s, via Muse; Jacob: "How can we do this")
He says Claude wrote it all in Blender, 720 frames, no AI video. Watched every 0.5 s and every 0.1 s at the joins; the sound was not heard.
**Start with the idea, not the look** (Jacob, same day): the subject has to be about CampusAI and what it does, or it isn't worth making.
- **One idea, and it is in the name.** The mammoth is inside the coffee. The film goes in to find it, it comes out at 13 s and is held for more
  than 4 of the 29 seconds. The shots before it are about 2.5 s or less. So: say what is inside our thing before choosing a single shot.
- **Every join is a way through something**, always moving forward: into the crack of a bean (1.0 to 1.5 s), out through a blown-out light
  (2.9 to 3.0), down a tunnel into white (5.2 to 5.5), into the eye (17.8 to 18.1), out of a bright hole onto a cold glass (18.9 to 19.0).
  Two unlike places feel like one move. Cut on the frame that is all bright or all dark.
- **One big moment, then slow motion.** Straight down on the drawing in the cup, it spins (12.2 to 12.9 s), the thing comes up while the
  picture is still blurred, the camera drops to the side in half a second, and then everything hangs for 2 s so you can look at it.
- **One small thing to find.** The mammoth's eye is a coffee bean, and the caption asks what it is made of.
- **For us:** app screens are real captures standing in the 3D place. First the story, then grey blocks on the camera's path, then one
  finished frame, then the film.

## One photo, one move (2026-12-28, Mondesire Labs' "clouds to zoom" and "speedster set" reels via Muse; Jacob: "I want some of these (mostly 1st) for UMD campus")
The real photo is the LAST frame, and everything before it is the way there. Read off the frames:
- **The drop** (clouds to zoom, about 6.8 s): open looking steeply DOWN through broken cloud at lit streets, already moving. Cloud
  crosses the frame in the first half second and hides the change of scale. Steady fall for 3 s, then the camera tips up and slows for
  about 2 s, and it lands almost still on the photo. The look down is what people remember, so the ground has to show in second one.
- **The rush** (industrial rush, 9 s): from high above to an empty lot, the building goes up floor by floor in dust, ends on the photo.
- **It sets itself** (speedster set, 7.7 s): empty table, then one thing arrives per shot, six hard cuts about 1.1 s apart, a gold streak
  leading each thing in and something landing at the end of it (dust, sauce, splash). Last shot is the photo, whole.
How ours was made: a real campus photo as the first frame, ask the video model to RISE from it into the clouds, then play it backwards, so
it lands exactly on the photo. It came out wide because the photo was wide, so crop the photo to 9:16 first. About 28,000 ElevenLabs
credits a clip, so ask before each one, and post with the AI label. Ours sinks past the horizon instead of looking down: next time ask for
"camera pointing straight down" at the top of the rise. No model may draw our product, a sign or a seal. Our real screen comes after the landing.

## A model on a table becomes the place: plan it grey first (2026-12-29, Niko Baratashvili's two Blender reels, Instagram DhXbIBrx0Zd 20 s and Dhe6oR0xH6d 24 s, via Muse; Jacob: "Can we do one of these around UMD campus but w campusAI components popping up?" and "They have people")
Both were watched every 0.5 s with sound. The finished picture runs on top, the grey 3D plan underneath, on the same camera path.
- **The shape:** a small model on a table (0 to 2.8 s), the camera dives into it (2.8 to 4.2 s), one unbroken flight at eye level past things that
  matter, then up and out to see the whole of it. No cuts. The only trick is the dive: small becomes full size inside the blur while the camera looks down.
- **Sound:** a held soft chord over the table, and the beat drops exactly as the camera dives (about 2 s in one, 3 s in the other).
- **Speed comes from near things:** a column, a tree or a wall passes close to the lens between stops. The stops themselves are slow.
- **People are pegs in the plan.** Plain capsules with no arms or legs, each standing where a person should be. The video model turns each one into a
  person in that same spot. Limbs on the stand-ins make the motion stiff.
- **What we have:** the flight round the real Maryland campus is built (on Jacob's Mac, `films/campus-flight/`): Van Munching with a job match, McKeldin Mall
  with a club, Stamp with an event, Hornbake (where the Career Center is) with a resume suggestion. Real cards stand up like a page in a pop-up book as
  the camera arrives, then all four show on the model at the end.
- **To make it photoreal:** ElevenLabs' own pages say Happy Wan takes reference videos up to 45 s in total and Seedance 2.5 clips run to 30 s, with a video
  reference guiding the camera path. **We have not tried it**, and it spends credits, so ask first. Send the grey plan WITHOUT the cards, then lay the real cards
  on afterwards from the same camera. No model may draw our product, a sign or the words on a building.

## One press, and it builds itself on the keyboard (2026-12-29, Motion IA's "Blender & Claude code" reel, Instagram DhfV__AI-M2, 27 s, via Muse; Jacob: "We should do a vid like this where it's like computer / college got an upgrade")
Watched every 0.5 s, and every 0.1 s round the press, the build and the break-out. The sound was not heard.
- **One cause, one chain.** A key is pressed (1.8 s) and nothing after it needs explaining: lightning, the keys jump, one red key stands up (5.2 s),
  the car builds out of it (5.5 to 14 s), it drives (15 s), it bursts through the screen (18.1 s) and it is outside. Each step is bigger than the last.
- **The seed is a part of the place.** The red key is the first piece of the car, so the thing never "appears". Pick the seed first.
- **The build is half the film,** about 8.5 of 27 s, on a camera that slowly circles at key height. Small parts first, big shells last, sparks where they meet.
- **The way out is the screen.** The lid cracks into pieces in 0.1 s, the pieces keep flying in the next place for about 1 s, and the camera whips to the
  side of the car while they do. The room is still visible behind it for half a second, so the two places overlap instead of cutting.
- **What scale does:** keys the size of paving stones, a very soft background, the camera almost on the keys. That is what makes it feel small and real.
- **Ours, tried the same day (on Jacob's Mac, `films/campus-upgrade/`):** the C key is pressed, the keys turn over and each one carries a piece of the real
  Maryland campus on its underside, then the buildings and trees come up. No car and no mascot: the thing being built has to be the student's own world.
  When a piece turns over, pin its picture to where it will land, or the picture slides while it moves.

## Finish after it's drawn, and start with three moods (2026-12-29, @yuliva1dez's cyberpunk city made with Claude and Blender, Instagram Dhg4qD7NETg, 39 s, via Muse; Jacob: "Should learn from this")
Watched every 0.5 s, and every 0.1 s round four of the changes. Gemini heard the sound: no one speaks, one dreamy electronic track, no drop, no effects it could make out.
- **Half the look never touches the 3D scene.** Of the 17 steps named on screen, nine are the scene and the air in it: blocks, buildings, the person,
  surfaces, light, signs, traffic, haze, rain. The last eight are done to the finished picture: contrast, colour, depth, light wrapping round edges,
  a wide soft glow, sign glow, lens smudges, last accents. So a note like "bluer" or "more mist" should not mean drawing the film again.
- **Save three things with every 3D frame:** the picture in linear light (EXR), a depth map (how far away each pixel is), and any lamp that matters
  drawn by itself. Mood, mist and glow can then change in seconds.
- **Three moods of one frame, before anything moves** (the creator's tip: ask for three versions, pick one, go forward with that). Draw one finished frame, make
  three clearly different moods from it, and let the person pick. It comes before the 3 to 5 finished frames in the order.
- **Each step controls one thing, and says so** ("controls the mood", "controls the distance"). Give notes and changes the same way, one step at a time.
- **As a format:** the finished shot for under 4 s, then grey blocks, then a new layer about every 2 s on one camera. A layer arrives over what is already
  there in about 0.3 s, never a cut. Our McKeldin film already has this shape, so don't make it twice.
- **Ours, tried the same day (on Jacob's Mac, `films/_blender-kit/depth.py` and `after.py`):** the McKeldin night picture became clear night, blue hour and
  fog. The depth map took 8 seconds with the scene built, each mood about half a second. Turn the whole picture's colour as well as adding mist, or a
  reflection keeps the old mood. Mist does not reach reflections, and none of this has been tried on a moving shot yet.

## Sound
Licensed tracks and 144 effects in `shots/audio/`. Cut to the beat with
`shots/method/music-beat-sync.md`, and let the song's sections set each shot's energy.
`shots/method/sound-design.md`: a sound on the moments that matter, not every cut; the problem's
sounds scattered, the product's sounds one family, centred; two real silences before the turn.

**Each effect belongs to one cut, and lands on it (2026-12-07).** From a TikTok SFX pack promo
(@1cho.mejia, 7.3 s, watched every 0.25 s) where every sound was shown on the move it was made for.
The pairings worth keeping, with where to find ours in `shots/audio/sfx/`:
- A charge into a short data blip as something materialises: a white silhouette flashes in for
  about one frame (0.85 s), then the real figure. `data/` plus a short `light/` tail.
- A charge into fast clicks as a picture slides in as vertical strips, about 0.3 s from first strip
  to full (3.1 to 3.4 s). `data/` or `mech/`, one click per strip.
- A camera flash on a hard cut to a new place, held about 0.5 s. `camera/`.
- One mechanical click per word on kinetic type, a word about every 0.25 s ("These", "SFX",
  "are", "SO", "its crazyyyy"). `mech/` or `text/`, alternating two close samples (sound-design 4.2).
Wrong pairing reads as a soundboard. If the sound has no move on screen, it goes.
In code (2026-12-08): name the move and the cue library picks the sound, `appear`, `strips` (pass `index`), `flash`,
`word` (pass `index`) in `src/system/sound/cues.ts`, placed by `Score`. Hear all four in
`src/trials/proof-cutsounds-1208.tsx` (Cut sounds on the Studio site).

**The sounds themselves are the weak spot (2026-12-11, @harrisonniap "Steal my favorite SFX" TikTok via Muse; Jacob:
"these are way better than ours").** His eleven, in order: metallic riser, camera click, ding, mouse click, phone
charging, Mac typing, gear, cellphone charging, camera shutter, punch stop riser, cinematic impact. The reel is made in
CapCut, so they are likely CapCut library sounds, which we cannot lift. What we have against each:
- Owned, but ours may simply sound worse: camera click and shutter (`camera/`, 13 files), ding (`ui/`, 4), gear
  (`mech/gear-lock-metallic`), cinematic impact (`impact/`, 24), Mac typing (`text/typing-laptop`, `key-single-press`).
- Missing: a real mouse click (ours are UI clicks, and our product films show a cursor clicking), a phone charging chirp,
  a metallic riser, and a punch stop riser (a riser cut dead into one hit).
- Already a rule: riser then impact closes a section (`shots/method/sound-design.md` 4.3), a click on the cut (`flash`).
Next step: replace these from free, licence-logged sources (Mixkit, Pixabay), log each in `shots/audio/ATTRIBUTION.md`,
and have a person listen side by side before any becomes a cue.
**Heard properly on 2026-12-31**, so here is what his sounds do: metallic riser 1.6 s, rising, glossy, cut clean; camera click
0.3 s, dry; ding 0.6 s, one pure bell; mouse click 0.15 s, a dry plastic tick; phone charging 0.8 s, two warm notes going up; Mac
typing 0.9 s; gear 0.6 s of ratchet ticks; shutter 0.4 s; punch stop riser 0.7 s, then a hard stop; cinematic impact 2.4 s, deep.
What makes them better than ours: each is one clean event with a sharp start and nothing under it. The four we lacked are now
made from scratch (no licence to log) and in Jacob's sound library on his Mac since 2026-12-31, by his word:
`shots/audio/sfx/riser/riser-metallic.wav`, `riser/riser-punch-stop.wav`, `ui/click-mouse-real.wav`, `ui/phone-charging.wav`. The files
are not in this repo, and none is a cue yet.

## Remotion traps (learned on real films)
- ANGLE is OFF (`remotion.config.ts`): it dropped whole layers out of frames after layout
  changes. Turn it on for one composition only if GL transitions are truly needed, then check
  every frame of every beat whose layout changes.
- Avoid compositing triggers in any beat that animates layout: `transform: scale()`, `zoom`, and
  `overflow: hidden` with `border-radius` each cost frames. A push-in on layout is a resize.
- Reserve a fixed height on any line being typed so arriving text never reflows its block.
- When a visual bug moves to a different element each fix, the variable is the renderer, not the CSS.
