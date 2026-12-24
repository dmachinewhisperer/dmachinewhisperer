// Records the Talking Papers demo: a semantic search over the archive, then a page read with the AI assistant.
//   node talkingpapers/record.mjs
import { chromium } from "playwright";
import { addCursor, click, record as recordTo, waitFast } from "../lib/recorder.mjs";

const SITE = "https://papers.tooling.com.ng";
const PAGE_ID = "fn4-1IoBCULQj6J1_FzP"; // PM News, 26 May 1997, page 4
const QUESTION = "What is the main story about fuel on this page? Highlight it.";
const record = (page, scene, action) => recordTo(page, `talkingpapers/frames/${scene}`, action);

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
  page.setDefaultTimeout(60000);
  await page.goto(SITE, { waitUntil: "networkidle" });
  await addCursor(page);

  await record(page, "tp-search", async () => {
    await page.waitForTimeout(900);
    await click(page, page.getByPlaceholder("Search by semantics or keywords..."));
    await page.keyboard.type("fuel scarcity", { delay: 45 });
    await page.waitForTimeout(300);
    await click(page, page.getByRole("button", { name: "Search", exact: true }));
    await waitFast(() => page.locator(".result-card img").first().waitFor());
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(800);
    for (let i = 0; i < 14; i++) {
      await page.mouse.wheel(0, 45);
      await page.waitForTimeout(40);
    }
    await page.waitForTimeout(1500);
  });

  await record(page, "tp-read", async () => {
    const link = page.locator(`a[href*="${PAGE_ID}"]`);
    await link.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await click(page, link);
    await page.waitForLoadState("networkidle");
    await page.locator("#newspaperImage").waitFor();
    await page.waitForTimeout(1500);
    await click(page, page.locator("#chatInput"));
    await page.keyboard.type(QUESTION, { delay: 30 });
    await page.waitForTimeout(300);
    await click(page, page.locator("#sendButton"));
    await waitFast(() => page.locator("#highlightOverlay *").first().waitFor({ timeout: 90000 }));
    // The reply types itself out; wait until its text stops changing.
    const reply = page.locator("#chatMessages > *").last();
    let previous = "";
    for (let text = await reply.innerText(); text !== previous; text = await reply.innerText()) {
      previous = text;
      await page.waitForTimeout(1200);
    }
    await page.waitForTimeout(3000);
  });
} catch (error) {
  console.log("STOPPED", error.message.slice(0, 500));
  process.exitCode = 1;
} finally {
  await browser.close();
}
