import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * The PvP promo video (scripts/pvp-video/README.md):
 *
 *   ROUND=pvp-video/round.json npx playwright test --config scripts/pvp-video/playwright.config.ts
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
  outputDir: "../../test-results/pvp-video",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
