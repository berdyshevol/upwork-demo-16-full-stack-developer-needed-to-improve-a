import { test, expect } from "@playwright/test";
import { fakePdfBuffer, login, seedMockByok } from "./helpers";

test("document list persists across reloads and is scoped to the logged-in user", async ({
  page,
}) => {
  await seedMockByok(page);
  await login(page);

  // Upload one PDF
  await page.locator('input[type="file"]').setInputFiles({
    name: "persisted.pdf",
    mimeType: "application/pdf",
    buffer: fakePdfBuffer(1024),
  });
  await page.getByRole("button", { name: /upload/i }).click();

  const row = page.getByRole("row", { name: /persisted\.pdf/i }).first();
  await expect(row).toBeVisible({ timeout: 15_000 });
  await expect(row.getByText(/done/i)).toBeVisible({ timeout: 15_000 });

  // Reload — document should still be listed
  await page.reload();
  await expect(
    page.getByRole("row", { name: /persisted\.pdf/i }).first(),
  ).toBeVisible();

  // Sign out, sign in as a different user — list should be empty (scoped per-user)
  await page.getByRole("button", { name: /sign out/i }).click();
  await expect(page).toHaveURL(/\/login$/);

  // Register a fresh user via the signup form on the login page
  await page.getByRole("button", { name: /create account/i }).click();
  await page.getByLabel("Email").fill("other@example.com");
  await page.getByLabel("Password").fill("other123");
  await page.getByRole("button", { name: /sign up/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await expect(
    page.getByRole("row", { name: /persisted\.pdf/i }),
  ).toHaveCount(0);
  await expect(page.getByText(/no documents yet/i)).toBeVisible();
});
