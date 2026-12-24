// Writes a project's film/index.html from its recorded clips and its plan.json: captions, camera moves and covers.
// Usage, from video/: ./run.sh node compose.mjs <project>
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const project = process.argv[2];
const plan = JSON.parse(readFileSync(`${project}/plan.json`));
process.chdir(`${project}/film`);
const { brand, apps } = plan;
// The window shows the app at 0.9 scale, under a 34 px title bar. Apps are 1600 x 1000 unless a scene gives its width.
const W = 1440, H = 900, BAR = 34, LEFT = (1920 - W) / 2, TOP = 1080 - H - BAR - 36;
const TITLE = 3.2, END = 3.6, GAP = 0.5;
// Each window rests on its first frame before the clip plays, and on its last frame after, so a switch reads clearly.
const HOLD = 1.5, TAIL = 1.0;


/** Saves a clip's first and last frames, shown while the window rests before and after the clip. */
function stills(clip) {
  mkdirSync("assets/stills", { recursive: true });
  const ffmpeg = (args) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args]);
  ffmpeg(["-i", `assets/clips/${clip}.mp4`, "-frames:v", "1", "-q:v", "2", `assets/stills/${clip}-first.jpg`]);
  ffmpeg(["-sseof", "-0.2", "-i", `assets/clips/${clip}.mp4`, "-update", "1", "-q:v", "2", `assets/stills/${clip}-last.jpg`]);
}

let t = TITLE;
const scenes = plan.scenes.map((scene, i) => {
  stills(scene.clip);
  const start = t, play = start + HOLD, duration = HOLD + scene.duration + TAIL;
  t += duration + GAP;
  const app = apps[scene.app];
  const w = (scene.width ?? 1600) * 0.9;
  return { ...scene, i, start, play, duration, app, w, left: (1920 - w) / 2 };
});
const total = t - GAP + END;

/** The camera position that puts a point of the app in the middle of the window, at a scale, without showing past its edges. */
const camera = ({ scale: s, x: fx, y: fy }, w) => {
  const clamp = (v, low) => Math.min(0, Math.max(low, v));
  return { scale: s, x: clamp(w / 2 - fx * 0.9 * s, w - w * s), y: clamp(H / 2 - fy * 0.9 * s, H - H * s) };
};

const sceneHtml = scenes
  .map(
    (s) => `
      <div id="caption${s.i}" class="clip caption" style="left:${s.left}px" data-start="${s.start}" data-duration="${s.duration}" data-track-index="${2 + s.i * 2}">
        <span class="step">${s.i + 1}</span>${s.app.name ? `<span class="app" style="background:${s.app.pill}">${s.app.name}</span>` : ""}<span class="line">${s.caption}</span>
      </div>
      <div id="win${s.i}" class="window" style="left:${s.left}px;width:${s.w}px">
        <div class="bar" style="background:${s.app.bar}"><i></i><i></i><i></i><span class="url">${s.app.url}</span></div>
        <div class="view" style="width:${s.w}px">
          <div id="cam${s.i}" class="cam" style="width:${s.w}px">
            <img class="still" src="assets/stills/${s.clip}-first.jpg" alt="" />
            <img id="last${s.i}" class="still" src="assets/stills/${s.clip}-last.jpg" alt="" style="opacity:0" />
            <video id="clip${s.i}" class="clip" src="assets/clips/${s.clip}.mp4" muted playsinline
              data-start="${s.play.toFixed(2)}" data-duration="${s.duration - HOLD - TAIL}" data-track-index="${20 + s.i}"></video>${(s.covers ?? [])
              .map((c) => `<div class="cover" style="left:${c.x * 0.9}px;top:${c.y * 0.9}px;width:${c.w * 0.9}px;height:${c.h * 0.9}px;background:${c.color}"></div>`)
              .join("")}
          </div>
        </div>
      </div>`,
  )
  .join("");

const tweens = scenes
  .flatMap((s) => {
    const lines = [
      // The window lands from slightly large and soft, then the caption's words come in.
      `tl.fromTo("#win${s.i}", { opacity: 0, x: ${s.app.from}, filter: "blur(10px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.7, ease: "expo.out" }, ${s.start});`,
      `tl.set("#last${s.i}", { opacity: 1 }, ${(s.play + s.duration - HOLD - TAIL - 0.05).toFixed(2)});`,
      `tl.fromTo("#caption${s.i} .app", { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, ${s.start + 0.2});`,
      `tl.fromTo("#caption${s.i} .line", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.25, ease: "power2.out" }, ${s.start + 0.25});`,
      `tl.fromTo("#caption${s.i} .step", { opacity: 0 }, { opacity: 1, duration: 0.2 }, ${s.start + 0.15});`,
      `tl.set("#cam${s.i}", { x: 0, y: 0, scale: 1, transformOrigin: "0 0" }, ${s.start});`,
      `tl.to("#win${s.i}", { opacity: 0, x: ${-s.app.from / 2}, filter: "blur(8px)", duration: 0.35, ease: "power3.in" }, ${s.start + s.duration - 0.35});`,
      `tl.to("#caption${s.i}", { opacity: 0, duration: 0.2 }, ${s.start + s.duration - 0.25});`,
    ];
    for (const move of s.moves) {
      const to = move.scale === 1 ? { scale: 1, x: 0, y: 0 } : camera(move, s.w);
      lines.push(
        `tl.to("#cam${s.i}", { scale: ${to.scale}, x: ${to.x.toFixed(1)}, y: ${to.y.toFixed(1)}, duration: ${move.over ?? 0.9}, ease: "power2.inOut" }, ${(s.play + move.at).toFixed(2)});`,
      );
    }
    return lines;
  })
  .join("\n      ");

