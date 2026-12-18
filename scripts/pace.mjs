#!/usr/bin/env node
/**
 * The pace check (2026-12-18, Muse pass). Finds the seconds of a finished film where nothing real moves,
 * measured on the rendered pixels, so "every second moves" (skill/review.md, rule 6) is a number and not
 * only a feeling.
 *
 *   node scripts/pace.mjs <film.mp4> [more.mp4 ...] [--tail 1.2] [--window 1.4] [--json out.json]
 *   npm run pace -- out/film.mp4
 *
 * How it measures: the film is decoded small (192 px on the long side) at ten pictures a second, and each
 * picture is compared with the one 200 ms before it. A pixel counts as changed when any channel moves more
 * than 16 code values, so grain and compression shimmer do not count. For every comparison it records the
 * share of the frame that changed, the share inside the centre (the middle half of width and height) and
 * the share outside it.
 *
 * What it reports:
 *   quiet     runs of 0.9 s or more where under 3.5% of the frame and under 8.5% of the centre changed.
 *             A cursor drifting over a still screen is quiet here, which is exactly the stall rule 6 names
 *             and the freezedetect line cannot see.
 *   inspect   the three weakest windows (1.4 s by default, never overlapping), ranked by
 *             0.72 x changed area + 0.28 x changed centre. These are where a trim or a cut would help most.
 *   compare   the busiest window, to look at beside the weakest.
 * The last 1.2 s is left out by default, because a closing logo is meant to hold.
 *
 * A flag is a place to look, not a verdict: a slow push-in on a face can measure quiet and be right. Watch
 * each flagged window muted before changing the cut. Fix by changing the storyboard or the shot's timing
 * and re-rendering that film; never regenerate the whole film to fix one weak second.
 *
 * Method and thresholds from Cinetic v3's tempo.py (github.com/Leonxlnx/cinetic, MIT, Leon Lin), rewritten
 * here in Node on the studio's own ffmpeg so it needs no Python packages.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const STUDIO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const COMP = join(STUDIO, "node_modules", "@remotion", `compositor-${process.platform}-${process.arch}`);
const bin = (name) => {
  const local = join(COMP, name);
  if (existsSync(local)) return { cmd: local, env: { ...process.env, DYLD_LIBRARY_PATH: COMP, LD_LIBRARY_PATH: COMP } };
  return { cmd: name, env: process.env }; // fall back to a system ffmpeg / ffprobe
};

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  if (i < 0) return fallback;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const tail = Number(opt("--tail", "1.2"));
const windowS = Number(opt("--window", "1.4"));
const jsonOut = opt("--json", null);
const files = args.filter((a) => !a.startsWith("--"));
if (!files.length) {
  console.log("Usage: node scripts/pace.mjs <film.mp4> [more.mp4] [--tail 1.2] [--window 1.4] [--json out.json]");
  process.exit(2);
}
if (!(tail >= 0) || !(windowS >= 0.4 && windowS <= 30)) {
  console.error("Use --tail 0 or more and a --window from 0.4 to 30 seconds.");
  process.exit(2);
}

const probe = (file) => {
  const { cmd, env } = bin("ffprobe");
  const r = spawnSync(cmd, ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", file], { env, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffprobe could not read ${file}: ${r.stderr.trim()}`);
  const j = JSON.parse(r.stdout);
  const s = j.streams?.[0];
  return { w: s.width, h: s.height, duration: Number(j.format.duration) };
};

const decode = (file, w, h) =>
  new Promise((res, rej) => {
    const { cmd, env } = bin("ffmpeg");
    const p = spawn(cmd, ["-v", "error", "-i", file, "-an", "-vf", `scale=${w}:${h}:flags=area`, "-r", "10", "-pix_fmt", "rgb24", "-c:v", "rawvideo", "-f", "image2pipe", "-"], { env });
    const chunks = [];
    let err = "";
    p.stdout.on("data", (c) => chunks.push(c));
    p.stderr.on("data", (c) => (err += c));
    p.on("error", rej);
    p.on("close", (code) => (code === 0 ? res(Buffer.concat(chunks)) : rej(new Error(`ffmpeg failed on ${file}: ${err.trim()}`))));
  });

const measure = (buf, a, b, w, h) => {
  const size = w * h * 3;
  const oa = a * size, ob = b * size;
  const y0 = Math.floor(h / 4), y1 = h - Math.floor(h / 4), x0 = Math.floor(w / 4), x1 = w - Math.floor(w / 4);
  let all = 0, inside = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const d = Math.max(Math.abs(buf[oa + i] - buf[ob + i]), Math.abs(buf[oa + i + 1] - buf[ob + i + 1]), Math.abs(buf[oa + i + 2] - buf[ob + i + 2]));
      if (d > 16) {
        all++;
        if (y >= y0 && y < y1 && x >= x0 && x < x1) inside++;
      }
    }
  }
  const total = w * h, core = (y1 - y0) * (x1 - x0);
  return { area: all / total, center: inside / core, outside: (all - inside) / Math.max(1, total - core) };
};

const pct = (v) => `${(v * 100).toFixed(1)}%`;
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const analyze = async (file) => {
  const { w: W, h: H, duration } = probe(file);
  const scale = 192 / Math.max(W, H);
  const even = (v) => Math.max(2, 2 * Math.round((v * scale) / 2));
  const w = even(W), h = even(H);
  const buf = await decode(file, w, h);
  const frames = Math.floor(buf.length / (w * h * 3));
  const rows = [];
  for (let i = 2; i < frames; i++) rows.push({ t: +(i / 10).toFixed(1), ...measure(buf, i - 2, i, w, h) });
  const body = rows.filter((r) => r.t < duration - tail - 1e-8);
  if (body.length < 3) throw new Error(`${basename(file)} is too short to measure after leaving out the last ${tail}s.`);
  const area = body.map((r) => r.area), center = body.map((r) => r.center);
  const n = body.length;
  const span = (lo, hi) => ({
    start: +(body[lo].t - 0.2).toFixed(1),
    end: body[hi - 1].t,
    mean: area.slice(lo, hi).reduce((s, v) => s + v, 0) / (hi - lo),
  });

  // Quiet runs, letting one slightly busier sample inside a quiet run stay quiet.
  const quiet = area.map((a, i) => a < 0.035 && center[i] < 0.085);
  for (let i = 1; i < n - 1; i++) if (!quiet[i] && quiet[i - 1] && quiet[i + 1] && area[i] < 0.065) quiet[i] = true;
  const runs = [];
  for (let i = 0; i < n; ) {
    if (!quiet[i]) { i++; continue; }
    let j = i;
    while (j < n && quiet[j]) j++;
    if (j - i >= 9) runs.push(span(i, j));
    i = j;
  }
  runs.sort((a, b) => b.end - b.start - (a.end - a.start));

  // Weakest and busiest windows.
  const width = Math.min(n, Math.max(1, Math.round(10 * windowS) - 1));
  const cost = [];
  for (let i = 0; i + width <= n; i++) {
    let s = 0;
    for (let k = i; k < i + width; k++) s += 0.72 * area[k] + 0.28 * center[k];
    cost.push(s / width);
  }
  const order = cost.map((c, i) => i).sort((a, b) => cost[a] - cost[b] || a - b);
  const picks = [];
  for (const j of order) {
    if (picks.every((k) => Math.abs(j - k) >= width + 1)) picks.push(j);
    if (picks.length === 3) break;
  }
  const busiest = cost.indexOf(Math.max(...cost));
  return {
    file: basename(file),
    seconds: +duration.toFixed(2),
    tail_ignored: tail,
    median_area: median(area),
    still_share: area.filter((a) => a < 0.01).length / n,
    broad_share: area.filter((a) => a >= 0.08).length / n,
    quiet: runs,
    inspect: picks.map((i) => span(i, i + width)),
    compare: span(busiest, busiest + width),
    samples: rows,
  };
};

const reports = [];
for (const f of files) {
  const r = await analyze(resolve(f));
  reports.push(r);
  console.log(`${r.file}  ${r.seconds}s, last ${tail}s left out`);
  console.log(`  half the time ${pct(r.median_area)} of the frame or less is changing; nearly still (under 1%) ${pct(r.still_share)} of the time; broad change (8% or more) ${pct(r.broad_share)} of the time`);
  if (!r.quiet.length) console.log("  quiet    none of 0.9 s or longer");
  for (const q of r.quiet.slice(0, 5)) console.log(`  quiet    ${q.start.toFixed(1)}-${q.end.toFixed(1)}s  (${(q.end - q.start).toFixed(1)} s, ${pct(q.mean)} changing)`);
  for (const q of r.inspect) console.log(`  inspect  ${q.start.toFixed(1)}-${q.end.toFixed(1)}s  (${pct(q.mean)} changing)`);
  console.log(`  compare  ${r.compare.start.toFixed(1)}-${r.compare.end.toFixed(1)}s  (${pct(r.compare.mean)} changing, the busiest stretch)`);
}
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(reports, null, 2));
console.log("Watch each flagged window muted before changing the cut. A flag is a place to look, not a score.");
