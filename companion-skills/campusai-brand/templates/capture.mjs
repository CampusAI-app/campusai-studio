// Clean pictures of the real CampusAI demo, for posts, slides and films. (Rebuilt 2026-12-29)
//
//   node capture.mjs <page> <out.png> [width] [height] [options]     saves a sharp picture
//   node capture.mjs --open [page] [--dark]                          opens a clean demo window to record yourself
//
//   --dark             dark mode (banners, decks, films). Light is the default, because posts are light
//   --full             the whole page, top to bottom
//   --press "words"    press the thing with these words on it first. Repeat it for more than one
//   --ask "question"   ask it in the chat (use the page /ai) and wait for the answer
//   --to "words"       scroll until these words are at the top
//
//   node capture.mjs "/career?view=jobs" job-match.png --press "Bank of America"
//
// "Clean" means what students don't have yet is out of the menu, and so are the Maryland M, the demo's own switch
// and the pop-ups. Nothing else is changed. Laptop only: a phone picture comes from our phone app, never this.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";

const DEMO = "https://campusai-demo.vercel.app";
// In the demo, not in the app students have (checked against the December 22 release). Keep demo.md the same.
const NOT_YET = [["/goals", "Goals"], ["/agents", "Agents"], ["/connect", "Connect"], ["/map", "Map"], ["/career?view=skills", "Skills"],
  ["/career?view=companies", "Company Tracker"], ["/career?view=resume", "Resume Review, in this new look,"], ["/", "The dashboard, in this new look,"]];
const HIDE = NOT_YET.slice(0, 6).map(([h]) => h);

const args = process.argv.slice(2), opts = { press: [] }, rest = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (["--dark", "--full", "--open"].includes(a)) opts[a.slice(2)] = true;
  else if (a === "--press") opts.press.push(args[++i]);
  else if (a === "--ask" || a === "--to") opts[a.slice(2)] = args[++i];
  else if (a.startsWith("--")) stop(`I don't know ${a}. The options are at the top of this file.`);
  else rest.push(a);
}
function stop(why) { console.error(why); process.exit(1); }
const [first, out, w = "1440", h = "900"] = opts.open ? [rest[0] ?? "/events", null] : rest;
if (!first || (!opts.open && !out)) stop('Usage: node capture.mjs <page> <out.png> [width] [height] [--dark] [--full] [--press "words"] [--ask "question"] [--to "words"]\n       node capture.mjs --open [page]');
if (Number(w) < 1000) stop("That's phone or tablet sized. Phone pictures come from our phone app, never the website made narrow. Ask Jacob for one.");
const page = first.startsWith("/") ? first : "/" + first;
const early = NOT_YET.find(([p]) => (p === "/" ? /^\/(\?|$)/.test(page) : page.startsWith(p)));
if (early) console.log(`HOLD THIS ONE: ${early[1]} isn't in the app students have yet. Don't post it until Jacob says it's live.`);

const { chromium } = await browserTool();
const b = await chromium.launch({ headless: !opts.open, channel: "chrome", args: opts.open ? ["--window-size=1440,1000"] : [] })
  .catch((e) => stop(/not found|install/i.test(e.message) ? "This needs Google Chrome. Get it at https://www.google.com/chrome, then run this again." : e.message.split("\n")[0]));
const ctx = await b.newContext(opts.open ? { viewport: null } : { viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: 2 });
await ctx.addInitScript(clean, { theme: opts.dark ? "dark" : "light", hide: HIDE });
const tab = await ctx.newPage();
await tab.goto(DEMO + page, { waitUntil: "load" });

if (opts.open) {
  console.log("The demo is open in its own window. Close that window when you're done.");
  await tab.waitForEvent("close", { timeout: 0 }).catch(() => {});
  await b.close().catch(() => {});
  process.exit(0);
}

