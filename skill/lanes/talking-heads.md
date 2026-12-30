# Lane: talking heads

A person speaking to camera (Jacob, a founder, a student). Everything in `editing.md` applies;
this adds the face and the effects.

## The face
- State a **face-safe zone** in the brief: where the face lives and where captions and effects
  may go. Nothing ever crosses the face.
- Captions word-lit by the editing lane's rules, never ahead of the voice.
- Punch-ins on a person are cuts between two framings of the same take, not zooms that crawl.

## The effects (Jacob, 2026-10-22: build them when the first talking-head film arrives)
The list, what each looks like, and what we already own is `Design/motion-vocabulary.md` Part 3
(from Corbin Sylk's Effect of the Day). The missing ones sit on the Elevation Run want-list
(`Lucius/packages/elevations/wants.md`). The first talking-head film is the moment to build the
ones it needs, **into the kit** (`studio/src/kit/`), so the second film just imports them.

What we own today: the 3D card ring (`carousel-3d`), slot-machine rolls
(`pill-chip-slot-cycle-handled`), a before/after slider, push-in and pass-through camera moves.
Missing: the match cut onto a lit word, the liquid-glass graph, the close-up monitor look, the
A vs B jump, the shutter strike.

## Effects from @mrcreates.ai (2026-11-10)
From his reel "17 effects. Zero editing." (instagram.com/reel/DfgiBYTIUmV), stepped frame by frame; his prompts are
DM-gated and were never seen. We owned 7 of the 17. These four need no person and are built **in the kit**
(`import { Checklist, GlassType, CoverStory, UIWorld } from "../kit"`, source `src/kit/effects/`), each its own look,
each taking its content as props and real captures only. Samples render from `src/kit/effects/entry.ts`
(`Effect-<Name>`), facts in `films/effects-mrcreates/facts.md`.
- **Checklist** (`Checklist`): a numbered list on screen the whole time, the current item boxed and bold, done ones
  ticked, the rest grey; one card below plays the item, a 02/04 counter in its corner, the name in a pill on its bottom
  edge. Reel: 17 items in 19.5 s (0.95 to 1.45 s each), hard cuts, the box snaps a row and widens over 3 frames, the
  pill pops from 60%, the card blurs out over 3 frames first. Ours holds each item for the reading rule. Blush grid
  paper, Plus Jakarta Sans and a Newsreader italic. Vertical.
- **Glass type** (`GlassType`): a hard cut to a loud gradient (ours crimson to pink with a warm sun), then a frosted
  panel with one huge outlined word sharpens in 4 frames after the cut (0.13 s), BEHIND a real capture that covers the
  bottom of the letters; 3 frame blur-out; the ending shrinks the glass to a tile holding the logo. Frost is a blurred
  copy of the ground clipped to the panel (renders headless; no `backdrop-filter`). Outfit. Any shape, sample square.
- **Cover story** (`CoverStory`): a cream page with the subject already on it; a red Didone masthead drops from above
  the frame in 3 to 4 frames behind the subject, then the issue line (+0.25 s), a big red number (+0.35 s), a black
  label box out of a blur (+0.55 s), a barcode (+0.65 s); the ending puts the logo where the masthead was. Bodoni Moda,
  Hanken Grotesk. Sample 4:5.
- **UI world** (`UIWorld`): the subject fills the frame about 0.15 s, a hard ease-out pull-back (8 frames) reveals it
  inside the interface, and real CampusAI pieces build around it one at a time, each out of a blur in 5 frames, 7
  frames apart; one can change state on screen (`swap`: a before and after capture). The reel's interface is flat; ours
  sits the pieces at depth in real CSS 3D with a slow orbit, on deep oxblood, Geist. Ends by pushing through the
  phrase into the logo. Sample wide.

The six that need a person are built too (2026-11-10), in the kit (`import { Orbit, CouchWall, FrameBreak,
GreenScreen, DigitalZoom, Vertigo } from "../kit"`). Each takes the person's `clip` and their cutout `person` (a VP9
alpha webm, made with MediaPipe; the editing lane says how) and is framed so the cutout's bottom edge stays off
frame. They were tested on Connyct footage that stays on Jacob's Mac, so there is no sample in the repo.
- **Orbit** (`Orbit`): three small tiles travel a dashed ring around the chest, behind the person on the far side and
  in front on the near side, full frame. Pick the start angle (`phase`) so no tile changes sides over their body.
