// Cut a talking video by picking sentences. Nothing is uploaded and the original is never changed.
//   npm run sentences -- <video>                      lists every sentence, numbered
//   npm run sentences -- <video> --keep 6,7,9-12      makes a video of only those, in that order
//   npm run sentences -- <video> --keep 9-12 --name "Dean on engagement"
// Words and times are saved to out/sentences/<video>.json as { w, start, end }, the shape captions use.
// It listens with Apple's own model (macOS 26 or newer, nothing to install), and falls back to
// effects/scripts/words.py on an older Mac or Windows. Wrong names get fixed in scripts/names.txt.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { REMOTION } from "./remotion-cli.mjs";

const studio = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const take = (flag) => {
  const i = args.indexOf(flag);
  return i < 0 ? "" : (args.splice(i, 2)[1] ?? "");
};
const keep = take("--keep");
const name = take("--name");
const again = args.includes("--again");
const source = args.find((a) => !a.startsWith("--"));
class Stop extends Error {}
process.on("uncaughtException", (e) => {
  console.error(e instanceof Stop ? e.message : e);
  process.exit(1);
});
const stop = (why) => {
  throw new Stop(why);
};
if (!source) stop("Usage: npm run sentences -- <video> [--keep 6,7,9-12] [--name \"what to call it\"]");
const video = path.resolve(source);
if (!existsSync(video)) stop(`No file at ${video}`);

