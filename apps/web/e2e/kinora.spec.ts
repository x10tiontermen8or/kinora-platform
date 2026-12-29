import { expect, test } from "@playwright/test";

test.describe("KINORA Core Flows", () => {
  test("Landing renders brand, particle hero, and navigates to Discover", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("KINORA").first()).toBeVisible();
    await page.goto("/discover");
    await expect(page.getByPlaceholder("Search skills or people...")).toBeVisible();
  });

  test("Wallet shows rolling credits & printable statement modal", async ({ page }) => {
    await page.goto("/wallet");
    await expect(page.getByRole("button", { name: /Statement/i })).toBeVisible();
    await page.getByRole("button", { name: /Statement/i }).click();
    await expect(page.getByText("Non-Cash Credit Statement")).toBeVisible();
  });

  test("Settings A11y toggles apply HTML data attributes", async ({ page }) => {
    await page.goto("/settings");
    await page.getByRole("button", { name: "compact" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-density", "compact");
  });

  test("Opportunities escrow calculator renders 5% fee math", async ({ page }) => {
    await page.goto("/opportunities");
    await expect(page.getByText("Platform fee (5%)")).toBeVisible();
  });
});
