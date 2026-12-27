import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Paint the Keepers' art the comics ship with (docs/story-comics.md, "Quick
 * to open") into apps/client/src/story/keeper-art/painted/. Run after
 * changing a Keeper's drawing or its rig, and commit what it writes:
 *
 *   npx playwright test --config scripts/keeper-paint/playwright.config.ts
 *
 * `KEEPERS=tidelotl` paints one.
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/keeper-paint",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
