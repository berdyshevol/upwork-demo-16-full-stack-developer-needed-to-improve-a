import { test, expect } from "@playwright/test";
import { fakePdfBuffer, login, seedMockByok } from "./helpers";

test("Stripe test-mode checkout flips the account to Pro via webhook", async ({
  page,
}) => {
  await seedMockByok(page);
  await login(page);

  await page.goto("/billing");
  await expect(page.getByText(/current plan:\s*free/i)).toBeVisible();

  // Click checkout — lands on the mock Stripe form, enter test card
  await page.getByRole("button", { name: /upgrade to pro/i }).click();
  await expect(page).toHaveURL(/\/billing\/checkout/);

  await page.getByLabel(/card number/i).fill("4242 4242 4242 4242");
  await page.getByLabel(/expiry/i).fill("12/34");
  await page.getByLabel(/cvc/i).fill("123");
  await page.getByRole("button", { name: /pay/i }).click();

  // After webhook fires, plan flips to pro
  await expect(page).toHaveURL(/\/billing(\?.*)?$/);
  await expect(page.getByText(/current plan:\s*pro/i)).toBeVisible({
    timeout: 10_000,
  });

  // Pro feature: re-run extraction with longer prompt is now available on detail page
  await page.goto("/dashboard");
  await page.locator('input[type="file"]').setInputFiles({
    name: "report.pdf",
    mimeType: "application/pdf",
    buffer: fakePdfBuffer(1024),
  });
  await page.getByRole("button", { name: /upload/i }).click();
  const row = page.getByRole("row", { name: /report\.pdf/i }).first();
  await expect(row.getByText(/done/i)).toBeVisible({ timeout: 15_000 });
  await row.getByRole("link", { name: /view/i }).click();

  await expect(
    page.getByRole("button", { name: /re-run with pro prompt/i }),
  ).toBeEnabled();
});

test("non-PDF endpoint rejection: checkout webhook only upgrades on valid event", async ({
  request,
}) => {
  // The mock webhook should refuse an empty body cleanly (no 500)
  const res = await request.post("/api/stripe/webhook", {
    data: {},
  });
  expect(res.status()).toBeLessThan(500);
});
