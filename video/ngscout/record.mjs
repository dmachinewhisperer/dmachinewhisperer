// Records the NGScout demo: a search on the web app, then the Telegram bot searching and saving a job alert.
// Telegram needs a logged-in profile in .secrets/telegram-profile (see telegram-login.mjs), so run this on a desktop:
//   node ngscout/record.mjs web telegram restore
import { chromium } from "playwright";
import { expect } from "playwright/test";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { addCursor, click, moveTo, record as recordTo, waitFast } from "../lib/recorder.mjs";

const SITE = "https://ngscout.tooling.com.ng";
const BOT = "https://web.telegram.org/k/#@ngscoutbot";
const FRAMES = "ngscout/frames";
// The preference saved on the account before filming, put back by the restore step.
const SAVED = ".secrets/ngscout-prompt.txt";
const DEMO_PROMPT = "Remote data analyst roles for a recent graduate";

const record = (page, scene, action) => recordTo(page, `${FRAMES}/${scene}`, action);

async function web() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
    await page.goto(SITE, { waitUntil: "networkidle" });
    await addCursor(page);
    await record(page, "ng-search", async () => {
      await page.waitForTimeout(1000);
      await click(page, page.getByPlaceholder("Job title, keyword, or company…"));
      await page.keyboard.type("data analyst", { delay: 45 });
      await page.waitForTimeout(300);
      await click(page, page.getByRole("button", { name: "Search Jobs" }));
      await page.getByText(/Showing \d+ results/).waitFor();
      await page.waitForTimeout(1500);
      await click(
        page,
        page.locator("label.filter-chip", { hasText: "Past week" }),
      );
      await page.waitForLoadState("networkidle");
      await page.getByText(/Showing \d+ results/).waitFor();
      await page.waitForTimeout(1200);
      for (let i = 0; i < 12; i++) {
        await page.mouse.wheel(0, 45);
        await page.waitForTimeout(40);
      }
      await page.waitForTimeout(1800);
    });
  } finally {
    await browser.close();
  }
}

/** Opens the bot chat at a width where Telegram hides the chat list, so no other chats are in view. */
async function openBot() {
  const context = await chromium.launchPersistentContext(".secrets/telegram-profile", {
    headless: true,
    viewport: { width: 900, height: 1000 },
    deviceScaleFactor: 2,
  });
  const page = context.pages()[0] ?? (await context.newPage());
  page.setDefaultTimeout(30000);
  await page.goto(BOT);
  await page.locator(".input-message-input[contenteditable=true]").first().waitFor();
  await page.waitForTimeout(3000);
  return { context, page };
}

const lastBubble = (page) => page.locator(".bubble:not(.is-out) .message").last();

async function send(page, text) {
  const box = page.locator(".input-message-input[contenteditable=true]").first();
  await click(page, box);
  await page.keyboard.type(text, { delay: 40 });
  await page.waitForTimeout(300);
  await page.keyboard.press("Enter");
}

async function telegram() {
  const { context, page } = await openBot();
  if (!existsSync(SAVED)) {
    // Read the saved preference off camera: /prompt alone replies with it, then the question is cancelled.
    await page.keyboard.type("/prompt");
    await page.keyboard.press("Enter");
    await page.getByText("What jobs are you looking for?").last().waitFor();
    const reply = await lastBubble(page).innerText();
    writeFileSync(SAVED, reply.match(/Your current prompt is: (.+)/)?.[1]?.trim() ?? "", { mode: 0o600 });
    await page.keyboard.type("/cancel");
    await page.keyboard.press("Enter");
    await page.getByText("Action cancelled.").last().waitFor();
  }
  // The help text pushes earlier messages, which can show the account's own preference, out of view.
  for (let i = 0; i < 4; i++) {
    // Every help reply has the same text, and Telegram unloads older messages, so compare message ids.
    const lastReplyId = () => page.locator(".bubble[data-mid]:not(.is-out)").last().getAttribute("data-mid");
    const before = await lastReplyId();
    await page.keyboard.type("/start");
    await page.keyboard.press("Enter");
    await expect.poll(lastReplyId, { timeout: 30000 }).not.toBe(before);
    await expect(lastBubble(page)).toContainText("Set your job preferences");
  }
  await page.waitForTimeout(1500);

  await addCursor(page);
  await record(page, "tg-search", async () => {
    await page.waitForTimeout(800);
    const before = Number(await page.locator(".bubble[data-mid]").last().getAttribute("data-mid"));
    await send(page, "/search data analyst");
    await page.getByText("Select a timeframe:").last().waitFor();
    await page.waitForTimeout(900);
    await click(page, page.locator(".reply-markup-button", { hasText: "Past Week" }).last());
    await waitFast(async () => {
      // The bot ends each batch of jobs with a More Results button; Telegram drops older messages, so compare ids.
      const newestMoreResults = () =>
        page.evaluate(() => Math.max(0, ...[...document.querySelectorAll(".bubble[data-mid]")]
          .filter((bubble) => bubble.textContent.includes("More Results"))
          .map((bubble) => Number(bubble.dataset.mid))));
      await expect.poll(newestMoreResults, { timeout: 90000 }).toBeGreaterThan(before);
      await page.waitForTimeout(2500);
    });
    await page.waitForTimeout(2000);
  });

  await record(page, "tg-prompt", async () => {
    await page.waitForTimeout(600);
    await send(page, `/prompt ${DEMO_PROMPT}`);
    await waitFast(() => page.getByText("Preference saved.").last().waitFor({ timeout: 60000 }));
    await page.waitForTimeout(2500);
  });
  await context.close();
}

/** Puts back the preference the account had before filming. */
async function restore() {
  const saved = readFileSync(SAVED, "utf8").trim();
  if (!saved) return console.log("no preference to restore; the demo one stays");
  const { context, page } = await openBot();
  await page.keyboard.type(`/prompt ${saved}`);
  await page.keyboard.press("Enter");
  await page.getByText("Preference saved.").last().waitFor({ timeout: 60000 });
  console.log("preference restored");
  await context.close();
}

const steps = { web, telegram, restore };
try {
  for (const name of process.argv.slice(2)) {
    console.log("== step", name);
    await steps[name]();
  }
} catch (error) {
  console.log("STOPPED", error.message.slice(0, 500));
  process.exitCode = 1;
}
// A browser left open by a failed step would keep Node alive.
process.exit();
