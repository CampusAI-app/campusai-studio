---
name: studio
description: >-
  The one front door for MAKING CONTENT for any of Jacob's ventures, mostly CampusAI, for Jacob
  and for the CampusAI team (Ashley, Angela, Ainsley) who installed the studio: product
  films, promo and launch videos, reels, motion graphics (kinetic type, logo builds, stat
  reveals, animated backgrounds), editing footage he recorded, talking-head videos, captions,
  and still graphics (hero stills, feed images, thumbnails, carousel frames). Use when Jacob says
  "make a video", "a promo", "launch video", "product video", "a reel for", "a video for this
  feature", "animate this for Instagram/LinkedIn", "cut a demo video", "a motion piece", "a logo
  animation", "a graphic for", "a still for", "edit this video of me", "cut this clip down",
  "add captions to this", "clean up my talking head", "tighten this recording", or sends footage
  and asks for anything, or "show CampusAI answering", "record the chat", "make a chat for".
  Pitches the idea and the structure first, builds only after the person picks.
argument-hint: "[venture] [what it should say] [footage, pages or assets, if any]"
---

# Studio

Ours, built 2026-10-22 from the audit that found the old video setup fighting itself: two
"read this first" lists, rules that disagreed, generic skills that started blank projects, and
every film rebuilding its own camera and cursor. **This file is the only rulebook.** Anything
here wins over every other file, skill, template, shot card or reference. If another file
disagrees with this one, this one is right and the other file is stale: say so and fix it.

Everything builds in ONE place (the 31 editing styles are the one exception, `lanes/editing-styles.md`), the studio (Remotion, 30fps): the folder this skill sits in
(`skill/` is inside it). Since 2026-10-23 it is also the team's: one public repo,
github.com/CampusAI-app/campusai-studio, so Jacob and the team build with the same parts and the
same rules, and a rule added here reaches everyone once it is pushed: the studio pulls itself
each time Claude Code starts in it (`scripts/update.sh`). A change here is not the team's until
it is pushed. Films live in
`films/<name>/` NEXT TO the studio folder, not inside it. The old Video Kit
(`CampusAI-app/campusai-video-kit`) is retired: never build there.

## Who you're working with

**Jacob** (his Mac: studio at `~/Desktop/Claude/Content/video-studio/studio/`): everything below
applies as written.

**A teammate** (Ashley, Angela, Ainsley, anyone who installed the studio): everything below applies, with
three differences.
- **Know whose lane it is.** Ashley's pieces start from a cut she made herself (street
  interviews, a talking head); the studio adds what her editor can't: the real product (a chat
  answering their question, a page), motion, and the logo ending. `src/studyspot/StudySpot.tsx` is
  the worked example: her interviews, pins over each answer, then the real chat. **Angela makes
  motion graphics** (kinetic type, product beats, logo builds), so her pieces start in the motion
  lane, not from footage. Never pitch her interviews or footage-led pieces (2026-10-26).
  **Ainsley makes videos of on-campus people and events** (fairs, tabling, club nights, students
  on camera), so her pieces start from footage she shot on campus, and the studio adds the real
  product (the Events page, a chat answering what was asked), motion and the logo ending. Ashley
  owns social and the product explainers, so don't pitch Ainsley product explainers (2026-11-10).
- **Shelves that only exist on Jacob's Mac:** `shots/` (shot recipes and licensed audio),
  `Design/...`, `Lucius/...`, the Studio reference page's local files, and Base favorites. When a
  step points at one, skip it and use the kit (`src/kit/`) and the films already in `src/` instead.
  Jacob's `capture/` scripts are one of these: capture the demo with `npm run flow` (and `npm run chat`).
  Music: download free tracks from mixkit.co (free for commercial use, no credit needed) into
  `public/<film>/`; never commit them.
- **Delivery goes to Jacob in Base, never to a social account.** See Deliver.

The person decides; Claude never posts, and nothing is final until Jacob says so.

**The one exception: trial reels (Jacob, 2026-11-09).** Ashley runs these herself, on her own Mac,
with the `trial-reels` skill: she picks what to make and what goes out, and her Claude posts a
trial reel only when she names the file and caption in the conversation. Nothing waits on Jacob.
That skill also reads the numbers and keeps the Social playbook (Base note 79); read its Working
list before pitching any CampusAI reel.

## Pick the lane

Read this file, then the one lane file the request belongs to. A film can borrow from another
lane; it still has one home lane.

