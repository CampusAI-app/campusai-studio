// Gets a reference video and lays it out so Claude can see it: the `copy-a-video` skill's first step.
//   npm run grab -- <Instagram or TikTok link, or a video file> <short-name>
// Writes public/refs/<short-name>/ref.mp4 and sheet.png (12 frames spread across the video, each
// labelled with its second). A link is downloaded with yt-dlp, fetched once into node_modules/.cache
// if this computer does not have it. If the post needs a login, it tries again with the person's
// logged-in Chrome (a Mac may ask once to allow it).
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { REMOTION } from "./remotion-cli.mjs";

const studio = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [source, name] = process.argv.slice(2);
if (!source || !name) {
  console.error("Usage: npm run grab -- <link or video file> <short-name>");
  process.exit(1);
}
const dir = path.join(studio, "public", "refs", name);
const video = path.join(dir, "ref.mp4");
mkdirSync(dir, { recursive: true });

async function ytdlp() {
  const onPath = spawnSync(process.platform === "win32" ? "where" : "which", ["yt-dlp"], { encoding: "utf8" });
  if (onPath.status === 0) return onPath.stdout.trim().split(/\r?\n/)[0];
  const file = process.platform === "win32" ? "yt-dlp.exe" : process.platform === "darwin" ? "yt-dlp_macos" : "yt-dlp_linux";
  const local = path.join(studio, "node_modules", ".cache", "yt-dlp", file);
  if (!existsSync(local)) {
    console.log("Fetching yt-dlp (once)...");
    const res = await fetch(`https://github.com/yt-dlp/yt-dlp/releases/latest/download/${file}`);
    if (!res.ok) throw new Error(`could not download yt-dlp (${res.status})`);
    mkdirSync(path.dirname(local), { recursive: true });
    writeFileSync(local, Buffer.from(await res.arrayBuffer()));
    chmodSync(local, 0o755);
  }
  return local;
}

if (/^https?:\/\//.test(source)) {
  const bin = await ytdlp();
  // One file that already has sound, so nothing needs merging (this computer may not have ffmpeg).
  const args = ["--ignore-config", "-q", "--no-warnings", "--no-playlist", "-f", "b[vcodec!=none][acodec!=none]/b", "--force-overwrites", "-o", video, source];
  let run = spawnSync(bin, args, { stdio: "inherit" });
  if (run.status !== 0 || !existsSync(video)) {
    console.log("Trying again with your logged-in Chrome...");
    run = spawnSync(bin, ["--cookies-from-browser", "chrome", ...args], { stdio: "inherit" });
  }
  if (run.status !== 0 || !existsSync(video)) {
    console.error("Could not download it. Save or screen-record the video, then run this again with the file instead of the link.");
    process.exit(1);
  }
} else {
  if (!existsSync(source)) {
    console.error(`No file at ${source}`);
    process.exit(1);
  }
  copyFileSync(source, video);
}

// Length, then 12 frames spread evenly across it.
let info = "";
try {
  info = execFileSync(process.execPath, [REMOTION, "ffmpeg", "-i", video], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
} catch (e) {
  info = `${e.stdout ?? ""}${e.stderr ?? ""}`;
}
const m = info.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
const seconds = m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : 0;
const size = info.match(/Video:.*?(\d{2,5})x(\d{2,5})/);
const times = Array.from({ length: 12 }, (_, i) => (((i + 0.5) * seconds) / 12).toFixed(1)).join(",");
const sheet = path.join(dir, "sheet.png");
spawnSync(process.execPath, [path.join(studio, "scripts", "sheet.mjs"), video, sheet, times], { cwd: studio, stdio: "inherit" });

console.log(`\nVideo: public/refs/${name}/ref.mp4 (${seconds.toFixed(1)}s${size ? `, ${size[1]}x${size[2]}` : ""})`);
console.log(`Sheet: public/refs/${name}/sheet.png (frames at ${times} seconds)`);
console.log(`Closer look at one moment: npm run sheet -- public/refs/${name}/ref.mp4 public/refs/${name}/close.png <t1,t2,...>`);
