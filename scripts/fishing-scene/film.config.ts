import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * A whole catch in the Plaza as a 30 fps clip, by day and by night, with
 * each of its frames beside it (docs/fishing-scene.md):
 *
 *   OUT=<folder> npx playwright test --config scripts/fishing-scene/film.config.ts
 *
 * A fish may get away, as in the game: run it again.
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "film.spec.ts",
  timeout: 300_000,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/fishing-scene-run",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
