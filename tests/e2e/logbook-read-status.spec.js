import { test, expect } from "@playwright/test";

const text =
  "  Keep this synthetic progress\n<script>literal words</script>\n  ";
const key = "side-quest-studio.logbook.v1";
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
});

for (const existing of [false, true]) {
  test(`post-save read error remains visible and announced (${existing ? "edit" : "first save"})`, async ({
    page,
  }) => {
    await page.locator("#workbench").click();
    if (existing) {
      await page.locator("#log-text").fill("Earlier progress");
      await page.locator("#log-save").click();
      await expect(page.locator("#log-save")).toHaveText("Saved ✓");
    }
    await page.locator("#log-project").fill("<b>Project</b>");
    await page.locator("#log-next").fill("  Next step\n# literal  ");
    await page.locator("#log-text").fill(text);
    await page.evaluate((key) => {
      const get = Storage.prototype.getItem;
      const set = Storage.prototype.setItem;
      let written = false;
      window.logEvents = [];
      Storage.prototype.setItem = function (name, value) {
        set.call(this, name, value);
        if (this === localStorage && name === key) {
          written = true;
          window.logEvents.push("write-completed");
        }
      };
      Storage.prototype.getItem = function (name) {
        if (this === localStorage && name === key) {
          window.logEvents.push(written ? "read-failed" : "read-before-write");
          if (written) throw new Error("Injected post-save read failure");
        }
        return get.call(this, name);
      };
      window.readSavedLog = () => JSON.parse(get.call(localStorage, key));
      window.restoreLogReads = () => {
        Storage.prototype.getItem = get;
        Storage.prototype.setItem = set;
      };
    }, key);
    await page.locator("#log-save").click();
    await expect(page.locator("#log-save")).toBeEnabled();
    await expect(page.locator("#log-error")).toBeVisible();
    await expect(page.locator("#log-error")).toContainText("unavailable");
    await expect(page.locator("#status")).toContainText("unavailable");
    await expect(page.locator("#log-state")).toContainText(
      "Entry saved, but your logbook could not be refreshed.",
    );
    await expect(page.locator("#log-save")).toHaveText("Saved ✓");
    expect(await page.evaluate(() => window.logEvents)).toEqual([
      "read-before-write",
      "write-completed",
      "read-failed",
    ]);
    await expect(page.locator("#log-state")).not.toContainText(
      "beside the computer",
    );
    await expect(page.locator("#log-library")).toBeHidden();
    await expect(page.locator("#log-text")).toHaveValue(text);
    const saved = await page.evaluate(() => window.readSavedLog());
    expect(saved.entries).toHaveLength(1);
    expect(saved.entries[0].text).toBe(text);
    expect(saved.entries[0].project).toBe("<b>Project</b>");
    expect(saved.entries[0].next).toBe("  Next step\n# literal  ");
    const pendingDownload = page.waitForEvent("download");
    await page.locator("#log-draft").click();
    const download = await pendingDownload;
    const chunks = [];
    for await (const chunk of await download.createReadStream())
      chunks.push(chunk);
    expect(Buffer.concat(chunks).toString()).toContain(
      "    <script>literal words</script>",
    );
    expect(saved.entries[0].revision).toBe(existing ? 2 : 1);
    await page.locator("#log-save").click();
    expect(await page.evaluate(() => window.readSavedLog())).toEqual(saved);
    await expect(page.locator("#log-error")).toContainText("unavailable");
    await page.evaluate(() => window.restoreLogReads());
    await page.locator("#log-text").fill("Next progress");
    await page.locator("#log-save").click();
    await expect(page.locator("#log-error")).toBeEmpty();
    await expect(page.locator("#status")).toHaveText(
      "Entry saved in your logbook.",
    );
  });
}
