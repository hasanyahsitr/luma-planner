import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { mkdirSync } from "node:fs";
mkdirSync("docs", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1440, height: 943 },
  locale: "tr-TR",
  reducedMotion: "reduce",
});
await page.clock.setFixedTime(new Date("2026-12-23T19:00:00"));
await page.goto(pathToFileURL("release/Luma.html").href);
const click = (name) => page.getByRole("button", { name }).click();
await click("Ayarlar");
await page.getByLabel("Adın").fill("Deniz");
await click("Kaydet");
await click("Bugün");
await click(/^Kitap oku/);
await click(/^Yürüyüş/);
await click(/^Meditasyon/);
await click(/^Harika/);
for (let i = 0; i < 5; i++) await click("Bir bardak ekle");
for (const title of [
  "Sunumu gözden geçir 15dk !",
  "Bitkileri sula 5dk #kolay",
]) {
  await page.getByLabel("Hızlı görev").fill(title);
  await click("Hızlı ekle");
}
await page.getByRole("checkbox", { name: "Bitkileri sula" }).click();
await page.mouse.move(0, 0);
await page.screenshot({ path: "docs/luma.png", fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: "release/mobile.png", fullPage: true });
await browser.close();
