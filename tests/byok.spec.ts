import { test, expect } from "@playwright/test";
import { fakePdfBuffer, login, seedMockByok } from "./helpers";

test.describe("BYOK gate", () => {
  test("no key → AI features disabled and hint visible", async ({ page }) => {
    // No seedMockByok — localStorage.byok absent
    await login(page);

    // The upload form is allowed, but the "Use live AI" toggle is gated.
    await expect(
      page.getByText(/choose a provider and paste your api key/i),
    ).toBeVisible();

    await page.locator('input[type="file"]').setInputFiles({
      name: "nokey.pdf",
      mimeType: "application/pdf",
      buffer: fakePdfBuffer(512),
    });
    await page.getByRole("button", { name: /upload/i }).click();

    // It still works in mock fallback mode — but the detail page advertises mock
    const row = page.getByRole("row", { name: /nokey\.pdf/i }).first();
    await expect(row).toBeVisible({ timeout: 15_000 });
    await row.getByRole("link", { name: /view/i }).click();
    await expect(page.getByText(/mock summary/i)).toBeVisible();
  });

  test("key set → AI features available with mock provider returning deterministic output", async ({
    page,
  }) => {
    await seedMockByok(page);
    await login(page);

    // The hint is gone
    await expect(
      page.getByText(/choose a provider and paste your api key/i),
    ).toHaveCount(0);

    await page.locator('input[type="file"]').setInputFiles({
      name: "withkey.pdf",
      mimeType: "application/pdf",
      buffer: fakePdfBuffer(512),
    });
    await page.getByRole("button", { name: /upload/i }).click();

    const row = page.getByRole("row", { name: /withkey\.pdf/i }).first();
    await expect(row.getByText(/done/i)).toBeVisible({ timeout: 15_000 });
    await row.getByRole("link", { name: /view/i }).click();
    await expect(page.getByText(/key points/i)).toBeVisible();
  });

  test("settings page: provider dropdown drives model options", async ({ page }) => {
    await login(page);
    await page.goto("/settings");

    // Provider dropdown
    const provider = page.getByLabel(/provider/i);
    await expect(provider).toBeVisible();

    // Select OpenAI — model dropdown should show gpt-4o-mini
    await provider.selectOption("openai");
    await expect(page.getByLabel(/openai api key/i)).toBeVisible();
    await expect(page.getByLabel(/model/i)).toContainText(/gpt-4o-mini/i);

    // Select Google — label changes, models update
    await provider.selectOption("google");
    await expect(page.getByLabel(/google api key/i)).toBeVisible();
    await expect(page.getByLabel(/model/i)).toContainText(/gemini-2\.0-flash/i);

    // Save
    await page.getByLabel(/google api key/i).fill("test-key-xyz");
    await page.getByRole("button", { name: /^save$/i }).click();
    await expect(page.getByText(/settings saved/i)).toBeVisible();

    // localStorage updated
    const stored = await page.evaluate(() => localStorage.getItem("byok"));
    expect(stored).toContain("google");
    expect(stored).toContain("test-key-xyz");

    // Clear button wipes it
    await page.getByRole("button", { name: /clear/i }).click();
    const cleared = await page.evaluate(() => localStorage.getItem("byok"));
    expect(cleared).toBeNull();
  });
});
