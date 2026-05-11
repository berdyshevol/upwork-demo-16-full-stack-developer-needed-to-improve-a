import { test, expect } from "@playwright/test";
import {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  fakePdfBuffer,
  login,
  seedMockByok,
} from "./helpers";

test.describe("auth + upload + AI summary", () => {
  test("sign in with seeded demo account redirects to dashboard", async ({ page }) => {
    await seedMockByok(page);
    await page.goto("/login");
    await page.getByLabel("Email").fill(DEMO_EMAIL);
    await page.getByLabel("Password").fill(DEMO_PASSWORD);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole("heading", { name: /your documents/i })).toBeVisible();
  });

  test("upload a sample PDF and see AI-generated summary within ~15s", async ({
    page,
  }) => {
    await seedMockByok(page);
    await login(page);

    const buffer = fakePdfBuffer(2048);
    await page.locator('input[type="file"]').setInputFiles({
      name: "sample.pdf",
      mimeType: "application/pdf",
      buffer,
    });
    await page.getByRole("button", { name: /upload/i }).click();

    // a row appears in the document list
    const row = page.getByRole("row", { name: /sample\.pdf/i }).first();
    await expect(row).toBeVisible({ timeout: 15_000 });
    // status flips to done within 15s
    await expect(row.getByText(/done/i)).toBeVisible({ timeout: 15_000 });

    // open the detail page and verify the summary appears
    await row.getByRole("link", { name: /view/i }).click();
    await expect(page).toHaveURL(/\/dashboard\/[^/]+$/);
    await expect(page.getByRole("heading", { name: /summary/i })).toBeVisible();
    await expect(page.getByText(/key points/i)).toBeVisible();
    await expect(page.getByText(/action items/i)).toBeVisible();
  });

  test("invalid uploads (non-PDF, >5MB) show a clear error, not a crash", async ({
    page,
  }) => {
    await seedMockByok(page);
    await login(page);

    // Non-PDF
    await page.locator('input[type="file"]').setInputFiles({
      name: "notes.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("hello"),
    });
    await page.getByRole("button", { name: /upload/i }).click();
    await expect(page.getByText(/must be a pdf/i)).toBeVisible();

    // Too big (>5MB)
    const big = Buffer.alloc(5 * 1024 * 1024 + 16, 0x25); // '%'
    await page.locator('input[type="file"]').setInputFiles({
      name: "huge.pdf",
      mimeType: "application/pdf",
      buffer: big,
    });
    await page.getByRole("button", { name: /upload/i }).click();
    await expect(page.getByText(/larger than 5\s*MB/i)).toBeVisible();
  });
});
