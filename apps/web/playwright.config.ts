import { defineConfig, devices } from "@playwright/test";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";
const isCI = Boolean(process.env.CI);
const configDir = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  testDir: "./__tests__/e2e",
  outputDir: "./__tests__/e2e/test-results",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? "github" : "list",
  webServer: {
    command: "PORT=3000 pnpm dev",
    cwd: configDir,
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: isCI ? 120_000 : 60_000,
  },
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
