// Screen recording for the demo videos: every frame Chrome paints, with the time it was painted, plus a drawn cursor.
import { mkdirSync, writeFileSync } from "node:fs";

let fast = [];

/** Records a page while an action runs, into frames/<name>/ under a project folder. */
export async function record(page, dir, action) {
  mkdirSync(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const times = [];
  fast = [];
  cdp.on("Page.screencastFrame", async ({ data, metadata, sessionId }) => {
    writeFileSync(`${dir}/${String(times.length).padStart(5, "0")}.jpg`, Buffer.from(data, "base64"));
    times.push(metadata.timestamp);
    await cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  const start = () => cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, everyNthFrame: 1, maxWidth: 3200, maxHeight: 2000 });
  // Chrome ends the screencast when the page loads a new document, so restart it after each load.
  const restart = () => start().catch(() => {});
  page.on("load", restart);
  await start();
  try {
    await action();
  } finally {
    page.off("load", restart);
    await cdp.send("Page.stopScreencast");
    times.push(Date.now() / 1000);
    writeFileSync(`${dir}/times.json`, JSON.stringify(times));
    writeFileSync(`${dir}/fast.json`, JSON.stringify(fast));
    console.log("recorded", dir, times.length - 1, "frames,", (times.at(-1) - times[0]).toFixed(1), "s");
  }
}

/** Plays a wait, such as an AI reply, at four times its speed in the video. */
export async function waitFast(wait) {
  const start = Date.now() / 1000;
  await wait();
  fast.push([start + 0.5, Date.now() / 1000 - 0.3]);
}

/** Draws a cursor into the page, since a headless browser shows none. */
export async function addCursor(page) {
  await page.evaluate(() => {
    if (document.getElementById("demo-cursor")) return;
    const cursor = document.createElement("div");
    cursor.id = "demo-cursor";
    cursor.innerHTML =
      '<svg width="28" height="28" viewBox="0 0 24 24"><path d="M4 2l16 9.5-7 1.6L9.6 20z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    Object.assign(cursor.style, { position: "fixed", left: "0", top: "0", zIndex: 2147483647, pointerEvents: "none", transform: "translate(800px, 500px)" });
    document.body.append(cursor);
    addEventListener("mousemove", (e) => (cursor.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 2}px)`), true);
  });
  await page.mouse.move(800, 500);
  page.cursorAt = { x: 800, y: 500 };
}

/** Glides the cursor to the middle of an element, quick but eased. */
export async function moveTo(page, locator) {
  const box = await locator.boundingBox();
  const from = page.cursorAt;
  const to = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const steps = 14;
  for (let i = 1; i <= steps; i++) {
    const ease = 1 - (1 - i / steps) ** 3;
    await page.mouse.move(from.x + (to.x - from.x) * ease, from.y + (to.y - from.y) * ease);
    await page.waitForTimeout(12);
  }
  page.cursorAt = to;
}

export async function click(page, locator) {
  await moveTo(page, locator);
  await page.waitForTimeout(150);
  await locator.click();
}
