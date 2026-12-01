import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
});

test("unlocked logbook does not intercept workbench taps across screen sizes", async ({
  page,
}) => {
  await page.locator("#desk").click();
  await page.locator("#passage").fill("Unlock the notebook too");
  await page.locator("#save").click();
  await expect(page.locator("#save")).toHaveText("Saved ✓");
  await page.locator("#close-editor").click();
  await page.locator("#workbench").click();
  await page.locator("#log-text").fill("Unlock the logbook");
  await page.locator("#log-save").click();
  await expect(page.locator("#log-save")).toHaveText("Saved ✓");
  await page.locator("#log-close").click();
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [320, 568],
    [390, 320],
    [390, 844],
    [600, 844],
    [760, 844],
    [761, 240],
    [761, 844],
    [800, 380],
    [920, 844],
    [1280, 240],
    [1280, 844],
  ]) {
    await page.setViewportSize({ width, height });
    const book = await page.locator("#logbook").boundingBox();
    const bench = await page.locator("#workbench").boundingBox();
    expect(book.width).toBeGreaterThanOrEqual(44);
    expect(book.height).toBeGreaterThanOrEqual(44);
    for (const selector of ["#workbench", ".board", "#desk", "#notebook"]) {
      const control = page.locator(selector);
      if (!(await control.isVisible())) continue;
      const target = await control.boundingBox();
      expect(
        book.x + book.width <= target.x ||
          target.x + target.width <= book.x ||
          book.y + book.height <= target.y ||
          target.y + target.height <= book.y,
        `${selector} overlap at ${width}×${height}`,
      ).toBe(true);
    }
    // The Board is intentionally aria-disabled; test a physical tap, not
    // Playwright’s enabled-control actionability requirement.
    await page.locator(".board").scrollIntoViewIfNeeded();
    const board = await page.locator(".board").boundingBox();
    const tap = { x: board.x + board.width - 2, y: board.y + board.height - 2 };
    expect(tap.x).toBeGreaterThanOrEqual(0);
    expect(tap.x).toBeLessThan(width);
    expect(tap.y).toBeGreaterThanOrEqual(0);
    expect(tap.y).toBeLessThan(height);
    await page.mouse.click(tap.x, tap.y);
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await page
      .locator("#workbench")
      .click({ position: { x: bench.width / 2, y: 2 } });
    await expect(page.locator("#log-editor")).toBeVisible();
    await expect(page.locator("#log-library")).toBeHidden();
    await page.locator("#log-close").click();
    await page.locator("#logbook").click();
    await expect(page.locator("#log-library")).toBeVisible();
    await page.locator("#log-library-close").click();
  }
});