- **Couch wall** (`CouchWall`): the background wipes to a warm wall, a couch back slides up behind them, then framed
  pictures pop on one at a time, 4 frames apart, each a few degrees off level.
- **Frame break** (`FrameBreak`): they sit in a card that insets while they stay the same size, so a gesture breaks
  the card's edge; small chevrons mark where.
- **Green screen** (`GreenScreen`): a snap to flat chroma green, then a diagonal wipe to the new background, blurred
  and darkened a little, with a soft light wrap.
- **Digital zoom** (`DigitalZoom`): a phone camera's interface (corner brackets, red dot, a yellow focus square that
  locks on the face, a 1.5x / 1.6x / 2.3x readout in Inter) while the shot punches in on the words that matter. Best
  on a wide shot.
- **Vertigo** (`Vertigo`): the background becomes a thin blue line corridor that stretches while the person holds the
  same size, landing on the line that matters.

## Effects from Skill Stack Store (2026-11-15)
From the TikTok "20 Claude Effects in 20 Secs" (tiktok.com/@skill.stack.store/video/7708204558081690911, Muse, Base
1056), stepped frame by frame; it sells a paid skill we never bought or saw, so all 19 are our own builds from the reel.
Facts and timings: `films/effects-skillstack/facts.md`. We already owned two of its 21 (orbit ring is close to `Orbit`,
dolly zoom is `Vertigo`). All are in the kit (`import { PressFont, ... } from "../kit"`), each taking its content as props,
person effects taking `clip` plus the cutout `person` and/or `matte`. Words on screen come from the clip's
`captions.json`, never made up. Tested on footage that stays on Jacob's Mac, so there is no sample in the repo.
Frame takeovers (the page or picture becomes something else):
- **Press font** (`PressFont`, `PressPage`): hard cut to a cream front page, blackletter masthead, serif caps headline,
  italic deck, the live footage printed as a 45 degree halftone. ~1.4 s; the headline settles in 3 frames.
- **Impact frame** (`ImpactFrame`): 2 inverted flash frames, then a posterised two-tone portrait with screentone and
  manga speed lines redrawn every 2 frames, a huge condensed word slamming in at the bottom, shake 18 px settling to 3.
- **Bank note** (`BankNote`): a green engraved note lands in 6 frames, the live portrait as line engraving in the oval,
  a serif number counting up to land on the spoken number.
- **Letter dive** (`LetterDive`): hard cut to cream, a word types on one letter every ~2.4 frames with the footage only
  through the letters, 14 frame push, then a 5 frame dive into one stroke back to the footage.
- **Paper tear** (`PaperTear`): rips any page open as a V in 6 frames with fibre edges, halves gone within 9 more.
- **Layer explode** (`LayerExplode`): punch out to 62%, the frame turns 28 degrees and splits into five glass planes
  (ground, footage, cutout, title, a waveform from the real audio), then snaps flat in 5 frames.
- Shared engine: `InkScreen` (halftone, engraving, threshold; SVG filters, renders headless).
On and around the person:
- **Clone row** (`CloneRow`): darker copies fan out behind him in pairs every 9 frames, a few frames behind his motion.
- **Day dial** (`DayDial`): a cream clock disc rolls in behind him over 16 frames, days in italic, turns on the spoken day.
- **Code body** (`CodeBody`): his silhouette redrawn as code characters in Geist (proportional, centred in a grid; no
  monospace), colours from the footage inside the matte, grid 90 to 14 px in 3 frame steps. Decodes frames itself with
  mediabunny (`frameGrab`) so the render is deterministic.