const dir = path.join(studio, "out", "sentences");
mkdirSync(dir, { recursive: true });
// The folder is in the name too: phones reuse IMG_1234 across trips.
const base = `${path.basename(path.dirname(video))} ${path.parse(video).name}`.replace(/[^\w .,'-]+/g, "").trim();
const saved = path.join(dir, `${base}.json`);
const ffmpeg = (list) => spawnSync(process.execPath, [REMOTION, "ffmpeg", "-v", "error", "-y", ...list], { cwd: studio, encoding: "utf8" });

function listen() {
  const wav = path.join(dir, `${base}.wav`);
  const got = ffmpeg(["-i", video, "-vn", "-ac", "1", "-ar", "16000", wav]);
  if (got.status !== 0) stop(`Could not read the sound in that video.\n${got.stderr}`);
  try {
    if (process.platform === "darwin") {
      const tool = path.join(studio, "node_modules", ".cache", "hear", "hear");
      const code = path.join(studio, "scripts", "hear.swift");
      if (!existsSync(tool) || statSync(tool).mtimeMs < statSync(code).mtimeMs) {
        mkdirSync(path.dirname(tool), { recursive: true });
        spawnSync("swiftc", ["-parse-as-library", "-O", code, "-o", tool], { encoding: "utf8" });
      }
      if (existsSync(tool)) {
        let r = spawnSync(tool, [wav], { encoding: "utf8", maxBuffer: 1 << 28 });
        if (r.status === 3) {
          console.log("Getting Apple's English speech model (once)...");
          r = spawnSync(tool, [wav, "--get"], { encoding: "utf8", maxBuffer: 1 << 28 });
        }
        if (r.status === 0) return JSON.parse(r.stdout);
      }
      console.log("Apple's speech model isn't available here, using Whisper instead.");
    }
    const py = process.platform === "win32" ? "python" : "python3";
    const w = spawnSync(py, [path.join(studio, "effects", "scripts", "words.py"), wav], { encoding: "utf8", stdio: ["ignore", "ignore", "inherit"] });
    const file = wav.replace(/\.wav$/, ".words.json");
    if (w.status !== 0 || !existsSync(file)) stop("Could not turn the speech into words on this computer.");
    const words = JSON.parse(readFileSync(file, "utf8")).map((x) => ({ w: x.w, start: x.s, end: x.e }));
    rmSync(file);
    return words;
  } finally {
    rmSync(wav, { force: true });
  }
}

const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
function fixNames(words) {
  const rules = readFileSync(path.join(studio, "scripts", "names.txt"), "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => l.split("=").map((s) => s.trim()))
    .map(([heard, meant]) => ({ heard: heard.split(/\s+/).map(plain), meant: meant.split(/\s+/) }));
  const out = [];
  for (let i = 0; i < words.length; ) {
    const rule = rules.find((r) => r.heard.every((h, k) => words[i + k] && plain(words[i + k].w) === h));
    if (!rule) {
      out.push(words[i++]);
      continue;
    }
    const last = words[i + rule.heard.length - 1];
    const start = words[i].start;
    const step = (last.end - start) / rule.meant.length;
    const tail = last.w.match(/[.,?!]+$/)?.[0] ?? "";
    rule.meant.forEach((w, k) => out.push({ w: w + (k === rule.meant.length - 1 ? tail : ""), start: start + k * step, end: start + (k + 1) * step }));
    i += rule.heard.length;
  }
  return out;
}

let heard = null;
if (!again && existsSync(saved) && statSync(saved).mtimeMs > statSync(video).mtimeMs) heard = JSON.parse(readFileSync(saved, "utf8"));
if (!heard) {
  heard = listen();
  writeFileSync(saved, JSON.stringify(heard));
}
const words = fixNames(heard);
if (!words.length) stop("Nobody seems to be talking in that video.");

const sentences = [];
let now = [];
for (const [i, w] of words.entries()) {
  now.push(w);
  const next = words[i + 1];
  // A long silence ends a sentence too: people trail off without a full stop.
  if (!next || (/[.?!]["”']?$/.test(w.w) && !/^(D|Dr|Mr|Ms|Mrs|St|vs)\.$/.test(w.w)) || next.start - w.end > 1.2) {
    sentences.push(now);
    now = [];
  }
}

if (!keep) {
  sentences.forEach((s, i) => console.log(`${String(i + 1).padStart(3)}  ${(s.at(-1).end - s[0].start).toFixed(1).padStart(4)} s  ${s.map((w) => w.w).join(" ")}`));
  console.log(`\n${sentences.length} sentences. Pick some: npm run sentences -- "${source}" --keep 1,3-5`);
  process.exit(0);
}

const picks = keep.split(",").flatMap((p) => {
  const [a, b = a] = p.split("-").map(Number);
  if (!(a >= 1) || !(b >= a) || b > sentences.length) stop(`"${p}" isn't one of the ${sentences.length} sentences.`);
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
});
// Room around each pick so no word is clipped, but never into the neighbour's words.
const cuts = [];
for (const n of picks) {
  const s = sentences[n - 1];
  const before = sentences[n - 2]?.at(-1).end ?? 0;
  const after = sentences[n]?.[0].start ?? Infinity;
  const from = Math.max(0, before, s[0].start - 0.12);
  const to = Math.min(s.at(-1).end + 0.18, Math.max(after, s.at(-1).end));
  const last = cuts.at(-1);
  if (last && last.n === n - 1) Object.assign(last, { to, n });
  else cuts.push({ from, to, n });
}
const f = (x) => x.toFixed(3);
const made = path.join(studio, "out", `${name || `${base}, picked sentences`}.mp4`);
// Remotion's ffmpeg has no filter that joins pieces, so each is cut to a file and the files are joined.
// Sound stays uncompressed until the end: joining compressed sound leaves a click at every cut.
const parts = path.join(dir, `parts-${process.pid}`);
mkdirSync(parts, { recursive: true });
try {
  cuts.forEach((c, i) => {
    const r = ffmpeg(["-ss", f(c.from), "-i", video, "-t", f(c.to - c.from), "-map", "0:v:0", "-map", "0:a:0", "-c:v", "libx264", "-crf", "17", "-preset", "fast", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", "-ar", "48000", path.join(parts, `${i}.mov`)]);
    if (r.status !== 0) stop(`The cut failed.\n${r.stderr}`);
  });
  const list = path.join(parts, "list.txt");
  writeFileSync(list, cuts.map((_, i) => `file '${i}.mov'`).join("\n"));
  const r = ffmpeg(["-f", "concat", "-safe", "0", "-i", list, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", made]);
  if (r.status !== 0) stop(`Joining the pieces failed.\n${r.stderr}`);
} finally {
  rmSync(parts, { recursive: true, force: true });
}
console.log(`${picks.length} sentences, ${cuts.length} piece${cuts.length > 1 ? "s" : ""}, ${cuts.reduce((t, c) => t + c.to - c.from, 0).toFixed(1)} s\n${made}`);
