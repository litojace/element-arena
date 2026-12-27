import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Paint the story trails (docs/story-trail.md, "Painted when the
 * game is built"): each picture into
 * apps/client/src/story/world/trail/painted/. Run after changing a painter
 * or the brushes it borrows, and commit what it writes:
 *
 *   npx playwright test --config scripts/trail-paint/playwright.config.ts
 *
 * `TRAILS=trail-c1-ground` paints some (and leaves the hash alone).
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
  outputDir: "../../test-results/trail-paint",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
