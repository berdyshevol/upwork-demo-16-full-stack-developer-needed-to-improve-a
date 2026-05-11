import { test, expect } from "@playwright/test";
import { fakePdfBuffer, login, seedMockByok } from "./helpers";

test("no console errors on the happy path (dashboard + upload + detail)", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  await seedMockByok(page);
  await login(page);

  await page.locator('input[type="file"]').setInputFiles({
    name: "lighthouse.pdf",
    mimeType: "application/pdf",
    buffer: fakePdfBuffer(1024),
  });
  await page.getByRole("button", { name: /upload/i }).click();

  const row = page.getByRole("row", { name: /lighthouse\.pdf/i }).first();
  await expect(row.getByText(/done/i)).toBeVisible({ timeout: 15_000 });
  await row.getByRole("link", { name: /view/i }).click();
  await expect(page.getByRole("heading", { name: /summary/i })).toBeVisible();

  // Filter out the typical hydration/dev noise we don't care about.
  const realErrors = errors.filter(
    (e) => !/favicon|hydration|hot[- ]?reload|webpack-internal/i.test(e),
  );
  expect(realErrors, `unexpected console errors:\n${realErrors.join("\n")}`).toEqual([]);
});
