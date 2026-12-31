import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Pictures of the fishing close-up, from the game (docs/fishing-scene.md):
 *
 *   OUT=<folder> npx playwright test --config scripts/fishing-scene/shots.config.ts
 *
 * SIZES, TODS (day, dusk, night), MOMENTS and SCALE pick some.
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "shots.spec.ts",
  timeout: 300_000,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/fishing-scene-run",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
