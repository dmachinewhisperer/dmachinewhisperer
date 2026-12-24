// Records the DubStack demo: write a script, pick a voice, generate the dub in the browser, then play it.
// The dubbed file is saved too, so its sound can be laid over the playback in the film.
//   ./run.sh node dubstack/record.mjs
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { addCursor, click, record as recordTo, waitFast } from "../lib/recorder.mjs";

const SITE = "https://dubstack.tooling.com.ng/";
const SCRIPT = "Welcome back to the lava level. Watch the jump timing here, then grab the gold block before the wall closes.";
const VOICE = "Liam";
const record = (page, scene, action) => recordTo(page, `dubstack/frames/${scene}`, action);

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2, acceptDownloads: true });
  page.setDefaultTimeout(60000);
  await page.goto(SITE, { waitUntil: "load" });
  await page.locator("video").first().waitFor();
  await page.waitForTimeout(2500);
  await addCursor(page);

  await record(page, "dub-make", async () => {
    await page.waitForTimeout(800);
    await click(page, page.getByPlaceholder("Enter the text you want to dub over the video..."));
    await page.keyboard.type(SCRIPT, { delay: 28 });
    await page.waitForTimeout(500);
    const voice = page.locator("select").nth(1);
    await click(page, voice);
    await voice.selectOption({ label: VOICE });
    await page.waitForTimeout(600);
    await click(page, page.getByRole("button", { name: /Generate Dubbed Video/ }));
    // Models load, speech is synthesised and ffmpeg.wasm encodes the video, all in the page.
    await waitFast(() => page.getByRole("button", { name: /Download Video/ }).waitFor({ timeout: 600000 }));
    await page.waitForTimeout(1200);
  });

  await record(page, "dub-play", async () => {
    const output = page.locator("video").last();
    await page.waitForTimeout(700);
    await click(page, output);
    await output.evaluate((video) => { video.muted = true; return video.play(); });
    writeFileSync("dubstack/frames/dub-play/play.json", JSON.stringify(Date.now() / 1000));
    await page.waitForFunction((v) => v.ended, await output.elementHandle(), { timeout: 60000 });
    await page.waitForTimeout(1500);
  });

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /Download Video/ }).click()]);
  await download.saveAs("dubstack/frames/dubbed.mp4");
  console.log("saved dubbed video");
} catch (error) {
  console.log("STOPPED", error.message.slice(0, 500));
  process.exitCode = 1;
} finally {
  await browser.close();
}
