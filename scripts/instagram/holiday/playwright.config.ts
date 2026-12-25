import { defineConfig } from "@playwright/test";
import visual from "../../../tests/visual/playwright.config";

/**
 * Paint the holiday pictures in the visual harness's page (the game's own
 * painters and drawings), then write them to apps/site/social/:
 *
 *   npx playwright test --config scripts/instagram/holiday/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 300_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../../test-results/holiday",
  webServer: { ...visual.webServer!, cwd: "../../.." } as any,
});