- **Post wall** (`PostWall`): square tiles drop in row by row, 2 frames a row, then drift up. Tiles are props.
- **Sketch words** (`SketchWords`): background to cream paper, the word's real outline draws itself over 22 frames,
  a second wobbly pass, then a gold swoosh.
- **Head stack** (`HeadStack`): paper tags land beside the head on each phrase, then flick up in 8 frames.
- **Blow away** (`BlowAway`): he breaks into 3 px dust left to right over 30 frames. There is never a clean plate in
  our footage, so it reveals a `ground` prop (b-roll or another shot). Film two seconds of the empty set on the day
  for the reel's exact look.
Overlays and cuts:
- **Live cursor** (`LiveCursor`): a named cursor glides in on a curve, drags a gold selection box round the person,
  handles pop, a size badge lands.
- **Comment drop** (`CommentDrop`): each spoken phrase drops in as a white pill (6 frame fall, spring), words lit as said.
- **Blade slice** (`BladeSlice`): a streak crosses in 3 frames at 25 degrees, the halves shear 100 px along the cut,
  hold 7 frames, heal in 7.
- **Predict keys** (`PredictKeys`): a phone keyboard we draw types the spoken words, the suggestion bar guessing from
  the captions, send on each sentence end.
- **Rack focus** (`RackFocus`): matte-separated focus pulls (room 26 px blur, person 20 px, 14 frames each). Made
  stronger than the reel's, which was too subtle to read on a phone.
- **Voice note** (`VoiceNote`): ours from the name only (the reel shows nothing for it): a chat voice-note bubble with a
  waveform from the clip's real audio, the play head moving with the speech, a transcript lit word by word.

## Vibha Ramprakash's 51 effects (2026-11-18, `studio/effects`)
Her free MIT renderer, now in the studio: `npm run effects -- <effect> clip.mp4 out.mp4 --start 1 --end 4` puts one of
51 face-tracked effects on a real talking-head clip in about 7 s (Python and ffmpeg, no Remotion; first run sets itself
up). `npm run effects -- --list` names them; options and the plan format are in `effects/EFFECTS.md`. Use it to try a
look on real footage, then build the keeper into the kit if it earns it. All 51 plus three looks are on the Studio
site with previews on Aiden's Connyct clips. It fills two gaps named above, the liquid-glass graph and the match cut.
Close to what the kit owns: orbit, checklist, cover-star, locked-on, select-resize, profile-wall.
Pass our own words and numbers to every effect: left out, several show her sample numbers and text (see
`effects/README.md`).

## When the product appears beside the person
It follows the product-films lane: real capture only, frameless or the real device, captions
still below the product.

## A series gets one house look (2026-11-18)
From @eightsenses.media's reel "ALL OF THIS, 4 speakers one skill" (instagram.com/reel/Df5QrYGkgiR, Muse Nov 18): four
people, four moments, and they read as one show because every clip is made of the same materials. So when clips belong
to a series, choose ONE look once, before the first clip, and record it with the film as `films/<series>/look.json`
(a `HouseLook`: palette, caption style, frosted card, italic serif accent, ring colour). Every clip in the series reads
that file and nothing else; effects from the lists above still go on top, but they take their colours and type from it.
A new look is a new series. In the kit: `houseLook("violet" | "ember" | <look.json>)`, `HouseEdit` (one clip in the
look: word-lit captions held as whole phrases, one frosted card landing on a spoken keyword, the serif accent, an
optional ring) and `SpeakerFan` (the reel's opener: the series' clips fanned in 3D under a short title). Only words the
speakers say go in captions and cards. Tested on Connyct footage (two people, four moments), so the sample is private.

