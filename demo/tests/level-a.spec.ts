import { expect, test } from "@playwright/test";
import { worstContrast } from "./contrast";

const go = (page: import("@playwright/test").Page, id: string) => page.evaluate((x) => document.getElementById(x)!.scrollIntoView({ behavior: "instant" }), id);

test("every WebGPU piece draws, one at a time", async ({ page }) => {
  await page.goto("/");
  for (const [id, stage] of [["grid", ".rf-liquid-sky .rf-stage"], ["globe", ".rf-globe .rf-stage"], ["holo", ".rf-holo-foil .rf-stage"]] as const) {
    await go(page, id);
    if (id === "grid") await page.locator(".rf-liquid-grid").scrollIntoViewIfNeeded();
    await expect(page.locator(stage)).toHaveAttribute("data-drawn", "", { timeout: 15_000 });
    await expect(page.locator("[data-stage=active]")).toHaveCount(1);
  }
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await expect(page.locator(".rf-bars .rf-stage")).toHaveAttribute("data-drawn", "", { timeout: 15_000 });
  await expect(page.locator("html")).toHaveAttribute("data-level", "a");
});

test("shaders take their colours from the tokens", async ({ page }) => {
  await page.goto("/");
  await page.addStyleTag({ content: ":root { --rf-accent: #00a050; --rf-glow: #ffe000; }" });
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  const bars = page.locator(".rf-bars .rf-stage");
  await expect(bars).toHaveAttribute("data-drawn", "", { timeout: 15_000 });
  await page.waitForTimeout(800);
  const { default: sharp } = await import("sharp");
  const box = (await bars.boundingBox())!;
  const { data } = await sharp(await page.screenshot({ clip: { x: box.x + box.width / 2 - 20, y: box.y + box.height * 0.45, width: 40, height: 10 } })).removeAlpha().resize(1, 1).raw().toBuffer({ resolveWithObject: true });
  expect(data[1]!).toBeGreaterThan(data[2]! * 1.5);
});

test("choosing a group dives in and opens it; closing gives the globe back", async ({ page }) => {
  await page.goto("/");
  await go(page, "globe");
  await expect(page.locator(".rf-globe .rf-stage")).toHaveAttribute("data-drawn", "", { timeout: 15_000 });
  await page.locator("#globe").getByRole("button", { name: "Harbour" }).click();
  const sheet = page.getByRole("dialog", { name: "Harbour" });
  await expect(sheet).toBeVisible({ timeout: 10_000 });
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
});

test("the send wave runs and leaves", async ({ page }) => {
  await page.goto("/");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await page.getByRole("link", { name: "Write a message" }).click();
  await page.getByLabel("From").fill("ana@example.test");
  await page.getByLabel("Name", { exact: true }).fill("Ana");
  await page.getByLabel("Message", { exact: true }).fill("Hello");
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.locator(".rf-mail-wave")).toHaveCount(1);
  await expect(page.locator(".rf-mail-wave")).toHaveCount(0, { timeout: 8000 });
  await expect(page.getByRole("button", { name: "Done" })).toBeVisible();
});

test("text stays readable on refracted glass and on film", async ({ page }) => {
  await page.goto("/");
  await page.mouse.move(5, 300);
  await go(page, "glass");
  await expect(page.locator("#glass [data-refraction]")).toHaveCount(1, { timeout: 8000 });
  await page.waitForTimeout(800);
  expect(await worstContrast(page, page.locator("#glass [data-refraction] p"))).toBeGreaterThanOrEqual(4.5);
  await go(page, "holo");
  await expect(page.locator(".rf-holo-foil .rf-stage")).toHaveAttribute("data-drawn", "", { timeout: 15_000 });
  const box = (await page.locator(".rf-holo-card").first().boundingBox())!;
  for (const [x, y] of [[0.02, 0.02], [0.98, 0.98]] as const) {
    await page.mouse.move(box.x + box.width * x, box.y + box.height * y);
    await page.waitForTimeout(900);
    expect(await worstContrast(page, page.locator(".rf-holo-card p:last-child").first())).toBeGreaterThanOrEqual(4.5);
  }
});
