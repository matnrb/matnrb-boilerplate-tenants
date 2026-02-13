import { expect, test } from "@playwright/test";

test.describe("auth ui smoke", () => {
  test.beforeAll(async ({ request }) => {
    try {
      const response = await request.get("/auth/login");
      if (!response.ok()) {
        throw new Error(`Unexpected status ${response.status()}`);
      }
    } catch (error) {
      const details = error instanceof Error ? error.message : "Unknown error";
      throw new Error(
        `E2E preflight failed: server not reachable at baseURL. ${details}. ` +
          "Start dev server (pnpm --filter web dev) or set PLAYWRIGHT_BASE_URL.",
      );
    }
  });

  test("login page renders", async ({ page }) => {
    await page.goto("/auth/login");

    await expect(
      page.locator("[data-slot=\"card-title\"]", { hasText: "Login" }),
    ).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
  });

  test("sign-up page renders", async ({ page }) => {
    await page.goto("/auth/sign-up");

    await expect(
      page.locator("[data-slot=\"card-title\"]", { hasText: "Sign up" }),
    ).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Repeat Password")).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign up" })).toBeVisible();
  });

  test("forgot-password page renders", async ({ page }) => {
    await page.goto("/auth/forgot-password");

    await expect(
      page.locator("[data-slot=\"card-title\"]", {
        hasText: "Reset Your Password",
      }),
    ).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByRole("button", { name: "Send reset email" })).toBeVisible();
  });
});
