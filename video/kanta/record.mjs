// Records the Kanta demo: a change made in Kanta's agent, then Chowdeck showing it. One clip per scene.
// Usage, from video/: ./run.sh node kanta/record.mjs export link price soldout restore
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { addCursor, click, moveTo, record as recordTo, waitFast } from "../lib/recorder.mjs";

const KANTA = "https://kanta.tooling.com.ng/shops/test-shop";
const CHOWDECK = "https://app.chowdeck.com/dashboard/products";
const FRAMES = "kanta/frames";
// Chowdeck's export holds the real store's menu, so it stays with the frames, out of git.
const EXPORT = "kanta/frames/chowdeck-menu.csv";

const browser = await chromium.launch();
const options = { viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2, acceptDownloads: true };
const chowdeck = await (await browser.newContext({ ...options, storageState: ".secrets/chowdeck-state.json" })).newPage();
const kantaContext = await browser.newContext(options);
await kantaContext.addCookies([{ name: "sid", value: readFileSync(".secrets/kanta-session", "utf8").trim(), url: "https://kanta.tooling.com.ng" }]);
const kanta = await kantaContext.newPage();
for (const page of [chowdeck, kanta]) page.setDefaultTimeout(30000);

const record = (page, scene, action) => recordTo(page, `${FRAMES}/${scene}`, action);

// ---- Kanta ----

async function idle(page) {
  await page.waitForTimeout(2500);
  await page.waitForFunction(() => !document.querySelector("[role=status]"), null, { timeout: 150000 }).catch(() => {});
  await page.waitForTimeout(600);
}

async function openAgent() {
  await kanta.goto(KANTA + "/agent");
  await kanta.getByLabel("Message the agent").waitFor();
  await addCursor(kanta);
}

/** Asks the agent for a change and confirms the card it proposes. */
async function askAndConfirm(request, file) {
  const box = kanta.getByLabel("Message the agent");
  if (file) {
    await kanta.getByLabel("Picture or spreadsheet", { exact: true }).setInputFiles(file);
    await kanta.getByText(/\d+ rows/).first().waitFor();
    await kanta.waitForTimeout(500);
  }
  await click(kanta, box);
  await kanta.keyboard.type(request, { delay: 32 });
  await kanta.waitForTimeout(300);
  await kanta.keyboard.press("Enter");
  await waitFast(async () => {
    await kanta.getByRole("region", { name: "Proposed changes" }).last().waitFor({ timeout: 150000 });
    await idle(kanta);
  });
  const confirm = kanta.getByRole("button", { name: "Confirm" }).last();
  await confirm.scrollIntoViewIfNeeded();
  await kanta.waitForTimeout(500);
  await click(kanta, confirm);
  await kanta.getByText("Saved").last().waitFor({ timeout: 60000 });
  await kanta.waitForTimeout(1500);
}

// ---- Chowdeck ----

/** A product's row: the innermost block holding its name and its In Stock switch. */
const row = (name) => chowdeck.locator("div").filter({ hasText: name }).filter({ has: chowdeck.locator("label.switch") }).last();
const stockSwitch = (name) => row(name).locator("label.switch");

async function openProducts() {
  await chowdeck.goto(CHOWDECK, { waitUntil: "networkidle" }).catch(() => {});
  await row("Beef suya").waitFor();
  await addCursor(chowdeck);
}

/** Reloads the product list until it shows what was changed in Kanta, off camera. */
async function waitForChowdeck(check, what) {
  const deadline = Date.now() + 4 * 60 * 1000;
  for (;;) {
    await chowdeck.goto(CHOWDECK, { waitUntil: "networkidle" }).catch(() => {});
    await row("Beef suya").waitFor().catch(() => {});
    if (await check()) return console.log("chowdeck shows", what);
    if (Date.now() > deadline) throw new Error(`Chowdeck never showed ${what}`);
    await chowdeck.waitForTimeout(8000);
  }
}
const inStock = (name) => stockSwitch(name).locator("input[type=checkbox]").isChecked().catch(() => false);
const price = async (name) => (await row(name).innerText()).replace(/\s+/g, " ");

// ---- The scenes ----

const steps = {
  async export() {
    await openProducts();
    const download = chowdeck.waitForEvent("download", { timeout: 8 * 60 * 1000 });
    await record(chowdeck, "chow-export", async () => {
      await chowdeck.waitForTimeout(900);
      await click(chowdeck, chowdeck.getByRole("button", { name: "Export items" }));
      await chowdeck.waitForTimeout(900);
      const standard = chowdeck.getByText(/^Default/).first();
      if (await standard.count()) await click(chowdeck, standard);
      await chowdeck.waitForTimeout(400);
      await click(chowdeck, chowdeck.getByRole("button", { name: "Export", exact: true }).last());
      await chowdeck.waitForTimeout(1800);
    });
    console.log("waiting for Chowdeck's file");
    await (await download).saveAs(EXPORT);
    console.log("export saved:", readFileSync(EXPORT, "utf8").trim().split(/\r?\n/).length - 1, "rows");
  },

  async link() {
    await openAgent();
    await record(kanta, "kanta-link", () =>
      askAndConfirm("Link these to my Chowdeck items and set 20 in stock for each", EXPORT),
    );
    await waitForChowdeck(() => inStock("Beef suya"), "the items in stock");
    await record(chowdeck, "chow-instock", async () => {
      await addCursor(chowdeck);
      await chowdeck.waitForTimeout(700);
      await moveTo(chowdeck, stockSwitch("Beef suya"));
      await chowdeck.waitForTimeout(700);
      await moveTo(chowdeck, stockSwitch("Jollof rice and chicken"));
      await chowdeck.waitForTimeout(1500);
    });
  },

  async price() {
    await openAgent();
    await record(kanta, "kanta-price", () => askAndConfirm("Change the price of Beef suya to ₦23,500"));
    await waitForChowdeck(async () => (await price("Beef suya")).includes("23,500"), "the new price");
    await record(chowdeck, "chow-price", async () => {
      await addCursor(chowdeck);
      await chowdeck.waitForTimeout(700);
      await moveTo(chowdeck, row("Beef suya").getByText(/23,500/));
      await chowdeck.waitForTimeout(2000);
    });
  },

  async soldout() {
    await openAgent();
    await record(kanta, "kanta-soldout", () => askAndConfirm("Jollof rice and chicken is sold out, set its stock to 0"));
    await waitForChowdeck(async () => !(await inStock("Jollof rice and chicken")), "Jollof sold out");
    await record(chowdeck, "chow-soldout", async () => {
      await addCursor(chowdeck);
      await chowdeck.waitForTimeout(700);
      await moveTo(chowdeck, stockSwitch("Jollof rice and chicken"));
      await chowdeck.waitForTimeout(2000);
    });
  },

  async restore() {
    await openAgent();
    await askAndConfirm("Set the price of Beef suya to ₦21,000, and set the stock of Jollof rice and chicken to 20");
    await waitForChowdeck(async () => (await price("Beef suya")).includes("21,000") && (await inStock("Jollof rice and chicken")), "the values restored");
  },
};

try {
  for (const name of process.argv.slice(2)) {
    console.log("== step", name);
    await steps[name]();
  }
} catch (error) {
  console.log("STOPPED", error.message.slice(0, 500));
  await chowdeck.screenshot({ path: "kanta/frames/error-chowdeck.png" }).catch(() => {});
  await kanta.screenshot({ path: "kanta/frames/error-kanta.png" }).catch(() => {});
}
await browser.close();
