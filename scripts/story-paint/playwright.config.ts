import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Paint the story comic's scenery (docs/story-scenery.md, "Painted when the
 * game is built"): each picture into
 * apps/client/src/story/comic/scenery/painted/. Run after changing a painter
 * or the brushes it borrows, and commit what it writes:
 *
 *   npx playwright test --config scripts/story-paint/playwright.config.ts
 *
 * `PLACES=vale` paints one place (paint/sets.ts); `SCENERY=vale-far,vale-mid`
 * paints some pictures (and leaves the hash alone).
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
  outputDir: "../../test-results/story-paint",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
