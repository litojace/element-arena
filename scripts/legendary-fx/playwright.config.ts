import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Clips for the Legendary effects audit (docs/skins/legendary-fx-proposal):
 *
 *   LOOKS=voltkit-sky-pirates npx playwright test --config scripts/legendary-fx/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 600_000,
  fullyParallel: true,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/legendary-fx",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
