import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { worstContrast } from "./contrast";

test("no serious accessibility problems, with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-still", "");
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
});

test("reduced motion shows everything, open and still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#phone").getByText("Scroll, drag or press.")).toBeVisible();
  await expect(page.locator("canvas:not(.rf-venom-ink, .rf-reader-fold)")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Glass that bends light." })).toHaveCSS("opacity", "1");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the content can be read", async ({ page }) => {
    await page.goto("/");
    for (const text of ["Glass that bends light.", "Write the page in plain HTML", "Orchard", "Words arrive with a spring", "The text is always HTML."]) await expect(page.getByText(text).first()).toBeVisible({ timeout: 8000 });
  });
});

test("nothing overflows sideways and nothing logs an error", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // Firefox reports page transitions it skips in a hidden window. The page itself is fine.
  page.on("console", (m) => m.type() === "error" && !m.text().includes("Skipped ViewTransition") && errors.push(m.text()));
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${width}px`).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test("text on every glass keeps 4.5:1", async ({ page }) => {
  await page.goto("/#glass");
  await page.mouse.move(5, 300);
  await page.waitForTimeout(1500);
  for (const part of ["h3", "p"]) for (const item of await page.locator(`#glass .rf-glass ${part}`).all()) {
    await item.scrollIntoViewIfNeeded();
    expect(await worstContrast(page, item)).toBeGreaterThanOrEqual(4.5);
  }
});

test("the menu opens, goes to a section and hands over the focus", async ({ page }) => {
  await page.goto("/");
  await page.locator(".rf-pill-current").click();
  await page.locator(".rf-pill-panel").getByRole("link", { name: "Quotes" }).click();
  await expect(page.locator("#quotes")).toBeFocused();
  await expect(page.locator(".rf-pill-current")).toContainText("Quotes", { timeout: 8000 });
  await expect(page.locator(".rf-pill-panel")).toBeHidden();
});

test("the grid filters, keeps the address and reorders with the keyboard", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("[data-card]:visible");
  await page.locator("#grid").getByRole("button", { name: "Code" }).click();
  await expect(page).toHaveURL(/filter=code/);
  await expect(cards).toHaveCount(4);
  const grip = page.getByRole("button", { name: "Move Atlas" });
  await grip.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#grid [role=status]")).toHaveText("Atlas: 2/4");
  await expect(grip).toBeFocused();
  await page.reload();
  await expect(cards).toHaveCount(4);
});

test("the form explains errors, keeps the text on failure and confirms only when accepted", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Write a message" }).click();
  const form = page.getByRole("dialog", { name: "New message" });
  await form.getByRole("button", { name: "Send" }).click();
  await expect(form.getByLabel("From")).toBeFocused();
  await expect(form.getByText("Required").first()).toBeVisible();
  await form.getByLabel("From").fill("ana@example.test");
  await form.getByLabel("Name").fill("Ana");
  await form.getByLabel("Subject").fill("fail");
  await form.getByLabel("Message").fill("Hello");
  await form.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "not sent" })).toBeVisible();
  await expect(form.getByLabel("Message")).toHaveValue("Hello");
  await form.getByLabel("Subject").fill("fine");
  await page.getByRole("button", { name: "Dismiss" }).click();
  await form.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("dialog").getByRole("status")).toContainText("Refracta");
  await page.getByRole("button", { name: "Done" }).click({ timeout: 8000 });
  await expect(page.locator(".rf-mail")).toBeHidden();
});

test("pausing motion stops it and is remembered", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pause motion" }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-still", "");
  await page.reload();
  await expect(page.getByRole("button", { name: "Resume motion" }).first()).toBeVisible();
});
