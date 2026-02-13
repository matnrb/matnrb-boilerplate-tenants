import { expect, test } from "@playwright/test";

const timestamp = Date.now();
const uniqueEmail = `e2e.auth.${timestamp}@example.com`;
const password = "StrongPass123!";

test.describe("auth full", () => {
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

  test("unauthenticated users are redirected from protected routes", async ({ page }) => {
    await page.goto("/onboarding/org");
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("unauthenticated users are redirected from app root", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("authed users without org are sent to onboarding", async ({ page }) => {
    const email = process.env.E2E_NO_ORG_EMAIL;
    const userPassword = process.env.E2E_NO_ORG_PASSWORD;

    test.skip(
      !email || !userPassword,
      "Set E2E_NO_ORG_EMAIL and E2E_NO_ORG_PASSWORD to run this test",
    );

    await page.goto("/auth/login");
    await page.getByLabel("Email").fill(email ?? "");
    await page.getByLabel("Password", { exact: true }).fill(userPassword ?? "");
    await page.getByRole("button", { name: "Login" }).click();

    const errorMessage = page.locator("p.text-red-500");
    await Promise.race([
      page.waitForURL(/\/onboarding\/org(\/create)?/, { timeout: 15_000 }),
      errorMessage.waitFor({ state: "visible", timeout: 15_000 }),
    ]);

    if (await errorMessage.isVisible()) {
      const message = (await errorMessage.textContent())?.trim() ?? "Unknown error";
      throw new Error(`Login failed: ${message}`);
    }

    await expect(page).toHaveURL(/\/onboarding\/org(\/create)?/);
  });

  test("sign-up succeeds and redirects", async ({ page }) => {
    await page.goto("/auth/sign-up");

    await page.getByLabel("Email").fill(uniqueEmail);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByLabel("Repeat Password").fill(password);
    await page.getByRole("button", { name: "Sign up" }).click();

    const errorMessage = page.locator("p.text-red-500");
    const successUrlPattern = /\/(auth\/sign-up-success|onboarding\/org(\/create)?)$/;
    await Promise.race([
      page.waitForURL(successUrlPattern, { timeout: 15_000 }),
      errorMessage.waitFor({ state: "visible", timeout: 15_000 }),
    ]);

    if (await errorMessage.isVisible()) {
      const message = (await errorMessage.textContent())?.trim() ?? "Unknown error";
      throw new Error(`Sign-up failed: ${message}`);
    }
    await expect(page).toHaveURL(successUrlPattern);
  });

  test("login with invalid credentials shows error", async ({ page }) => {
    await page.goto("/auth/login");

    await page.getByLabel("Email").fill(uniqueEmail);
    await page.getByLabel("Password", { exact: true }).fill("WrongPassword!123");
    await page.getByRole("button", { name: "Login" }).click();

    await expect(page.locator("p.text-red-500")).toBeVisible({ timeout: 10_000 });
  });
});
