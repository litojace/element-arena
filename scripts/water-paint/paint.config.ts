import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Paint the game's water (docs/water.md) into
 * apps/client/src/water/painted/. Run after changing its
 * painter (inputs.mjs), and commit what it writes:
 *
 *   npx playwright test --config scripts/water-paint/paint.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "paint.spec.ts",
  timeout: 600_000,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/water-paint-run",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
