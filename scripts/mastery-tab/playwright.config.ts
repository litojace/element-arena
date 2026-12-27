import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Pictures of the profile's Mastery tab for three players (new, middling,
 * veteran) at every review size, for the owner to look at:
 *
 *   OUT=<folder> npx playwright test --config scripts/mastery-tab/playwright.config.ts --trace off
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 240_000,
  fullyParallel: true,
  workers: 3,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/mastery-tab",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
