// Opens Chowdeck in a visible browser for you to log in, then saves the session for the recorder.
// Run it on a desktop, from video/: node kanta/chowdeck-login.mjs  (then copy .secrets/ to where you record)
import { chromium } from "playwright";
import { chmodSync, mkdirSync } from "node:fs";

const FILE = ".secrets/chowdeck-state.json";
mkdirSync(".secrets", { recursive: true, mode: 0o700 });
const browser = await chromium.launch({ headless: false });
const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
const page = await context.newPage();
await page.goto("https://app.chowdeck.com/");
console.log("Log in to Chowdeck in the window that opened.");
// Signed in once Chowdeck sets its login cookie, whichever page you are on.
const deadline = Date.now() + 15 * 60 * 1000;
while (!(await context.cookies("https://app.chowdeck.com")).some((c) => c.name === "MIRA_USER")) {
  if (Date.now() > deadline) throw new Error("No login within 15 minutes.");
  await page.waitForTimeout(2000);
}
// The dashboard writes the rest of its session to local storage as it loads.
await page.waitForTimeout(5000);
await context.storageState({ path: FILE, indexedDB: true });
chmodSync(FILE, 0o600);
console.log("Signed in; session saved to", FILE);
await browser.close();