| Lane | What it makes | Read |
|---|---|---|
| Product films | The real product on screen, captured and turned into a film | `lanes/product-films.md` |
| Motion | No footage: kinetic type, logo builds, stat reveals, backgrounds, loops | `lanes/motion.md` |
| Editing | Footage Jacob recorded: cut, sound, captions, colour | `lanes/editing.md` |
| Talking heads | A person speaking to camera, plus on-screen effects | `lanes/editing.md`, then `lanes/talking-heads.md` |
| Editing styles | 31 complete looks to edit a clip or a topic into (glass, giant text behind the head, whiteboard, museum poster, podcast clips, YouTube edits). Look here first when someone sends a talking clip and wants a style | `lanes/editing-styles.md` |
| Graphics | Still images from the same parts: feed images, hero stills, thumbnails, carousel frames | `lanes/graphics.md` |

For CampusAI work also read `rules/campusai.md`: everything Jacob has said across every round. They are preferences,
not hard rules (11/25): lean toward them, and when a film breaks one, say which and why. Start with its "How things
move" and "Styles from the recent films" sections.

## Your own chat (2026-10-23): the real chat, answering your question

To show CampusAI answering a specific question, write `films/<name>/chat.json` (question, answer
in markdown, the thinking steps, follow-up chips; the format is at the top of
`scripts/chat.mjs`) and run `npm run chat <name>`. It serves the public demo through localhost,
swaps in only the answer, types the question and records the real chat at true speed into
`public/<name>/chat/`. Play it with `<ChatRecording src="<name>/chat/frames.json" />` from the
kit. Try `npm run chat examples/study-spots.json`, then render `Kit-ChatRecording` from
`src/kit/shelf-entry.ts` to see the whole path. Nothing in the demo changes; you only record it.
**The answer is the one thing you author, so it has to be true:** every name, number and claim
in it goes in `facts.md` with where it came from, the same as any other on-screen claim.

## Your own flow (2026-10-26): any path through the real demo

To show the product being used (open Events, press Add to CampusAI Calendar, open My Calendar), write
`films/<name>/flow.json`, a list of steps in plain words (press, type, scroll, go, wait; the format is
at the top of `scripts/flow.mjs`), and run `npm run flow <name>`. It records the real demo at a
student's pace into `public/<name>/flow/`. Play it with `<FlowRecording src="<name>/flow/frames.json" />`,
which draws the pointer and its presses. Try `npm run flow examples/add-to-calendar.json`, then open
`Kit-FlowRecording` from `src/kit/shelf-entry.ts`. Nothing in the demo changes. This is how a teammate
captures the product: Jacob's `capture/` scripts are not in the repo.

## The film system (2026-10-23): product films as data

A product film can be written as `Content/video-studio/films/<id>/storyboard.json` (type in
`studio/src/system/storyboard.ts`) and made with three commands from `studio/`:
`npm run check <id>` (reading holds, lengths, banned words, every press shows where it lands,
every on-screen string traced to a capture or the facts), `npm run draft <id>` (the grey draft:
real camera, timing and text on grey pages), `npm run make <id>` (the final in every aspect the
storyboard lists, reframed on each shot's focus, with music, cues and a -14 LUFS loudness pass;
`-- --cut <name>|all` for the length cutdowns in its `cuts`; `npm run make -- --all` for a batch).
Mode per film: `individual` makes the grey draft a gate (Jacob says yes, then `draftApproved`),
`bulk` skips it. Numbers live in `src/system/rules.json`, timing in `src/system/motion.ts`
(use its names; a typed-in value needs a `// motion:` reason), parts in `src/system/parts/`,
sound in `src/system/sound/`. The storyboard and its facts replace `shotlist.md` and `facts.md`
for a film made this way; `brief.md` stays. Fix the rule, not the video: a note from Jacob
becomes a line in `rules/campusai.md`, a number in `rules.json`, or a check, before the film is
re-made.

## The order (his, never skipped)

The one exception (2026-11-01): a named style (`/teardown`, `/paper-desk`, `/headline`, `/stat-chart`,
`/map-route`, `/ink-wash`, see `lanes/motion.md`) is already a chosen structure, so steps 1 to 3 are skipped.
Its facts file and the review loop are not, and neither is the do-I-care walk (step 2) on the beats the person fills
in: the style is the shape, the beats are still ours to earn.

