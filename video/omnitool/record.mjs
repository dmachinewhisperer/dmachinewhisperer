// Records the Omnitool demo: a multi-step job described in words, then a single tool. One clip per scene.
// Usage, from video/: ./run.sh node omnitool/record.mjs home flow tool
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { addCursor, click, moveTo, record as recordTo, waitFast } from "../lib/recorder.mjs";

const SITE = "https://omni.tooling.com.ng";
const FRAMES = "omnitool/frames";
const PDF = "omnitool/input/harbour-lane-report.pdf";

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
// A signed visitor token, so the page skips its Cloudflare check. See omnitool-token.sh.
const token = readFileSync(".secrets/omnitool-token", "utf8").trim();
await context.addInitScript((value) => localStorage.setItem("omnitool.token", value), token);
const page = await context.newPage();
page.setDefaultTimeout(30000);

const record = (scene, action, on = page) => recordTo(on, `${FRAMES}/${scene}`, action);

const steps = {
  async home() {
    await page.goto(SITE, { waitUntil: "networkidle" });
    await addCursor(page);
    await record("omni-home", async () => {
      await page.waitForTimeout(1200);
      await moveTo(page, page.getByRole("link", { name: /Merge PDF/ }).first());
      await page.waitForTimeout(500);
      await moveTo(page, page.getByRole("link", { name: /PDF to Word/ }).first());
      await page.waitForTimeout(500);
      await click(page, page.getByRole("link", { name: "Launch Omnitool" }));
      await page.getByPlaceholder("Say what you want done with your files").waitFor();
      await page.waitForTimeout(1200);
    });
  },

  async flow() {
    await page.goto(`${SITE}/app`, { waitUntil: "networkidle" });
    await addCursor(page);
    let opened;
    await record("omni-flow", async () => {
      await page.waitForTimeout(800);
      await click(page, page.getByRole("button", { name: "Attach files" }));
      await page.locator("input[type=file]").setInputFiles(PDF);
      await page.getByText("harbour-lane-report.pdf").first().waitFor();
      await page.waitForTimeout(500);
      await click(page, page.getByPlaceholder("Say what you want done with your files"));
      await page.keyboard.type("Turn this PDF into Word, then give me page 2 as an image", { delay: 32 });
      await page.waitForTimeout(300);
      await click(page, page.getByRole("button", { name: "Send" }));
      await waitFast(() => page.getByRole("button", { name: "Download" }).first().waitFor({ timeout: 180000 }));
      await page.waitForTimeout(1500);
      const image = page.getByRole("button", { name: "Open" }).first();
      await moveTo(page, image);
      await page.waitForTimeout(400);
      const popup = context.waitForEvent("page", { timeout: 5000 }).catch(() => null);
      await image.click();
      opened = await popup;
      await page.waitForTimeout(opened ? 300 : 2500);
    });
    if (opened) {
      await opened.waitForLoadState();
      await record("omni-image", () => opened.waitForTimeout(3000), opened);
      await opened.close();
    }
  },

  async tool() {
    await page.goto(SITE, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "PDF", exact: true }).click();
    await page.waitForTimeout(500);
    await addCursor(page);
    await record("omni-tool", async () => {
      await page.waitForTimeout(800);
      await click(page, page.getByRole("link", { name: /PDF to JPG/ }).first());
      await page.getByRole("button", { name: "Run" }).waitFor();
      await page.waitForTimeout(800);
      await moveTo(page, page.getByRole("button", { name: /Choose a file/ }));
      await page.locator("input[type=file]").setInputFiles(PDF);
      await page.getByText("harbour-lane-report.pdf").first().waitFor();
      await page.waitForTimeout(600);
      await click(page, page.getByRole("button", { name: "Run" }));
      await waitFast(() => page.getByRole("button", { name: "Download" }).first().waitFor({ timeout: 180000 }));
      await page.waitForTimeout(2500);
    });
  },
};

try {
  for (const name of process.argv.slice(2)) {
    console.log("== step", name);
    await steps[name]();
  }
} catch (error) {
  console.log("STOPPED", error.message.slice(0, 500));
  await page.screenshot({ path: `${FRAMES}/error.png` }).catch(() => {});
}
await browser.close();
