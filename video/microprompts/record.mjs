// Records the Micro Prompts demo: the chat firmware booting on an emulated ESP32, then a short conversation.
// Needs ttyd serving the emulator's console, which starts a fresh boot for each page load:
//   ~/mpdemo/ttyd -p 7681 -i 127.0.0.1 -W -t fontSize=22 -t rendererType=dom -t disableResizeOverlay=true ~/mpdemo/run-demo.sh
//   ./run.sh node microprompts/record.mjs
import { chromium } from "playwright";
import { record as recordTo, waitFast } from "../lib/recorder.mjs";

const TERMINAL = "http://127.0.0.1:7681";
const QUESTIONS = [
  "What chip are you running on?",
  "Suggest a name for a plant-watering gadget built on you.",
  "Give me a shorter name, one word.",
];
const record = (page, scene, action) => recordTo(page, `microprompts/frames/${scene}`, action);

// The terminal draws to a canvas, so read its text from the xterm buffer.
const screenText = (page) =>
  page.evaluate(() => {
    const buffer = window.term.buffer.active;
    const lines = [];
    for (let i = 0; i < buffer.length; i++) lines.push(buffer.getLine(i).translateToString(true));
    return lines.join("\n");
  });
const count = (text, token) => text.split(token).length - 1;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
  await page.goto(TERMINAL, { waitUntil: "load" });
  await page.waitForFunction(() => window.term !== undefined);

  await record(page, "mp-boot", async () => {
    await waitFast(async () => {
      while (!(await screenText(page)).includes("you> ")) await page.waitForTimeout(250);
    });
    await page.waitForTimeout(1500);
  });

  await record(page, "mp-chat", async () => {
    for (const question of QUESTIONS) {
      const replies = count(await screenText(page), "model> ");
      await page.keyboard.type(question, { delay: 45 });
      await page.waitForTimeout(400);
      await page.keyboard.press("Enter");
      await waitFast(async () => {
        while (count(await screenText(page), "model> ") === replies) await page.waitForTimeout(200);
      });
      await page.waitForTimeout(2200);
    }
  });
} catch (error) {
  console.log("STOPPED", error.message.slice(0, 500));
  process.exitCode = 1;
} finally {
  await browser.close();
}
