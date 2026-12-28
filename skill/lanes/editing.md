# Lane: editing

Footage Jacob (or anyone) recorded: cut it, caption it, sound it, colour it. Talking heads start
here and add `talking-heads.md`.

## Cutting
- **Cut on what is said, not on a frame number.** Transcribe first, then anchor scenes, zooms
  and callouts to transcript phrases, so a re-recorded take or a trimmed pause re-times the edit.
- **Someone talking for more than about 20 seconds: pick sentences first (2026-12-28, from a skill Jacob sent in Muse).**
  `npm run sentences -- <video>` lists what was said as numbered sentences with their lengths. Show the person the list with
  your picks and why, let them change it, then `--keep 6,7,9-12` makes the video in that order. Read the picks out loud as one
  piece before you offer them: the first one has to make sense with nothing before it, and a cut must never change what the
  person meant. It never touches the original. Each join can carry a faint tick, so put room tone or music under it.
- Exact durations and frames for any clip: `npm run probe -- <file>`.
- Cut dead air and false starts freely; never cut inside a word.
- Footage goes in `studio/public/<film>/`, the brief names each file by path.
- **Motion, pacing, sound: one triangle (2026-11-25, John Bucog's "Triangle of Editing", Muse send).** Movement
  inside the frame is what makes pacing possible. Pacing is contrast: mix 0.2 to 0.5 s cuts with 1.5 to 2.5 s holds,
  because an even cut length reads flat. Sound lands on the moments the contrast makes, a hit on every fast cut and
  weight on the slow turn. Write the rhythm first (for example "s f f f f f f s s"), then fill it. Parts that do this
  with type: `src/muse1125/triangle/parts.tsx`.
- **When a cut feels off, fix the feeling, not the match (2026-12-03, Walter Murch's Rule of Six, Muse send).** Ask in
  order: does it make the viewer feel the right thing, does it move the story, does it land on the beat. Eye-trace,
  screen direction and matching the space come last, even though they are what most editors check first. The critic
  uses the same order (`review.md`, step 3).

## Captions (word level)
**The words and their times work now (2026-12-28).** `npm run sentences -- <video>` saves every word to
`out/sentences/<video>.json`. It uses Apple's own speech model on a Mac with macOS 26 or newer, with nothing to install, and
Whisper anywhere else (it installs itself once). There is still no command that draws captions on a video: build them in the
film from that file, or have them burned in by the person's own editor (CapCut) and keep clear of them.

- One timing shape: lines, each with words `{ w, start, end }` in seconds, saved to
  `films/<name>/captions.json`; convert to frames only at the last step. A timestamp on every word is most of what
  separates produced captions from automatic ones.
- **Read every line against the video before it is burned in.** The model gets names wrong ("missile business" was the Smith
  School of Business). Add what it hears to `scripts/names.txt` once and it is fixed for everyone.
- **Never highlight ahead of the voice.** Show the line dim up to 0.3 to 0.4 s before its first
  word, light each word from its exact start, return finished words to normal ink. A word held
  longer than 0.6 s lights over its first 0.4 s, so pauses never crawl. The wipe is the word drawn
  twice, the bright copy clipped to `inset(0 X% 0 0)`.
- **Fix the aligner where it is late:** pull starts back on s, sh, f and th; keep a per-film table
  of manual fixes with a reason each. Separate the voice from music first only when music sits under the speaker.
- An MP3 carries about 23 ms of encoder delay, visible on a word wipe: analyse WAV.
- Caption placement: below the footage over a product; outside the face-safe zone over a person.
  Over a person, `PlacedCaptions` places each line clear of every face and the platform's buttons (talking-heads lane).
  Chunked lines that slam in two or three at a time are a style choice for a piece, not the system.
- Caption reading time follows the Studio rule: at least the line plus 0.6 s.

## Sound and colour
- Music and effects only from `shots/audio/`. Duck music under speech; let silence land.
- Colour: match every clip to one look before anything else; never grade the product's own UI.

## Tools
- `npm run sentences` for words and times (the `remotion-captions` skill's whisper.cpp route is not ours).
- `video-use` (browser-use, MIT) is the candidate for automated talking-head cutting; NOT adopted.
  It needs the adoption gate (read in place, sandbox, security pass) and calls paid ElevenLabs
  Scribe, so ask Jacob before using it. `npm run sentences` now does the main job for free.