await settle();
for (const words of opts.press) {
  const it = tab.getByText(words).filter({ visible: true }).first();
  if (!(await it.count())) await quit(`I can't see "${words}" on that page, so nothing was saved.`);
  await it.scrollIntoViewIfNeeded();
  const at = await it.boundingBox(); // pressed where it sits on screen, like a person would, since some cards cover their own words
  await tab.mouse.click(at.x + at.width / 2, at.y + at.height / 2); await settle();
}
if (opts.ask) {
  const box = tab.locator("main textarea, textarea").filter({ visible: true }).last();
  if (!(await box.count())) await quit("There's no chat box on that page. Use /ai.");
  await box.fill(opts.ask); await box.press("Enter"); await tab.waitForTimeout(4000); await settle(45);
}
if (opts.to) {
  const it = tab.getByText(opts.to).filter({ visible: true }).first();
  if (!(await it.count())) await quit(`I can't see "${opts.to}" on that page, so nothing was saved.`);
  await it.evaluate((e) => e.scrollIntoView({ block: "start" })); await settle();
}
await tab.mouse.move(0, 0);
const file = resolve(out); mkdirSync(dirname(file), { recursive: true });
await tab.screenshot({ path: file, fullPage: Boolean(opts.full) });
if (/sandy spring/i.test(await tab.evaluate(() => document.body.innerText))) console.log("LOOK FIRST: this page names Sandy Spring, which we never show. Pick another job, or scroll past it.");
await b.close();
console.log(`Saved ${file}`);

async function quit(why) { await b.close(); stop(why); }
/** Waits until the page stops changing, up to `max` seconds. */
async function settle(max = 12) {
  let last = "", same = 0;
  for (let i = 0; i < max * 2 && same < 4; i++) {
    await tab.waitForTimeout(500);
    const now = await tab.evaluate(() => document.body.innerText.length + ":" + document.body.scrollHeight);
    same = now === last ? same + 1 : 0; last = now;
  }
}
/** Runs inside the page. Hides, never redraws. */
function clean({ theme, hide }) {
  try { localStorage.setItem("campusai-theme", theme); } catch {}
  const off = (e) => e?.style.setProperty("display", "none", "important");
  const tidy = () => {
    for (const a of document.querySelectorAll("aside a[href], nav a[href]")) if (hide.includes(a.getAttribute("href"))) off(a);
    for (const m of document.querySelectorAll('aside img[src*="umd-m"], nav img[src*="umd-m"]')) { off(m); if (m.previousElementSibling?.matches("span[aria-hidden]")) off(m.previousElementSibling); }
    for (const x of document.querySelectorAll("button")) if (x.textContent.trim() === "Returning") off(x.parentElement);
    const clubs = document.querySelector('[role="dialog"][aria-label="Which clubs are you in?"]');
    if (clubs) [...clubs.querySelectorAll("button")].find((x) => /not in any yet/.test(x.textContent))?.click();
    off(document.querySelector('[role="status"][aria-label="Classes that need a meeting time"]'));
    for (const e of document.querySelectorAll("span")) if (!e.childElementCount && e.textContent.trim() === "Connect Google Calendar") off(e.closest("button")?.parentElement?.parentElement);
  };
  const start = () => { tidy(); new MutationObserver(tidy).observe(document.documentElement, { childList: true, subtree: true }); };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", start) : start();
}
/** The studio already has the browser tool. Anywhere else, it's put in one small folder the first time. */
async function browserTool() {
  try { return await import("playwright-core"); } catch {}
  const root = join(homedir(), ".campusai"), home = join(root, "demo-pictures"), get = () => createRequire(join(home, "x.js"))("playwright-core");
  if (!existsSync(home)) {
    console.log("First time only: getting the tool that opens Chrome, about a minute.");
    mkdirSync(root, { recursive: true });
    const tmp = mkdtempSync(join(root, "getting-")); // finished to the side, then moved, so two at once can't break each other
    try { execFileSync("npm", ["install", "--prefix", tmp, "--no-audit", "--no-fund", "--silent", "playwright-core@1"], { stdio: "inherit", shell: process.platform === "win32" }); }
    catch { rmSync(tmp, { recursive: true, force: true }); stop("I couldn't get the tool that opens Chrome. Check the internet and that Node is installed (node -v), then run this again."); }
    try { renameSync(tmp, home); } catch { rmSync(tmp, { recursive: true, force: true }); }
  }
  return get();
}
