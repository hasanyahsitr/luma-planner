import { test, expect, type Page } from "@playwright/test";
import { pathToFileURL } from "node:url";
const button = (p: Page, name: string | RegExp) =>
  p.getByRole("button", { name, exact: typeof name === "string" });
const local = pathToFileURL("release/Luma.html").href;
test("portable file, habit, hydration and offline persistence", async ({
  page: p,
  context,
}) => {
  await context.setOffline(true);
  await p.goto(local);
  await button(p, /^Kitap oku/).click();
  for (let i = 0; i < 8; i++) await button(p, "Bir bardak ekle").click();
  await p.reload();
  await expect(button(p, "Günün ışıkları 2 / 5")).toBeVisible();
  await button(p, "Bir bardak çıkar").click();
  await expect(button(p, "Günün ışıkları 1 / 5")).toBeVisible();
});
test("quick task, focus, filters, calendar and completion", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.getByLabel("Hızlı görev").fill("Koşu 10dk #kolay !");
  await button(p, "Hızlı ekle").click();
  await button(p, "Vaktime göre").click();
  await p
    .getByRole("dialog")
    .getByRole("button", { name: "Odaklan · Koşu" })
    .click();
  await expect(p.getByRole("dialog")).toContainText("Koşu");
  await p.keyboard.press("Escape");
  await button(p, "Takvim").click();
  await expect(p.getByRole("checkbox", { name: "Koşu" })).toBeVisible();
  await p.getByRole("checkbox", { name: "Koşu" }).click();
  await p.reload();
  await expect(button(p, "Duraklat")).toBeVisible();
  await expect(p.getByRole("checkbox", { name: "Koşu" })).toBeChecked();
  await button(p, "Görev ekle").click();
  await p.getByPlaceholder("Ne yapmak istiyorsun?").fill("Süt al");
  await button(p, "Kaydet").click();
  await expect(p.getByRole("checkbox", { name: "Süt al" })).toBeVisible();
});
test("local backup round trip, theme and journal", async ({ page: p }) => {
  await p.goto("/");
  await button(p, "Manzara seç").click();
  await button(p, "Koi göleti").click();
  await p.keyboard.press("Escape");
  await button(p, /Uyku ekle/).click();
  await p.getByRole("textbox").last().fill("Merhaba");
  await button(p, "Kaydet").click();
  await button(p, "Ayarlar").click();
  const dl = p.waitForEvent("download");
  await button(p, "Yedek indir").click();
  const file = await (await dl).path();
  await button(p, "Kış köyü").click();
  p.once("dialog", (dialog) => dialog.accept());
  await p.locator("input[type=file]").setInputFiles(file);
  await expect(p.locator(".hero.theme1")).toBeVisible();
  await button(p, "Günlük").click();
  await expect(p.getByText("Merhaba", { exact: true })).toBeVisible();
});
test("PWA reopens offline", async ({ page: p, context }) => {
  await p.goto("/");
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await p.reload();
  await expect(button(p, "Alışkanlık ekle")).toBeVisible();
});
test("mobile navigation, themes, forms, no page overflow", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 360, height: 760 });
  await p.goto("/");
  await expect(p.locator(".brand:visible")).toHaveCount(1);
  for (const name of [
    "Alışkanlıklar",
    "Kitaplık",
    "Günlük",
    "Hedefler",
    "Bütçe",
    "Takvim",
    "Görevler",
    "İstatistikler",
    "Ayarlar",
    "Bugün",
  ]) {
    await button(p, "Menüyü aç").click();
    await button(p, name).click();
    await expect(p.locator("main")).toBeVisible();
    expect(
      await p.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(360);
  }
  await button(p, "Alışkanlık ekle").click();
  await p.getByRole("textbox", { name: "Alışkanlık" }).fill("Çizim");
  await button(p, "Kaydet").click();
  await expect(button(p, /^Çizim/)).toBeVisible();
});

