import { test, expect } from "@playwright/test";

for (const width of [1440, 390, 320, 430, 600, 640, 768, 1024, 1280, 1920]) {
  test(`catalog at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("article")).toHaveCount(62);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ animations: "disabled", path: info.outputPath(`menu-${width}.png`) });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(await page.locator("article").evaluateAll(cards =>
      cards.every(card => card.scrollWidth <= card.clientWidth + 1))).toBe(true);
    await expect(page.getByRole("article").first().locator("img")).toHaveJSProperty("complete", true);
  });
}

test("search, category, saved items, sorting, scroll and order", async ({ page, context }, info) => {
  await page.setViewportSize({ width: 375, height: 785 });
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const cards = page.getByRole("article");
  await button("ژنانە").click();
  await expect(cards).toHaveCount(13);
  await page.getByRole("searchbox").fill("chanel");
  await expect(cards).toHaveCount(1);
  await button("زیادکردن بۆ دڵخوازەکان، کۆکۆ مادمۆزێل").click();
  await page.reload();
  await button("دڵخوازەکان").click();
  await expect(cards).toHaveCount(1);
  await button("هەموو عەترەکان").click();
  await page.getByRole("combobox").selectOption("1");
  await expect(cards.first()).toContainText("35,000");
  await cards.last().scrollIntoViewIfNeeded();
  await button("گەڕانەوە بۆ سەرەوە").click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.getByRole("searchbox").fill("سۆڤاژ");
  await button("وردەکاریی دیۆر سۆڤاژ").click();
  await page.getByRole("dialog").getByText("داواکردن").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(cards.first()).toContainText("١ دانەت داوا کردووە");
  await button("سەبەتەی کڕین، 1").click();
  await button("زیادکردن").click();
  await expect(page.locator(".order-end")).toContainText("250,000");
  await button("زیادکردنی عەترێکی تر").click();
  await page.getByRole("searchbox").fill("Libre");
  await button("داواکردن").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button("سەبەتەی کڕین، 3").click();
  await expect(page.locator(".order-end")).toContainText("385,000");
  await page.screenshot({ path: info.outputPath("basket.png"), animations: "disabled" });
  await page.getByLabel("ناوی تەواو").fill("کڕیاری تاقیکردنەوە");
  await page.getByLabel("ناونیشانی گەیاندن").fill("سلێمانی");
  await page.getByLabel(/تێبینی/).fill("دواتر");
  const customer = page.getByLabel("ژمارەی تەلەفۆن");
  await customer.fill("123");
  await button("ناردنی داواکاری بە واتساپ").click();
  await expect(customer).toHaveAttribute("required", "");
  expect(await customer.evaluate(input => (input as HTMLInputElement).validity.customError)).toBe(true);
  await customer.fill("٠٧٧١٢٣٤٥٦٧٨");
  // Intercept the draft locally. No WhatsApp connection or message.
  await context.route("https://wa.me/**", route => route.fulfill({ body: "Draft" }));
  const draft = context.waitForEvent("request", request => request.url().startsWith("https://wa.me/"));
  await button("ناردنی داواکاری بە واتساپ").click();
  const url = new URL((await draft).url());
  expect(url.pathname).toMatch(/^\/\d{8,15}$/);
  const message = url.searchParams.get("text");
  expect(message).toContain("ژمارەی تەلەفۆن: 07712345678");
  for (const part of ["دیۆر سۆڤاژ", "× 2", "لیبر", "385,000", "سلێمانی", "دواتر"]) expect(message).toContain(part);
  await button("سڕینەوەی لیبر").click();
  await button("کەمکردنەوە").click();
  await expect(page.locator(".order-end")).toContainText("125,000");
});

test("protected dashboard and persistent catalog", async ({ page, request }, info) => {
  const rejected = await request.post("/api/admin", {
    headers: { "X-Per-Hama": "dashboard" }, multipart: { action: "category", name: "Test" },
  });
  expect(rejected.status()).toBe(401);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/admin");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await page.getByLabel("ناوی بەکارهێنەر").fill("tester");
  await page.getByLabel("وشەی نهێنی").fill(process.env.E2E_PASSWORD!);
  await button("چوونەژوورەوە").click();
  await button("زیادکردنی بەش").click();
  await page.getByLabel("ناوی بەش").fill("تاقیکردنەوە");
  await button("پاشەکەوتکردن").click();
  await button("زیادکردنی عەتر").click();
  await page.locator('input[type="file"]').setInputFiles("public/perfumes/coco.webp");
  await page.getByLabel("ناوی عەتر").fill("عەتری نموونە");
  await page.getByLabel("نرخ بە دیناری عێراقی").fill("١٢٣٤٥");
  await page.getByRole("combobox").selectOption({ label: "تاقیکردنەوە" });
  await page.screenshot({ path: info.outputPath("editor.png"), animations: "disabled" });
  await button("پاشەکەوتکردن").click();
  await expect(page.getByRole("article").first()).toContainText("12,345");
  await page.reload();
  await expect(page.getByRole("article").first()).toContainText("عەتری نموونە");
  await page.getByRole("article").first().getByText("دەستکاری").click();
  await page.getByLabel("نرخ بە دیناری عێراقی").fill("34567");
  await button("پاشەکەوتکردن").click();
  await expect(page.getByRole("article").first()).toContainText("34,567");
  await page.getByRole("button", { name: /واتساپ/ }).click();
  await page.locator("input[type=tel]").fill("07500000000");
  await button("پاشەکەوتکردن").click();
  await expect(page.getByRole("button", { name: /واتساپ/ })).toContainText("07500000000");
  await page.getByText("بینینی مینیو").click();
  const first = page.getByRole("article").first();
  await expect(first).toContainText("عەتری نموونە");
  await expect(first.locator("img")).toHaveAttribute("src", /^\/photos\//);
  await expect.poll(() => first.locator("img").evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await button("پەیوەندی").click();
  await expect(page.locator(".socials a svg")).toHaveCount(4);
  await page.getByRole("dialog").screenshot({ path: test.info().outputPath("contact.png"), animations: "disabled" });
  await expect(page.getByRole("link", { name: /واتساپ/ })).toHaveAttribute("href", "https://wa.me/9647500000000");
  await page.goto("/admin");
  await button("سڕینەوەی عەتری نموونە").click();
  await button("سڕینەوە").click();
  await expect(page.getByRole("article")).toHaveCount(62);
  await button("تاقیکردنەوە").click();
  await button("سڕینەوەی بەش").click();
  await button("سڕینەوە").click();
  await expect(button("تاقیکردنەوە")).toHaveCount(0);
  await button("چوونەدەرەوە").click();
  await expect(button("چوونەژوورەوە")).toBeVisible();
});

test("cards enter on load and scroll, respecting reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const items = page.getByRole("article");
  await expect(items.first()).toHaveCSS("animation-name", "card-arrival");
  await expect(items.last()).toHaveCSS("animation-name", "none");
  await items.last().scrollIntoViewIfNeeded();
  await expect(items.last()).toHaveCSS("animation-name", "card-arrival");
  await expect(items.last()).toHaveCSS("opacity", "1");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(items.last()).toHaveCSS("animation-name", "none");
});
