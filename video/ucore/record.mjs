// Records the μcore demo: a notebook where a plain cell runs on the host and %%ucore cells run on an emulated ESP32.
// Needs, on the same machine: ~/ucoredemo/qemu-ucore.sh (firmware with its serial port on TCP 5555) and
// ~/ucoredemo/lab.sh (JupyterLab on port 8890, ucore kernel set to UCORE_TRANSPORT=tcp), with nb/demo.ipynb reset
// from nb/demo.clean.ipynb.
//   ./run.sh node ucore/record.mjs
import { chromium } from "playwright";
import { addCursor, click, record as recordTo, waitFast } from "../lib/recorder.mjs";

const NOTEBOOK = "http://127.0.0.1:8890/lab/tree/demo.ipynb?reset";
const record = (page, scene, action) => recordTo(page, `ucore/frames/${scene}`, action);

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
  page.setDefaultTimeout(60000);
  await page.goto(NOTEBOOK, { waitUntil: "load" });
  await page.locator(".jp-Notebook .jp-Cell").first().waitFor();
  await page.locator(".jp-Notebook-ExecutionIndicator[data-status=\"idle\"]").first().waitFor({ state: "attached", timeout: 90000 });
  await page.keyboard.press("Control+b");
  await page.waitForTimeout(1500);
  await addCursor(page);

  const cells = page.locator(".jp-Notebook .jp-CodeCell");
  const runCell = async (i, hold) => {
    await click(page, cells.nth(i).locator(".jp-InputArea-editor"));
    await page.waitForTimeout(500);
    await page.keyboard.press("Shift+Enter");
    // The prompt shows [*] while the cell runs and its execution count once it finishes.
    await waitFast(() => cells.nth(i).locator(".jp-InputPrompt", { hasText: /\[\d+\]/ }).waitFor({ timeout: 90000 }));
    await page.waitForTimeout(hold);
  };

  await record(page, "uc-host", async () => {
    await page.waitForTimeout(900);
    await runCell(0, 1800);
  });

  await record(page, "uc-device", async () => {
    await runCell(1, 2200);
  });

  await record(page, "uc-stream", async () => {
    await click(page, cells.nth(2).locator(".jp-InputArea-editor"));
    await page.waitForTimeout(500);
    await page.keyboard.press("Shift+Enter");
    // Played at real speed so the ticks stream in as the chip prints them.
    await cells.nth(2).locator(".jp-InputPrompt", { hasText: /\[\d+\]/ }).waitFor({ timeout: 90000 });
    await page.waitForTimeout(2000);
  });
} catch (error) {
  console.log("STOPPED", error.message.slice(0, 500));
  process.exitCode = 1;
} finally {
  await browser.close();
}
