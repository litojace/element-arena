import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Make the Plaza map's pictures (docs/plaza-paint.md) in
 * apps/client/src/plaza/painted/. Run after the ground was modeled again
 * (scripts/plaza-blender) or plaza-map.ts changed, and commit what it writes:
 *
 *   npx playwright test --config scripts/plaza-map/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/plaza-map",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