const endStart = total - END;
const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      :root { --ground: ${brand.ground}; --deep: ${brand.deep}; --accent: ${brand.accent}; --ink: #0d1f1a; --muted: #5b6b66; --font-display: "Inter", sans-serif; }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: var(--ground); }
      #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; font-family: var(--font-display); color: var(--ink); }
      #backdrop { position: absolute; inset: 0; background: radial-gradient(1200px 700px at 15% 0%, color-mix(in srgb, var(--accent) 14%, var(--ground)) 0%, transparent 60%), radial-gradient(1000px 700px at 100% 100%, color-mix(in srgb, var(--accent) 18%, var(--ground)) 0%, transparent 55%), var(--ground); }
      .window { opacity: 0; position: absolute; left: ${LEFT}px; top: ${TOP}px; width: ${W}px; height: ${H + BAR}px; border-radius: 18px; overflow: hidden; background: #fff;
        box-shadow: 0 40px 90px -30px rgba(15, 61, 51, .45), 0 0 0 1px rgba(15, 61, 51, .08); }
      .bar { position: relative; height: ${BAR}px; background: #f6f8f7; border-bottom: 1px solid #e3e9e6; display: flex; align-items: center; gap: 8px; padding-left: 16px; }
      .bar i { width: 12px; height: 12px; border-radius: 50%; background: #d9dfdc; }
      .url { position: absolute; left: 50%; transform: translateX(-50%); font-size: 14px; color: var(--muted); background: #fff; border: 1px solid #e3e9e6; border-radius: 8px; padding: 3px 16px; }
      .view { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; }
      .cam { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
      .cam video { position: absolute; left: 0; top: 0; width: 100%; height: ${H}px; object-fit: cover; }
      .cover { position: absolute; }
      .still { position: absolute; left: 0; top: 0; width: 100%; height: ${H}px; object-fit: cover; }
      .caption .app { color: #fff; font-size: 24px; font-weight: 600; padding: 6px 16px; border-radius: 999px; letter-spacing: -0.01em; }
      .caption { position: absolute; left: ${LEFT}px; top: ${TOP - 80}px; height: 60px; display: flex; align-items: center; gap: 16px; }
      .caption .step { width: 40px; height: 40px; border-radius: 50%; background: var(--deep); color: #fff; font-size: 20px; font-weight: 600; display: grid; place-items: center; }
      .caption .line { font-size: 40px; font-weight: 600; letter-spacing: -0.02em; }
      .card { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; }
      .mark { display: flex; align-items: center; gap: 22px; font-size: 120px; font-weight: 700; letter-spacing: -0.045em; color: var(--deep); }
      .mark svg { width: 110px; height: 110px; }
      .tagline { font-size: 48px; font-weight: 500; letter-spacing: -0.02em; color: var(--ink); }
      .tagline b { color: var(--accent); font-weight: 600; }
      .link { font-size: 40px; font-weight: 600; color: #fff; background: var(--deep); padding: 18px 40px; border-radius: 999px; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total.toFixed(2)}" data-width="1920" data-height="1080">
      <div id="backdrop"></div>
      <div id="intro" class="clip card" data-start="0" data-duration="${TITLE}" data-track-index="0">
        <div class="mark" id="introMark">${brand.logo}${brand.name}</div>
        <div class="tagline" id="introLine">${brand.intro}</div>
      </div>${sceneHtml}
      <div id="outro" class="clip card" data-start="${endStart.toFixed(2)}" data-duration="${END}" data-track-index="1">
        <div class="mark" id="outroMark">${brand.logo}${brand.name}</div>
        <div class="tagline" id="outroLine">${brand.outro}</div>
        <div class="link" id="outroLink">${brand.link}</div>
      </div>
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      tl.fromTo("#introMark", { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.5, ease: "expo.out" }, 0.2);
      tl.fromTo("#introLine", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3, ease: "power2.out" }, 0.75);
      tl.to("#intro", { opacity: 0, filter: "blur(8px)", duration: 0.3, ease: "power3.in" }, ${TITLE - 0.35});
      ${tweens}
      tl.fromTo("#outroMark", { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.5, ease: "expo.out" }, ${endStart + 0.1});
      tl.fromTo("#outroLine", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3, ease: "power2.out" }, ${endStart + 0.55});
      tl.fromTo("#outroLink", { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.4, ease: "expo.out" }, ${endStart + 0.9});
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
writeFileSync("index.html", html);
console.log("wrote index.html,", total.toFixed(1), "s,", scenes.map((s) => `${s.clip} @${s.start.toFixed(1)}`).join(", "));
