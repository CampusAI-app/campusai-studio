---
name: copy-a-video
description: >-
  Copy the look and motion of any video into the CampusAI studio. Someone sends an Instagram or
  TikTok link, or a video file, and this takes its style, design and animations and makes a
  CampusAI piece in that look, saved so it can be used again. Use when someone sends a link or a
  video and says "make one like this", "copy this style", "steal this animation", "do this for
  us", "add this to the studio", or sends a reel with no other words.
---

# Copy a video

You send a video. Claude looks at it, says what it sees, and makes ours in that look. The studio
skill (`skill/SKILL.md`) still applies to everything made here.

## 1. Get it and look at it

Run in the studio folder:

```bash
npm run grab -- "<link or video file>" <short-name>
```

That downloads the video (it uses your logged-in Chrome if the post needs a login) and writes
`public/refs/<short-name>/sheet.png`: 12 frames spread across it. Read the sheet. If a move
happens between two frames and you can't tell how it moves, pull 4 to 6 frames close together
around that moment with the command it prints. Don't go frame by frame. If the download fails,
ask for the video saved or screen-recorded and run it with the file.

Before making anything new, check `src/copies/`: if this look was already copied, reuse it.

**Then check the shelf.** About 80 parts in `src/kit/effects/` were built from reels Jacob sent
to Muse, read frame by frame. The top of each file names the reel and what he loved about it.
Scan them with `head -4 src/kit/effects/*.tsx`. If a part already does the move in this video,
start from it instead of building it again. Where to look first, by what the video does:

- **How things move:** `MorphChain` (every element turns into the next, no cuts), `IslandMorph`
  (one pill that morphs), `OneTake` (one continuous camera move), `ConstantMotion` (always
  something moving to catch the eye), `Settle` (ultra-smooth dark UI motion), `TrackIn` (words
  that glide into place)
- **Backgrounds and settings:** `PastelLaunch` (its `PastelVoid` is the soft drifting pastel
  background), `FrostDepth` (frosted depth), `ScreenStage` (a film playing on a monitor in a real
  room), `DotGlobe`
- **Icons and words:** `InlineIcon` (an app icon dropping into a sentence), `LaunchType` (bold
  display type that builds), `KaraokeKeyword` and `PlacedCaptions` (captions)
- **Sound:** `SoundStack` (many small sounds placed on every move) and `src/system/sound/`

These parts default to our colours and fonts. In a copy, restyle them to the reference's look
(step 3); never let a part's defaults pull it back to ours.

## 2. Say what you see, in a few lines

- **The look:** the background, colours, type, texture, how full the frame is.
- **The motion:** how things come in, move and leave, the one signature move, the pace.
- **The shape:** the beats in order, roughly how long each one is.
- **The finish:** how much of the frame has real light, shade and texture, and how much of it never stops moving. Ask,
  "would this still work if every shot were a flat card?" If it wouldn't, flat cards are the wrong build, so plan the depth and
  light before the layout. This is the usual reason a copy looks blocky next to the original.
- **What code can't copy:** real people and footage (the person films that themselves) and
  realistic generated people (an AI video tool, not the studio). Say this plainly when the video
  depends on it.

Ask what they liked most if they didn't say, then go on with the studio skill's order: the idea
and structure first, build after they pick.

## 3. Make ours, in their look

**Keep their look. Don't turn it into ours.** The reason someone sends a video is that it looks
good the way it is, and the copies that came out worse were the ones pulled into our near-black,
red gradient and Zodiak. So a copy takes the reference's own:

- **ground, palette and texture**, even when there's no red in it at all
- **typeface**: the same font, or the closest free one (Google Fonts through `@remotion/google-fonts`)
- **layout, spacing and pace**
- **the way it says things**: how words land (how many at a time, size, case, where on screen),
  the tone (deadpan, hype, a question), how short the lines are. Our facts, in their voice.

CampusAI shows up through the real product (captures keep the product's own look) and the logo
ending, drawn in the copy's language on the copy's ground. Only Jacob's laws stay on top of their
look: no monospace (swap in the closest non-monospace font), no all-caps wide-tracked labels, no
em dashes, no fake browser chrome.

The story, facts and ending are ours, built by the studio's rules (the real product only from
captures, every fact sourced). Never reuse their clips, music, voice, characters, faces or logos:
rebuild the look in our own code.

Build it in its own folder, `src/copies/<short-name>/`, with its own Remotion entry file (like
`src/templates/laptop-night-entry.tsx`) and the content as props in an `example.json`, so the
same look can take new content later. Never edit shared files (`Root.tsx`, `src/styles/`,
`src/kit/`) for a copy: a changed shared file stops the studio updating on this computer.

Add `src/copies/<short-name>/README.md` with a few lines: the look (ground, palette, font, voice),
the reference link, and the render command. That is what makes it reusable: next time, "the
<short-name> look" means read that file and swap the content.

## 4. Variations, and anything else

After the first render, offer variations once. Each one changes one thing so they're easy to
compare: the palette, the pace, the hook, the structure, the font, or the same look on a
different topic. Make 2 or 3, render them, and put them side by side (a contact sheet of each)
so the person can pick. Because the content lives in props, a variation is usually a new props
file, not new code.

Anything else they ask for is fine too: a shorter or longer cut, feed or wide, a still from it,
a different topic in the same look, mixing two copied looks, or pushing it further from the
reference. It's their piece. The only things that don't bend are the ones in step 3.

## 5. Hand it over

Render, review, and deliver the way the studio skill says (for a teammate, a Base task to Jacob
with the file attached). Put the reference link in the task note too, so Jacob can add the look to
everyone's studio.
