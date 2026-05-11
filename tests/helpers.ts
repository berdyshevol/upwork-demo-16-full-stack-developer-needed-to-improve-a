import { Page, expect } from "@playwright/test";

export const DEMO_EMAIL = "demo@example.com";
export const DEMO_PASSWORD = "demo123";

export async function seedMockByok(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem(
      "byok",
      JSON.stringify({ provider: "mock", apiKey: "test", model: "mock" }),
    );
  });
}

export async function login(page: Page, email = DEMO_EMAIL, password = DEMO_PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

export function fakePdfBuffer(sizeBytes = 1024): Buffer {
  // Real-looking PDF: starts with %PDF-, contains a sample sentence, padded.
  const header = "%PDF-1.4\n";
  const body =
    "1 0 obj << /Type /Catalog >> endobj\n" +
    "Sample document text: quarterly revenue rose 18% on stronger enterprise SaaS demand.\n" +
    "Action items: renew vendor contract, finalize Q3 budget, schedule executive review.\n";
  const padding = "%".repeat(Math.max(0, sizeBytes - header.length - body.length));
  return Buffer.from(header + body + padding, "utf8");
}