test("budget, book, goal and day plan round trip", async ({ page: p }) => {
  await p.goto("/");
  await button(p, "Bütçe").click();
  await button(p, "İşlem ekle").click();
  await p.getByLabel("Açıklama").fill("Kahve");
  await p.getByLabel("Tutar (₺)").fill("120.30");
  await button(p, "Kaydet").click();
  await expect(p.getByText("Kahve")).toBeVisible();
  await button(p, "Kitaplık").click();
  await button(p, "Kitap ekle").click();
  await p.getByLabel("Kitap adı").fill("Şiir");
  await p.getByLabel("Toplam sayfa").fill("88");
  await p.getByLabel("Okunan sayfa").fill("88");
  await button(p, "Kaydet").click();
  await expect(p.getByText("1 bitti")).toBeVisible();
  await button(p, "Hedefler").click();
  await button(p, "Hedef ekle").click();
  await p
    .getByRole("dialog")
    .getByLabel("Hedef", { exact: true })
    .fill("Yolculuk");
  await p.locator("input[type=file]").setInputFiles("dist/icon-192.png");
  await expect(p.locator(".preview")).toBeVisible();
  await button(p, "Kaydet").click();
  await expect(p.locator(".goal img")).toBeVisible();
  await button(p, "Bugün").click();
  await p.getByLabel("Hızlı görev").fill("Gitar 25dk");
  await button(p, "Hızlı ekle").click();
  await button(p, "Takvim").click();
  await button(p, "Boşluklara yerleştir").click();
  await p.getByLabel("Başlangıç").fill("12:00");
  await p.getByLabel("Bitiş").fill("15:00");
  await button(p, "Planı uygula").click();
  await expect(p.getByText("12:00 · 25 dk")).toBeVisible();
});
test("theme, mobile focus and keyboard support", async ({ page: p }) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto("/");
  await button(p, "Manzara seç").click();
  await button(p, "Mercan resifi").click();
  await p.keyboard.press("Escape");
  await button(p, /^Kitap oku/).focus();
  await p.keyboard.press("Space");
  await expect(button(p, "Günün ışıkları 1 / 5")).toBeVisible();
  await button(p, "25:00").click();
  await button(p, "5 dk").click();
  await button(p, "Başlat").click();
  await expect(button(p, "Duraklat")).toBeVisible();
});

test("ornaments sync both ways, water activates last star and undo works", async ({
  page: p,
}) => {
  await p.goto("/");
  const book = button(p, "Süs · Kitap oku");
  await book.focus();
  await p.keyboard.press("Enter");
  await expect(button(p, /^Kitap oku/)).toHaveAttribute("aria-pressed", "true");
  await button(p, /^Kitap oku/).click();
  await expect(book).toHaveAttribute("aria-pressed", "false");
  for (const name of ["Kitap oku", "Yürüyüş", "Meditasyon", "Günlük yaz"])
    await button(p, "Süs · " + name).click();
  const water = button(p, "Süs · Su hedefi");
  await water.click();
  for (let n = 0; n < 8; n++) await button(p, "Bardak artır").click();
  await p.keyboard.press("Escape");
  await expect(p.locator(".hero.lit .treestar")).toBeVisible();
  await button(p, "Bir bardak çıkar").click();
  await expect(p.locator(".hero.lit")).toHaveCount(0);
  await button(p, "İstatistikler").click();
  await expect(p.locator(".details")).toContainText(
    "4 / 4 alışkanlık tamamlandı",
  );
  await expect(p.locator(".weeks button[aria-pressed=true]")).toHaveAttribute(
    "data-level",
    "4",
  );
});
test("village follows the clock, preserves choice offline and works with 8+ lights", async ({
  page: p,
  context,
}) => {
  await p.setViewportSize({ width: 360, height: 800 });
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.clock.setFixedTime(new Date("2026-12-23T12:00:00"));
  await p.goto(local);
  await expect(p.locator(".scene.day")).toBeVisible();
  await button(p, "Köyün saati").click();
  await button(p, "Gün batımı").click();
  await context.setOffline(true);
  await p.reload();
  await expect(p.locator(".scene.dusk")).toBeVisible();
  for (let i = 0; i < 4; i++) {
    await button(p, "Alışkanlık ekle").click();
    await p.getByRole("textbox", { name: "Alışkanlık" }).fill("Gitar " + i);
    await button(p, "Kaydet").click();
  }
  await button(p, "Sonraki süsler").click();
  await button(p, "Süs · Gitar 3").click();
  await expect(button(p, "Günün ışıkları 1 / 9")).toBeVisible();
  await button(p, "Köyün saati").click();
  await button(p, "Otomatik").click();
  await expect(p.locator(".scene.day")).toBeVisible();
  await expect(p.locator(".swing").first()).toHaveCSS("animation-name", "none");
  expect(await p.evaluate(() => document.body.scrollWidth)).toBe(360);
});
