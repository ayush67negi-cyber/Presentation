import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { chromium as playwrightChromium } from "@playwright/test";
import sparticuz, { inflate, setupLambdaEnvironment } from "@sparticuz/chromium";

const baseURL = process.env.CAPTURE_BASE_URL || "http://127.0.0.1:3000";
const views = [
  ["01-hero-preloader", "/?capture=preloader"],
  ["02-loading-ring", "/?capture=loading"],
  ["03-chamber-hud", "/?capture=hud&chamber=1"],
  ["04-film-vs-reality", "/?capture=comparison&chamber=2"],
  ["05-bibliography", "/?capture=bibliography&chamber=5"],
  ["06-presenter-notes", "/?capture=notes&chamber=3"],
];

await mkdir("design/captures", { recursive: true });
const bundledLib = join(tmpdir(), "al2023", "lib");
if (!existsSync(bundledLib)) {
  await inflate(new URL("../node_modules/@sparticuz/chromium/bin/al2023.tar.br", import.meta.url).pathname);
}
setupLambdaEnvironment(bundledLib);
const executablePath = await sparticuz.executablePath();
const browser = await playwrightChromium.launch({
  executablePath,
  args: sparticuz.args,
  headless: true,
});
const report = [];
const only = process.env.CAPTURE_ONLY;
for (const [name, path] of views.filter(([name]) => !only || name.includes(only))) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  const started = Date.now();
  try {
    await page.goto(`${baseURL}${path}`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForSelector('html[data-capture-ready="true"]', { state: "attached", timeout: 45000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `design/captures/${name}.png`, fullPage: false, animations: "disabled", timeout: 90000 });
    const state = await page.evaluate(() => ({
      source: document.documentElement.dataset.contentSource,
      sceneReady: document.documentElement.dataset.sceneReady,
      title: document.title,
      canvas: Boolean(document.querySelector("canvas")),
    }));
    report.push({ name, path, durationMs: Date.now() - started, ...state, errors });
    console.log(`${name}: captured in ${Date.now() - started}ms (${errors.length} errors)`);
  } catch (error) {
    await page.screenshot({ path: `design/captures/${name}-failed.png`, fullPage: false }).catch(() => {});
    report.push({ name, path, durationMs: Date.now() - started, errors: [...errors, String(error)] });
    console.error(`${name}: FAILED`, error);
  }
  await page.close();
}
await browser.close();
await writeFile("design/captures/report.json", JSON.stringify(report, null, 2));
if (report.some((item) => item.errors.length)) process.exitCode = 1;
