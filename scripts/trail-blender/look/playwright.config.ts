import { defineConfig } from "@playwright/test";
import visual from "../../../tests/visual/playwright.config";

/**
 * Photograph a story trail in the real screen, along its whole pan
 * (docs/story-trail.md, "Modeled in Blender"):
 *
 *   OUT=<folder> CHAPTER=1 npx playwright test --config scripts/trail-blender/look/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 240_000,
  fullyParallel: true,
  workers: 2,
  retries: 0,
  reporter: "line",
  outputDir: "../../../test-results/trail-look",
  webServer: { ...visual.webServer!, cwd: "../../.." } as any,
});
