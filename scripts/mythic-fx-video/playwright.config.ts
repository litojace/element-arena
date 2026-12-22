import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Clips of a Mythical set's effects for review (mythic-fx.spec.ts):
 *
 *   SKINS=voltkit-goldmend npx playwright test --config scripts/mythic-fx-video/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 1_800_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/mythic-fx-video",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