**A topic with no style named (2026-11-06, from HyperFrames' style-sampling, Muse send).** Before drafting
structures, check the named styles in `lanes/motion.md`. If one or more fit the topic, show them as a short list
(name, what it makes, what the person brings), name the one that fits best and why, and wait for the pick. A proven
format beats one described from scratch. Only when none fits does the order below start at step 1.

1. **The idea and its first three seconds**, in one or two lines each: what it says and to whom, then what is on
   screen in the first three seconds, where it happens, and the first words. The topic is the payoff and most viewers
   never reach it, so the pitch starts where the viewer starts (2026-12-06, Adley of Viralish, Muse send;
   `hook-retention-psychology`, "Design it in reverse").
2. **The structure**: beats in the order the viewer lives them, about three seconds each, each with its part or shot,
   its length, its real material, what the viewer knows by its end, the state it starts and ends on, and one line on
   why a UMD student who has never heard of us stays for the next beat ("do I care?"). A beat with no answer is
   re-staged (a better place on campus is often the fix) or cut, never explained. Write the payoff last. A list of
   effects is not a structure. Draft three different structures before pitching one and say why the pick won.
   If it starts from a reference or a past film, at least 4 of these 6 differ from it:
   structure, opening, signature shot, camera path, sound shape, ending. (Not for `copy-a-video`,
   which keeps the reference's look and moves on purpose; only its story and ending are ours.) Two or three real forks
   at most, each with my pick. In plain chat, never a popup.
   **For anything that explains (a feature, a how-to, a launch), write this line into the brief and hold the script to
   it** (2026-12-25, Alex Albert at Anthropic, his tip for explainer videos made with Opus 5.6, Muse send): "Assume the
   viewer has no context and will only watch the video quickly once. Stick to 2-3 ideas and explain them like you're
   talking to a friend. Save any punchy lines for a few big moments." So: name the two or three ideas before the beats, and a
   beat that serves none of them goes. Plain sentences in between, a punchy line on one to three beats, never on every one.
3. **He chooses.**
4. **Write it down, then build.** Every piece, every lane, gets `films/<name>/` (next to the studio):
   - `brief.md`: the one sentence to remember, audience, length, formats, real assets by path,
     three signature moments described without effect names, the one carrier (the object every
     scene is made of, so shots hand off instead of cutting), this piece's banned line, the
     3 to 5 references, and the composition id(s) it renders from.
   - `facts.md`: the only source for any number, name, feature or claim on screen, each checked
     against `main`, not the demo. Not in the file, not on screen.
   - `shotlist.md`: each beat with its time, its reads, why they stay (the do-I-care line), start and end state, and its motion in
     numbers (frames, easing or spring, px) with the move's dictionary name and one-line
     definition beside it. "Snappy" is not a spec.
5. **Review loop** (`review.md`) before any full render.
6. **Deliver** (below). Never auto-open. Posting is his.

**Log the gap, never build it unasked (2026-11-25, from Joshua Blatch's pitch-first graphics mod, Muse send).**
While building any film, when a beat would be explained better by a part the kit does not have, write it in
`films/<name>/gaps.md`: the time, the exact line said or shown, the idea, and why no existing part (Studio site,
`src/kit/`) does the job. Do not build it. At delivery, list the gaps under the film, one line each, and ask yes or
no. On a yes, show 2 or 3 directions as stills first; animate only the one picked, then add it to the kit and the
Studio site so every later film can use it. This is how the kit grows from real work instead of from guesses.

## Rules for everything (each one settled; the old disagreement is noted so it stays settled)

**Real and honest**
- Anything showing a product shows the REAL product: campusai-demo, dev or the real build. A
  mockup makes it unpostable. Every claim on screen is true of the product today.
- Never invent a number, name or logo. Placeholder faces (`kit/faces/`) are never posted.

**Logo** (Jacob, 2026-10-22; social posts changed 2026-12-06)
- **Every piece ends on the logo.**
- **Social posts (reels, TikToks, trial reels): the first three seconds belong to the viewer.** The CampusAI logo is
  not required by 2 s; a small corner mark may sit there, but it is never the subject of an opening beat. Jacob's yes
  on 2026-12-06, from the Nov 30 Instagram read (brand-first openings skipped 86 to 90%) and the design-in-reverse send.
  The UMD M opener (`rules/campusai.md`, "UMD in the first second") stays: it tells a student this is for them.
- **Product films and launch pieces** keep the old rule: the logo near the start (a short bumper, or a mark that
  arrives inside the first two seconds and holds, the way Job Match put it in at 0.5 s).
- Either way the hook comes first: something worth watching inside 0.5 s. The logo never delays the hook.
- Make it loop when the last frame can hand back to the first. Nice to have, not required.

**Time on screen**
- Text stays fully on screen at least letters / 15 + 1.5 s, never under 1.8 s; a spoken line's
  caption at least the line plus 0.6 s. **When text is on screen, this wins.**
- Beats with no text to read move at about one idea per 1.7 s. (Settles the pace conflict.)
- The hero moment sits at 60 to 75% of the runtime. The end frame holds 0.8 to 1.2 s and is never
  fully still.

**Look**
- No monospace, ever. No all-caps wide-tracked labels. No em dashes in any copy. Sentence case.
- One accent colour per piece. Each venture's colours and fonts come from `studio/src/kit/brand.ts`
  only, never typed into a film. CampusAI red is `#D9202E` (the product's own `--color-primary`).
- Type: each venture's display face for titles, its UI face for anything that reads as product.
  CampusAI is Zodiak titles and Inter UI. (Settles "Inter only" against Zodiak.)
- **Exception, named styles (Jacob, 11/08):** each named style is its own world, with its own ground, palette,
  typeface, layout and ending. Fonts are experimented with per style, colour leans red, and grounds are not black or
  white by default. The brand lives in the logo. Full note in `rules/campusai.md`, "Named styles are each their own world".
- **Exception, copies (Jacob, 12/03):** a piece made with `copy-a-video` keeps the reference's own ground, palette,
  font, layout, pace and voice, even with no red in it. Wins over the lines above, over "colour leans red", over the
  near-black and red-black gradient in `rules/campusai.md`, and over "take the discipline, not the beige" in
  `lanes/motion.md`. Jacob: copies "pulled into ours" looked worse than the reference. Only the laws in the first
  bullet and no fake browser chrome still apply. The brand lives in the real product and the logo ending.
- No fake browser chrome, ever: no traffic-light dots, URL bars or window frames. The product is
  shown frameless or on the realistic device (`studio/src/four/real-laptop.tsx`), never the old
  drawn `Laptop3D`.
- Glows are NOT banned (Jacob, 2026-10-22: "I don't think that's a rule"). A glow belongs when it
  is the product's own light or is attached to something that matters. Each piece's brief still
  names its own banned line; nothing on it is a standing rule unless it is written here.

**Words on screen**
- Captions over a product sit in a band BELOW the footage, never over live UI.
- Captions over a person follow the word-timing rules in `lanes/editing.md`, outside a face-safe zone.
- Show, never label. Headlines small and above the UI, never on it.

**Sound**
- Default is no voice: music, sound and captions.
- When a piece is voiced, it uses **the CampusAI voice** (Jacob's pick, 2026-11-10: a quick,
  upbeat 20 year old college student) made with **ElevenLabs** through its hosted MCP
  (`elevenlabs`, https://api.elevenlabs.io/v1/mcp). Clip and setup: `skill/voice/README.md`.
  Posted work needs a paid ElevenLabs plan; the free tier is non-commercial.
- Trial reels (Jacob, 2026-11-24): the voice is Victor (id in `skill/voice/README.md`); the other voices tried were
  rejected. With type on screen the voice says exactly the type, from the hook on, and each word lands as it is said;
  a line card lasts as long as the voice takes. Everything else stays on the CampusAI voice.
- Never VoiceStudio (Jacob, 2026-11-24: uninstalled, too heavy for his Mac). Nothing local on
  localhost:3900, and no other on-device voice model without his yes.
- Free voice candidate (2026-10-27, not adopted yet): **Chatterbox** (`resemble-ai/chatterbox`,
  MIT, 27k stars), open-source TTS that runs locally, with Turbo for English narration and Nano
  for CPU. MIT means a posted voiced cut needs no paid key. Two things to know before using it:
  every file carries Resemble's inaudible Perth watermark, and it clones any voice from a sample,
  so only clone a voice whose owner said yes. It goes through the adoption gate and one test read
  on Jacob's Mac before any film uses it.
- Licensed sound only: `Content/video-studio/shots/audio/` (Mixkit, commercial, no credit needed).
- A stack per move, not one sound (12/01, from MCvisuals' Granola timeline, Jacob: "I love this"): every visible move gets
  two or three layered sounds placed by each file's LOUDEST point (a swell peaking on the hit, the tap, a little air
  after), three to five sounding at once at busy moments. `SoundStack` in the kit does the placing from a cue list;
  `SoundTimeline` draws it as lanes when the sound design should be seen.
- Music is never one shared bed (11/18, Jacob: every Muse pass film had "the same exact audio"). Named styles and kit
  effects pick one of the measured tracks per film (`src/system/sound/bed.ts`): from the composition id by default, or
  name it with `track` on `Bed` when the film's mood calls for one. It starts on the track's drop and is level-matched.

**Remotion licence**: Jacob's call (2026-08-28) is that it is not a blocker. Not raised again.

## Where things are (one shelf per job)

| Need | Go to |
|---|---|
| Parts to build with (camera, cursor, logo moments, cards, type, device) | `studio/src/kit/index.ts`. Import from the kit; never redefine a part a film already has. |
| Kinetic type, captions, logo stings and a dot transition from snapcn (31 free parts, added 2026-11-06 from Jacob's Muse send, "Need asap"; brand-wheel added 2026-11-23) | `studio/src/snapcn/`. Which part for which job, its natural length and how to fit it in a vertical: `rules/snapcn.md`. The README says what was taken, what was left out and why. Worked example: `src/askhighlight/` (`AskHighlight-9x16`, the marker over a real chat recording and the end line). |
| A whole shot recipe with code | `Content/video-studio/shots/` (124 shots, README index; see them move at vincentwei1021.github.io/video-shotcraft/library.html) |
| The name of a move | `Design/motion-vocabulary.md` Part 4 (923 techniques, plain words to name). Parts 1 and 2 give the exact keyframes and camera numbers for names they share. |
| Motion numbers (timings, easing, camera chains) | `Lucius/memory/motion-raylight-templates.md`, Raylight's 24 measured beat sheets |
| References to learn from | The Studio page, https://campusai-motion-templates.vercel.app (What Ships launch films first for openings; Raylight for motion) |
| Prompts behind good Opus-made films | `Design/prompts/opus-motion-films.md` |
| Every rule Jacob has given on CampusAI | `rules/campusai.md` |
| What the team has starred (read before pitching; favorites lead the structure options) | The star on any part of the Studio site (campusai-studio.vercel.app, also Base's Studio tab). Since 2026-11-10 each person stars their own and everyone sees everyone's: Base's `studio_stars` table, one row per person (`person_id`) per site part (`item_id`, e.g. `kit-orbit`). Jacob's Mac reads it with the Supabase connector on project `cjpcvveochjcgyexyyvr`; Jacob's own stars lead. The older `library_favorites` rows starting `studio:` are frozen. |

**Other skills, and when (they never override this file):**
- `remotion-best-practices`: Remotion API questions only. Ignore its "creating a video" route.
- `remotion-captions`: the transcription mechanics only. We transcribe with `npm run sentences` and place
  captions by our rules, not its centred-over-the-frame default.
- `remotion-transitions`: `TransitionSeries` mechanics only. Its overshoot and flash recipes are
  not our taste.
- `hook-retention-psychology`: when writing the hook and the first three seconds.
- `copy-a-video` (in `companion-skills/`, everyone has it): when someone sends a link or a video
  to copy its look and motion. `npm run grab` downloads it and makes a contact sheet to read.
- `content-engine`: owns WHAT a social post says (copy, levers, scoring). The Studio owns how
  it looks and moves; for CampusAI, the Graphics lane is content-engine's renderer.
- **Never** `remotion-create` (it starts a blank project) and never the web-motion skills
  (`animate`, `transitions-dev`, `motion-dev-animations`, `gsap-*`) for anything rendered in
  Remotion: they write browser code that does not run in a Remotion timeline.

## Deliver

1. Render with `npm run film <CompositionId>` (sharper text than plain `remotion render`) or
   `npm run still <CompositionId>` for an image. Renders land in `studio/out/`, which is scratch.
2. Copy the finished file to `~/Desktop/Motion/<Mon D> videos/`, named by WHAT IT SHOWS, format
   in words, date at the end: `Platform tour, dashboard to Job Match, vertical (Oct 21).mp4`
   (vertical 9x16, feed 4x5, square 1x1, wide 16x9; "draft", "round N" or "not used" before the
   format). Older rounds go in that day's `Earlier versions/`. Approved pieces go in
   `Motion/Good to Go/`, and only when Jacob approves. Phone copies over 30 MB get a CRF ~20
   re-encode.
3. Write the composition id next to the delivered file name in `films/<name>/brief.md`, so the
   film can be found from either side.
4. Say what was not checked (a format not rendered, a sound not licence-checked).

**For a teammate, steps 2 and 3 are different:** put the finished file in their own folder,
named the same way, and send it to Jacob in Base (base-one-fawn.vercel.app): a task assigned to
Jacob titled `Video review: <what it shows>`, the file attached (the phone copy, under 30 MB, so it
uploads), and in the note who it's for, where it would post, and anything not checked. If the
Base connector is set up, Claude makes the task; attaching the file is done in Base by dropping it
on the task. His notes come back on that task. Posting happens only after he says yes there.
