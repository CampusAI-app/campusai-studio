# Lane: graphics

Still images built from the same parts as the films: feed images, hero stills, thumbnails,
carousel frames, posters for a film. Not the writing of a social post: `content-engine` owns what
a post says; this lane owns how its images look, and is CampusAI's renderer for content-engine.

## Start from a starter (2026-10-23)
Four starters live in `studio/src/graphics/Starters.tsx`, rendered with
`npx remotion still src/graphics/entry.ts <Id> out/graphics/<name>.png`, all 4:5 on real captures:
- `Graphic-Feed` (Graphic 1): a real screen with one line above it.
- `Graphic-Stat` (Graphic 2): one true number, what it means, and the real page section it comes from.
- `Graphic-Slide` (Graphic 3): one carousel slide; props `n`, `of`, `step`. Change the crop per slide.
- `Graphic-Poster` (Graphic 4): a film's strongest frame with its title and the logo.
Copy the one you need into the piece's own folder and change the words, the crop and the source
frame there. The example words are true of the demo today; a posted graphic's words come from its
own `facts.md`. Crop a page with the kit camera (`cam` = centre and visible width in page px) and
the capture's `.json` layer boxes. Tall captures only paint a panel's first screen: for a section
lower on a page, use a run frame scrolled to it (as the stat card does).

## How a still is made
- A still is a Remotion composition rendered to one PNG with `npm run still <CompositionId>`
  (or `node scripts/still.mjs <Id> <out.png> --frame N`). One frame, no render.
- `studio/src/HeroStill.tsx` is the worked example (`HeroStill-4x5`, `-9x16`, `-16x9`): a real
  capture on a tilted device, one light source, the featured row lifted off the screen. Read its
  header before building a device still: real perspective, not a skew, and lift by scale plus
  shadow, never `translateZ` inside a clipped screen.
- A film's poster is its strongest frame, taken with `--frame N` from the film's own composition.
  Never a separately designed screen.
- A carousel is several compositions (or one with a `slide` prop) sharing one set of parts, so
  every slide carries the same type, colour and margins.

## Sizes
Feed 4:5 (1080x1350), square 1:1 (1080x1080), story 9:16 (1080x1920), wide 16:9 (1920x1080).
One set of parts and a small layout value per size, the same way films make formats.

## Rules
For any CampusAI still, read the `campusai-brand` skill first (`companion-skills/campusai-brand/`):
its reference library, the AI tells table and the pass before sending (2026-10-28).
Everything in the Studio rules applies: real product only, colours and fonts from
`kit/brand.ts`, no monospace, no em dashes, the logo on every image, nothing invented. Text on a
still still has to read at phone size: check the PNG at 375 px wide before sending.

## Deliver
PNG to `~/Desktop/Motion/<Mon D> videos/` named by what it shows, format in words, date at the
end, the same as films.

## Cover formats for CampusAI carousels (2026-12-20, Muse send, Logan Forsyth "20 viral carousel formats", TikTok)
Jacob: "start looking into this for CampusAI posts". Watched all 18.8 s: a new example cover every 0.9 s, hard cuts,
a numbered list filling in on screen as he names each. The cover is where a format lives; the slides behind it stay
our 8-block carousel (`Carousels24.tsx`) and its one set of parts. Where each of his 20 lands for us, best first:
- **Use first.** These carry the tension inside the cover, which our covers lack today.
  - *Tier list* (S to D rows, red to green): campus things students argue about (study spots, dining halls, gen eds).
    Opinion in a student's voice, so no facts.md number needed, but a CampusAI row only for something the product does.
  - *Myth vs fact*: registration, internships, advising. Every "fact" is in the piece's facts.md.
  - *Do vs don't*: one red X half, one green check half. Do's that the product actually does get a real screen.
  - *Problem solution*: one highlighted problem line, the real screen that solves it, a small ">>>" swipe cue.
- **Use with a rule.**
  - *Old vs new* and *split screen*: only a student's own week before and after, never us against another app (we lead
    with what it does, never by contrast).
  - *Notes app*, *tweet*, *sticky note*, *book page* (one yellow-highlighted first line): borrowed UI that reads native.
    Real words only: a real student's line with their yes, or our own words marked as ours. Never a fake tweet.
  - *Storytelling* (big numerals around a photo) and *diagram* (how the agents connect): real numbers and the real
    product only.
  - *Minimal* (one small line on near-black) fits our dark ground as is. *Photo dump*, *maxxing* flat-lay, *4 square*
    and *podcast clip* need real campus footage (`Content/campusai/footage/`), never stock.
- **Not ours.** *Breaking news* (bait: an all-caps claim card) and *hype vs value* (two bars with no number behind them).
- **The reel itself is a format too:** a numbered list that fills in on screen in time with the voice, one held-up
  example per item, about 0.9 s each, no intro, no outro. It suits a talking head ("12 things CampusAI does before
  registration") and goes to the talking-heads lane when the post run picks it.

## Single images for a launch: flyers, stories, emails, ads (2026-12-28, Muse send, Jake Castillo's 15 static ad formats)
Every slide opened. He counted ads that are running, not ads that worked, so treat it as a list of shapes, not proof. These
support a launch week; a day's main post is still a feature or a person's face. Best first:
- **Buttons that really work.** One question, four answers, each a real link: "What do you want sorted first? An internship / My
  classes / A club / My resume". An email can do this, and so can a story with link or poll stickers. Never draw a button, a poll or
  a "tap to accept" that does nothing: Instagram's spam rule bans it.
- **Name the exact person.** "Smith juniors with no summer plan yet: start here." The narrower it is, the more it reads as meant for you.
- **One real screen, one line.** The full phone in light mode and a line a student would say: "Know what's due before the group chat does."
- **Words on a real object, photographed.** A classroom whiteboard, a coffee sleeve: "POV: you heard about the career fair before it
  was over." Written by hand and shot on a phone, never edited in.
- **A handwritten note.** A real student's own words in their own writing, with their yes.
- **Not ours:** made-up tweets, texts, testimonials and payment alerts, magazine covers, and any big result we can't show. The FTC can
  fine invented testimonials, and a quote from someone on the team has to say they are on the team.
