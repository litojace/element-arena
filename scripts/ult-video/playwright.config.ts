import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Before/after clips of ultimates for review (scripts/ult-video/README.md):
 *
 *   CHAMPIONS=voltkit,cindrake npx playwright test --config scripts/ult-video/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 600_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/ult-video",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