## Podcast edit: dot globe, word behind the head, reeded title (2026-11-18)
From @eightsenses.media's reel "PODCAST edited this, not me" (instagram.com/reel/Df447Vfj36j, Muse Nov 18), read frame
by frame; it sells a paid skill we never bought or saw, so these three are our own builds. The reel edits a raw podcast
clip: a whip in, a keyword behind his head, a dot globe forming round it, then a fluted-glass title on his last words.
All three are in the kit (`import { DotGlobe, BehindWord, ReededTitle } from "../kit"`), take their words from the clip's
`captions.json` and render headless. Person effects take `clip`, the cutout `person` and a `frame`; `DotGlobeLayer` and
`BehindWordLayer` are the same parts without the footage, to stack several on one person.
- **Dot globe** (`DotGlobe`): blue dots fly in from seeded points round the frame on a slight curve with short streaks,
  about 1 s in the reel (ours 32 frames, the last dot landing on the cue), and close into a dotted wireframe sphere
  (meridians and parallels) round the head, then it turns slowly (22 degrees a second, axis tipped 16). The far half
  draws behind the cutout, the near half in front; front dots fade to a trace over the `face` ellipse so nothing crosses
  the face. Make the sphere wider than the head so dots change layer beside it.
- **Behind word** (`BehindWord`): a small lowercase lead line (Inter) above one huge condensed word (Barlow Condensed
  800, white to grey) behind the head. The lead line shows 0.35 s early and lights each word as said; the keyword lands
  on its exact first frame out of a blur in 4 frames, then pushes 4% so it is never still; the next beat swaps in on its
  own keyword. The room darkens a little behind the type, fading out well above the cutout's bottom edge. Hold each beat
  its reading time; a fast talker gets one or two beats, not one per sentence. The kit had nothing like it (the Python
  renderer's `backdrop-word` is one fixed word with no timing).
- **Words that stand in the room, five checks** (2026-12-29, DAWE's "5 steps", Instagram DhgjW0XBw8q, 27 s, via Muse). For a word behind someone in real
  footage: (1) it leans the way the wall leans, (2) it stays put when the camera moves, (3) the person passes in front of it, (4) it is as soft as the wall
  behind it, (5) it has the same grain as the footage. Miss one and it looks like a sticker. `BehindWord` does 3 and leaves out 4 and 5, which is right for
  a graphic look and wrong for "it is really in the room". For that look, blur the word to match the wall and put grain over it last.
  Also worth taking: what the graphics break stays broken. The arrow smashes a pillar at 2 s and the rubble is there in every shot after.
- **Reeded title** (`ReededTitle`): a full-frame overlay of the closing words seen through vertical glass ribs, built from
  slices (each rib magnifies its own copy of the scene; no `backdrop-filter`). The glass slides in from the right in 8
  frames with a light streak, ribs relax from 2x to 1.32x as the type drifts under them; the small lead line (already
  said) sits ON the glass, since ribs scramble small type, and each title word appears on its own first frame. Inter Tight 800 on deep blue. Hold the reading time.
Order in the reel and our sample: whip in 0 to 0.3 s, keyword behind the head on the word, dots fly in when it ends and
close on the next phrase, the glass on the last words. Captions in the sample are two rolling rows below the face (a new
row pushes the last one up, so each stays its line plus 0.6 s); the last row hands off into the title's lead line. Tested
on Connyct footage (Aiden, the goal moment), so the sample is private: `src/private/person-effects/podcast.tsx`.

## Talking-head edit: face lock, placed captions, matte reveal (2026-11-18)
From Shaan Johari's reel "I filmed this. Claude edited it." (instagram.com/reel/Df4TGYjEZLu, Muse Nov 18), a 9 s
before and after of one take, stepped frame by frame; his breakdown is DM-gated and was never seen, so these are our own
builds. What the frames showed that the text did not: the captions MOVE, each line landing in a different open spot. All
six are in the kit (`import { FaceLock, PlacedCaptions, MatteReveal, GlowIn, ArcWords, RibbonWrap } from "../kit"`), take
their words from the clip's `captions.json`, and take `clip`, the cutout `person` and a `frame` like the parts above.
- **Face track first.** `effects/.venv/bin/python -I effects/scripts/facetrack.py clip.mp4 track.json` writes the face at
  10 Hz (YuNet, the same detector as the 51 effects). In a two-shot add `--near <x>` to follow one person; run it twice
  to get both faces.
- **Face lock** (`FaceLock`): yellow corner brackets ride the face, easing between samples, with a small readout
  (FACE score, X, Y) that steps exactly 10 times a second; a big stat in Barlow Condensed Light types on her word one
  character every 2 frames and clears the same way; an optional word under the face. Keep the stat above the hair.
- **Placed captions** (`PlacedCaptions`): every line is placed where it is free: above the head, left or right of the
  face, or below it, tested at every frame the line is up against the face (expanded 35%), anything in `avoid` (another
  face track or a rect) and the platform's own buttons (`platform`: instagram, tiktok or shorts, from
  `src/lib/platformUI.ts`; approximate zones dated today). Words light on the voice per the editing lane, one accent word
  per line in Newsreader italic. `showZone` draws the dashed box the reel uses to show the rule.
- **Matte reveal** (`MatteReveal`): the show-your-work beat. A hard cut to the cutout as a flat silhouette (cream with
  turning arcs, black on white, or white on black), an italic lead line over one heavy word, held about half a second,
  one inverted flash frame, back to the footage.
- **Glow in** (`GlowIn`): on a hard cut the person is solid glowing white for 2 frames, then real over 3.
- **Arc words** (`ArcWords`): her words arrive one by one on a tilted ring round the head, far side behind it, near side
  in front, each out of a blur; `follow` a face track on handheld footage so the ring stays on her.
- **Ribbon wrap** (`RibbonWrap`): on a black-on-white matte hold a gold ribbon draws on in 12 frames, its upper loop
  behind the body and its lower band in front, while a two-part title lands with the big word behind the head.
Tested on the CampusAI street interview IMG_5696 (`public/post-leftonread/`, git-ignored; the cutout holds both people,
so every matte shows two silhouettes). Test entries are private: `src/private/person-effects/shaan-a.tsx`, `shaan-b.tsx`.

## Formats from the feed (people on camera, measured frame by frame)
Formats Jacob sent through Muse, with the timing measured off the frames, so a shoot can copy the shape and write our
own story into it.
- **The reporter (2026-12-02, Illinois Student Government's town hall promo, instagram.com/reel/DgY7fmrhTXW, 15.3 s,
  953 likes on a 2,620-follower account; Jacob: "good inspo").** One costumed host (fedora, tweed, a tiny handheld mic)
  asks one question, three people answer in one shouted breath each, then the host turns it into the reason to act.
  Measured: frame 0 is the host wide with the school's name in big red serif over him (0.1 to 0.5 s), a punch-in to his
  close-up by 0.6 s; the question as white phrase captions 0.8 to 2.9 s; a whip pan (about 3 frames of blur) into each
  answer at 2.9, 4.5 and 6.0 s; each answer lasts 1.3 to 1.4 s, the shouted word in capitals in the caption ("BRIGHT",
  "RENT", "HIGH"); back on the host at 7.5 s, a flyer pushed into the lens at 8.2 to 8.6 s; the ask 9.0 to 11.2 s; the
  date, time and room as a red block over him 11.3 to 13.1 s; a last whip and a fist to the lens on "events first!" at
  15.0 s. Wide fisheye phone lens throughout, the mic always in frame, dusk light on brick. Why it works: the costume
  is the joke and the hook at once, every answer is a complaint the viewer already has, the cuts never rest longer than
  1.4 s, and the pivot answers the complaints instead of changing the subject. For CampusAI the pivot is the product
  answering the complaints on screen, so the complaints must be ones CampusAI really answers. First shoot sheet:
  `~/Desktop/Desk/CampusAI reporter reel shoot sheet.pdf`.
- **"You're missing these" (2026-12-02, @collegewithavery_, instagram.com/reel/DfqUZOzOH3d, 38.8 s, 572 likes and 322
  comments on a 321-follower account; Jacob: "we should do one of those videos but be about using Campus AI").** A
  talking head lists three programs with real pay and deadlines. Measured: a white strip with the three logos and
  "freshmen & sophomores" pinned at the top for all 38.8 s; one caption phrase at a time just above chest height; a new
  inset card in the same spot under it about every 1.6 s (24 in all: memes, then each program's own card with the pay
  on a yellow highlight, then the deadline); ends on "comment PROGRAM and I'll send them". Why it works: the callout
  names the viewer in the first line, every card is specific (a name, an hourly rate, a date), and the deadline gives a
  reason to act today. Our version swaps the comment bait for the real chat answering the same question. Check every
  program on its own page first: the reel's P&G role was already filled. **Only with a real student on camera
  (2026-12-02, Jacob: "It was more of an actual student doing that... What you did there does not look good").** The
  no-person motion cut with designed cards was rejected. She films on her own phone's front camera, asks CampusAI on
  her own account, and the insets are her real screenshots of each program page and her real screen recording. Shoot
  sheet: `~/Desktop/Desk/CampusAI programs you are missing talking head shoot sheet.pdf`.
- **Two ways to say it (2026-12-04, TikTok @pr0ject47/video/7709835771955432734, 52.3 s, framed as David Ogilvy on
  brand storytelling; Jacob: "let's do one of these for campus ai").** One person talks to camera and says the product
  twice: a feature list, then a painted scene, then the moral. Measured: only three shots in 52 s. Wide, standing at
  the window, 0 to 8.6 s, for the problem ("Don't give me a list of features... paint me a picture"); a hard cut to
  wide seated in an armchair 8.6 to 43.6 s, one held shot for both versions; a hard cut to a tighter seated framing
  43.6 to 52.3 s for the moral ("stop describing what your product does"). The body does the cutting the edit does
  not: hands clasped and leaning in for the spec list (18 to 25 s, "foam, seven zones of support, 10-year warranty"),
  then leaning back with eyes up as the scene starts (25.3 s, "Or you could say it's six in the morning", peaking at
  31 to 36 s). Captions are two or three words a phrase, yellow italic, low in the picture, a new phrase every 0.5 to
  1 s; a two-line title (white with one blue key word) sits in the black band above for the whole video. Why it works:
  the words are the visual change, so it breaks our "change something every 2 to 3 s" rule and still holds; the list
  sets up the scene and the scene is the payoff. **For CampusAI it is a series, "The Advisor" (Jacob, 2026-12-04: "I want
  to take that video idea of this AI speaking in this thing that looks old... about advice... and how you could use
  these tools").** An invented 1960s man (Gemini still, never a lookalike of a real actor: Gemini drifts every
  "handsome 1960s ad man" prompt to one famous face, so describe the face, not the type) gives one piece of college
  advice per episode, and CampusAI enters two-thirds in as how you do it today. Talking clips come from Flow, Omni 1.2
  Flash, start frame = the still, 8 s per line, 24 credits each, one take per prompt. Kept from the original: the
  title band, yellow italic phrase captions, three framings with hard cuts, and the old-film picture (Jacob,
  2026-12-05: "too good a quality... a little grainy"): soften about 1.7 px, darken and warm, moving grain on top, type
  and pop-ups left sharp. Added: when he names CampusAI the film cuts away
  to the real product, big (Jacob, 2026-12-05: small pop-ups "don't look so good... rather show it"): a recorded chat
  answering the question, then the Job Match card, his voice carrying on; never mockups. Then the logo. Keep every line
  short enough to finish in 8 s: a line that runs out of time gets cut mid-word. Post with the AI-generated label on.
  Episode 1 (internships): `src/advisor/`, timings from `scripts/advisor-edit.py`.
- **The type is the edit (2026-12-07, TikTok @johnbucog_/video/7712539563553541397, 32.7 s, a creator ad for ManyChat;
  Jacob: "I love this caption and animation and movement style").** Every spoken word lands on screen, and size carries
  meaning: the key word set 5 to 10 times the size of the words around it. Measured: about 25 shots in 32.7 s, a hard cut
  every 1 to 2 s, each shot a new angle and often a new ground colour. One red (close to ours) for key words, small white
  sans for the joining words, heavy condensed black on the colour walls. The moves, with what we already own for each:
  - Opening (0 to 2.3 s): a top-down shot of him on a white floor, the camera pulling up so he halves in size by 1.0 s;
    the line "I have over 10 terabytes of footage" slams in along a 45 degree diagonal, one phrase every 0.2 to 0.3 s,
    each entering in about 2 frames with heavy blur along the line, and earlier lines repeat as big faded tiles behind
    until the floor is a wall of type. Ours: **Type wall** (`TypeWall` in `src/kit/effects/TypeWall.tsx`, proof
    TypeWall-Proof-9x16).
  - Colour wall (5.0 to 7.2 s): hard cut to his black silhouette on flat yellow, then flat red at 6.0 s; small words
    ("because", "I", "never") and huge ones ("NOT", "BAD,", "ENOUGH TIME.") land one per syllable about 0.2 s apart into
    a justified block beside him, and nothing moves once it lands. Ours: Matte reveal (silhouette and one big word).
  - Bent word (7.4 to 9.4 s): "know exactly" in red, bent along a wave with each letter tilted, small white words
    floating round it while the shot drifts. Ours: **Bent word** (`BentWord` in `src/kit/effects/BentWord.tsx`, proof
    BentWord-Proof-9x16).
  - Word behind the person (14.1 s "IDEA" behind his head, 29.1 s "TIME" with him walking in front): ours is Behind
    word and Red collage. Words on an arc round him (24 to 27 s, "DIRTY", "COMMENTING"): ours is Arc words.
  Why it works: no two seconds look alike, yet one red, one heavy face and one light face hold it together. For CampusAI,
  every move is now on the shelf: the diagonal type wall and the bent word were built on 2026-12-07 (proofs in
  `src/trials/proof-kinetic-1207.tsx`), so a talking-head post can use the whole style.

## The reaction before the work (2026-12-23, @ninobusinesss's Occium reel via Muse; Jacob: "This is a cool vid")
Watched all 11 s (Instagram DhQyxYNNo6v). Two shots. **0 to 4.4 s:** one person looks past the camera and slowly lowers their
glasses, mouth open, one fixed caption ("POV: The branding is better than the business idea."), no words spoken. **4.4 to
11 s:** a hard cut to what they were looking at, a monitor in a dark room with a warm lamp glow and a candle, camera locked,
while the screen runs through ten pages at about 0.6 s each, columns sliding in one after another, and lands on the logo for
the last second. Why it holds: you see that it is good before you see it, so 4 seconds go by waiting for the reveal.
- **For us:** a student films the 4 s reaction on a phone (a real one, to a screen they are seeing for the first time), then
  cut to `/monitor-tour` or `/laptop-night` with real pages at that pace. Two shots, one caption, no voice.
- The caption is about the viewer's situation, never praise for ourselves.
- Do not copy: "comment BRAND" for a DM, or a hired reaction to something they never saw.

## Bring the shots back as proof (2026-12-29, @jacksholdies's lazy artist reel via Muse; Jacob: "Great inspo")
Watched all 52 s in frames, every half second (Instagram DhicEmMyzjk). The sound was not heard. For 28 s it plays as one person
talking about their goals. **At 28 s the opening shot shrinks into a white-framed tile on black,** a cursor beside it, and a
scan line wipes across it. Then two more shots you already watched come back the same way, about 2 s each, each with the
same few words next to it on torn paper labels. The third one adds "Even this was". It works because you check your own memory: you already saw these.
- **Also in it:** "explode" sits behind the head for 2.5 s, then the letters burst apart over about 1 s. The phone call at 5 s comes back
  at 44 s as the ending, so the film closes where the story started.
- **For us:** a student talks through a normal week. Then three moments from it come back as tiles, and beside each one is the
  real CampusAI screen that helped with it: the club, the study hour, the job. The first half never names the app.
- The tile has to be the same shot, uncut. A new shot proves nothing.
- Do not copy: "comment 2027" for a link, or a person made with AI presented as a student.
