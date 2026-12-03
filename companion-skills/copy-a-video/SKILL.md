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

## 2. Say what you see, in a few lines

- **The look:** the background, colours, type, texture, how full the frame is.
- **The motion:** how things come in, move and leave, the one signature move, the pace.
- **The shape:** the beats in order, roughly how long each one is.
- **What code can't copy:** real people and footage (the person films that themselves) and
  realistic generated people (an AI video tool, not the studio). Say this plainly when the video
  depends on it.

Ask what they liked most if they didn't say, then go on with the studio skill's order: the idea
and structure first, build after they pick.

## 3. Make ours

We copy the look and the moves. The story, words, facts and ending are ours, built by the
studio's rules (the real product only from captures, every fact sourced, the logo ending). Never
reuse their clips, music, voice, characters, faces or logos: rebuild the look in our own code.

Build it in its own folder, `src/copies/<short-name>/`, with its own Remotion entry file (like
`src/templates/laptop-night-entry.tsx`) and the content as props in an `example.json`, so the
same look can take new content later. Never edit shared files (`Root.tsx`, `src/styles/`,
`src/kit/`) for a copy: a changed shared file stops the studio updating on this computer.

Add `src/copies/<short-name>/README.md` with three lines: what the look is, the reference link,
and the render command. That is what makes it reusable: next time, "the <short-name> look" means
read that file and swap the content.

## 4. Hand it over

Render, review, and deliver the way the studio skill says (for a teammate, a Base task to Jacob
with the file attached). Put the reference link in the task note too, so Jacob can add the look to
everyone's studio.
