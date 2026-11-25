// Structural smoke test for the stage assessment page (MCQ.html).
// Like the lesson-page specs, this asserts invariants only: MCQ.html is
// replaced on each stage completion, so its question content is never tested.
import { expect, test } from "@playwright/test";

test("assessment page gates incomplete submits and grades once answered", async ({
  page,
}) => {
  await page.goto("/MCQ.html");
  await expect(page.locator("#submit-btn")).toBeVisible();
  await expect(page.locator('a[href="/index.html"]')).toBeVisible();
  await expect(page.locator('a[href="/disposable.html"]')).toBeVisible();

  await page.click("#submit-btn");
  await expect(page.locator("#warning-msg")).toBeVisible();

  const groups = page.locator(".options-group");
  const count = await groups.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    await groups.nth(i).locator("input[type='radio']").first().check();
  }

  await page.click("#submit-btn");
  await expect(page.locator("#score-banner")).toBeVisible();
});
