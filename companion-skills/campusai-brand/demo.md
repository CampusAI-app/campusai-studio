# Getting content from the demo

Pictures and recordings of the real product, for posts, flyers, slides and videos. The demo is public and needs no sign-in:
**https://campusai-demo.vercel.app**. Maya Chen is a made-up student, and nothing you press there changes anything.

## What you can post today

Students have an older version than the demo shows, so only some of it can be posted. Last checked against the app
students have: **December 29, 2026** (the December 22 release).

| Feature | Page | What to show |
|---|---|---|
| Chat | `/ai` | Ask it a real question and show the answer. The best one to start with |
| Job Match | `/career?view=jobs` | One job open, with why it fits |
| Clubs | `/organizations` | "Clubs for you" across the top |
| Events | `/events` | "This week's best for you" |
| Calendar | `/calendar` | The whole week, with classes and events together |
| Degree planner | `/academics/planner` | How far along Maya is, and what's left |

**Not yet, students don't have these:** Goals, Agents, Connect, Skills, Map and Company Tracker. The dashboard and Resume Review are
live, but the demo shows a newer look than students see, so hold those too.

**Small parts that are also too new.** They can sit in the picture, but don't write a post about them: "Compare skills" and
"Make this a goal" on a job, and the "Let CampusAI" row on the calendar.

Not sure? Ask Jacob before you make the post, not after.

## A picture

Run the tool that comes with this skill, `templates/capture.mjs`. It opens the demo out of sight and saves a sharp picture with the menu cleaned up:
what students don't have is gone, and so are the Maryland M and the pop-ups.

```bash
node templates/capture.mjs /ai chat.png --ask "What should I focus on this week for recruiting?"
node templates/capture.mjs "/career?view=jobs" job-match.png --press "Bank of America"
node templates/capture.mjs /events events.png
```

- **Light mode for posts.** Add `--dark` for banners, decks and films.
- `--press "words"` presses something first, `--to "words"` scrolls to it, `--full` takes the whole page.
- It needs Google Chrome and Node. The first time, it takes about a minute to set itself up.
- **If it says HOLD THIS ONE or LOOK FIRST, stop and tell the person.** Then open the picture and look at it yourself.

**By hand:** open the demo in Chrome about as wide as a laptop, pick light or dark with the button next to Maya's name, then press
Cmd+Shift+4 (Mac) or Win+Shift+S (Windows). Leave out the menu on the left, because it names things students don't have.

## A screen recording

1. Run `node templates/capture.mjs --open /events`. The demo opens in its own window, already cleaned up.
2. Do the whole thing once without recording, so you know where to press.
3. Record. **Mac:** Cmd+Shift+5, then Record Selected Portion, and draw around the page only. **Windows:** Snipping Tool, then the camera.
4. Go slower than feels normal, and stop for a second after each press.
5. Close the window when you're done.

One thing per recording, 5 to 15 seconds. For a finished film with moves, sound and words on it, use the video studio.

## Always

- **The real screen, whole.** Never redrawn, never an AI picture of it, never a drawn browser or phone around it.
- **A phone picture only comes from our phone app.** Never the website made narrow. Ask Jacob for one.
- **Take a fresh one each time.** The demo changes most weeks.
- **Never a real student's screen,** even your own. That's what Maya is for.
- **Never show the Sandy Spring internship** if it turns up on her resume or in a job.
- **Say only what's on the screen.** The numbers are Maya's, so "61 of 120 credits" is fine in the picture and not a claim about students.
