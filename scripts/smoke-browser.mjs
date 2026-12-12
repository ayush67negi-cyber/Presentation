import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { chromium } from "@playwright/test";
import sparticuz, { inflate, setupLambdaEnvironment } from "@sparticuz/chromium";

const baseURL = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3001";
const lib = join(tmpdir(), "al2023", "lib");
if (!existsSync(lib)) await inflate(new URL("../node_modules/@sparticuz/chromium/bin/al2023.tar.br", import.meta.url).pathname);
setupLambdaEnvironment(lib);
const browser = await chromium.launch({ executablePath: await sparticuz.executablePath(), args: sparticuz.args, headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const pageErrors = [];
page.on("pageerror", (error) => pageErrors.push(error.message));

try {
  await page.goto(`${baseURL}/?fallback=1`, { waitUntil: "networkidle" });
  assert.equal(await page.locator(".fallback-chapter").count(), 6);
  assert.equal(await page.locator(".fallback-hotspots details").count(), 12);
  assert.equal(await page.locator(".fallback-bibliography .bibliography-citation").count(), 32);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "mobile fallback overflows");
  console.log("PASS fallback: 6 chambers, 12 hotspots, 32 sources, mobile width");

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseURL}/?capture=bibliography&chamber=5`, { waitUntil: "domcontentloaded" });
  await page.locator('[data-testid="bibliography-search"]').waitFor({ timeout: 30000 });
  await page.locator('[data-testid="bibliography-search"]').fill("Barthold");
  await page.locator(".bibliography-count").filter({ hasText: "1 von 32" }).waitFor();
  await page.keyboard.press("Escape");
  await page.locator('[role="dialog"]').waitFor({ state: "detached" });
  await page.keyboard.press("f");
  await page.locator('[role="dialog"]').filter({ hasText: "Film vs. Realität" }).waitFor();
  await page.keyboard.press("Escape");
  await page.keyboard.press("n");
  await page.locator("text=Presenter Notes").first().waitFor();
  await page.keyboard.press("n");
  console.log("PASS deep links + B/F/N/Escape + bibliography search");

  const started = Date.now();
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  const enter = page.locator('[data-testid="enter-exhibition"]');
  await enter.waitFor({ timeout: 30000 });
  await page.waitForFunction(() => document.querySelector('[data-testid="enter-exhibition"]')?.tabIndex === 0, null, { timeout: 30000 });
  console.log(`PASS entrance ready in ${((Date.now() - started) / 1000).toFixed(1)}s (software WebGL)`);
  await enter.click();
  await page.locator(".hud-header.is-visible").waitFor();
  await page.keyboard.press("ArrowRight");
  await page.locator(".nav-chamber.is-active").filter({ hasText: "01" }).waitFor();
  await page.keyboard.press("b");
  await page.locator('[role="dialog"]').waitFor();
  const close = page.locator(".drawer-close");
  await close.focus();
  await page.keyboard.press("Shift+Tab");
  assert.equal(await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]'))), true, "focus escaped dialog");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => {
    const active = document.activeElement;
    return active && !active.closest('[aria-hidden="true"]') && (active.textContent?.includes("Quellen") || active.classList.contains("hud-brand"));
  }, null, { timeout: 3000 });
  console.log("PASS enter gate + arrow navigation + dialog focus trap/restore");
  assert.deepEqual(pageErrors, []);
  console.log("PASS zero uncaught browser exceptions");
} finally {
  await browser.close();
}
