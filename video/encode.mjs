// Turns each recorded scene's frames into an MP4 that keeps the real timing.
// Usage, from video/: ./run.sh node encode.mjs <project> <scene>[:speed]...  (speed for the marked waits, default 4)
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const [project, ...scenes] = process.argv.slice(2);
const FRAMES = `${project}/frames`, OUT = `${project}/film/assets/clips`;
mkdirSync(OUT, { recursive: true });

for (const arg of scenes) {
  const [scene, factor = "4"] = arg.split(":");
  const dir = `${FRAMES}/${scene}`;
  const times = JSON.parse(readFileSync(`${dir}/times.json`));
  // A frame can arrive just after the recording stops; only frames with a following timestamp have a duration.
  const frames = readdirSync(dir).filter((f) => f.endsWith(".jpg")).sort().slice(0, times.length - 1);
  const fast = existsSync(`${dir}/fast.json`) ? JSON.parse(readFileSync(`${dir}/fast.json`)) : [];
  const speed = (t) => (fast.some(([a, b]) => t >= a && t < b) ? Number(factor) : 1);
  // Each frame stays on screen until the next one was painted.
  const list = frames.flatMap((f, i) => [`file '${f}'`, `duration ${Math.max((times[i + 1] - times[i]) / speed(times[i]), 0.001).toFixed(4)}`]);
  list.push(`file '${frames.at(-1)}'`);
  writeFileSync(`${dir}/list.txt`, list.join("\n"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${dir}/list.txt`,
    "-vf", "fps=30,scale=3200:2000:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", "14",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${OUT}/${scene}.mp4`]);
  const seconds = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `${OUT}/${scene}.mp4`]).toString().trim();
  console.log(scene, frames.length, "frames ->", `${OUT}/${scene}.mp4`, seconds, "s");
}
