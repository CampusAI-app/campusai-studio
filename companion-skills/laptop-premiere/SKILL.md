---
name: laptop-premiere
description: Product film template from the CampusAI studio. Makes one phone shot of a real laptop in a purple LED room with our launch film playing full screen on the glass, a white caption box above it the whole time, and a short handheld settle at the start (the evy.io laptop reel). Use when someone types /laptop-premiere with a film, or asks for this look by name.
---

# /laptop-premiere

A template built from the evy.io laptop reel Jacob sent through Muse, with the look and the motion kept and the film on
the glass swapped for ours. Read the studio skill first (`skill/SKILL.md`, `rules/campusai.md` and
`lanes/product-films.md`, "Laptop premiere"); all of it applies. The look is the structure, so skip the idea and
structure pitch, but never the facts: every word and number on screen, the caption included, goes in
`films/<name>/facts.md` with its source, and if a source is missing, stop and ask.

1. Read the props at the top of `src/templates/LaptopPremiere.tsx`; every field is explained there.
2. Copy `src/templates/laptop-premiere.example.json` to `films/<name>/props.json` and change only the content: the film
   (a video or frames under `public/`, with `from` and `length` in seconds), the caption line, the opening on or off.
3. The film on the glass must be a real one of ours, made from real captures. Put it under `public/` (the paths in the
   props are under `public/`).
4. Render from `studio/`: `node ../films/laptop-premiere-proof/render.mjs out/<name>.mp4 Template-LaptopPremiere-9x16 ../films/<name>/props.json`
   (on a Mac whose `public/` is small: `npx remotion render src/templates/laptop-premiere-entry.tsx Template-LaptopPremiere-9x16 out/<name>.mp4 --props=../films/<name>/props.json --gl=angle --timeout=120000`).
5. Look at a contact sheet and frame 0 before handing it over, then run the review loop in `skill/review.md`.

Narration and music that are not on this computer are left out on their own, so a first render always works. A missing
film stops the render with a message saying where it should be.
