import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Clips of story scenes for review (scripts/story-clips/README.md):
 *
 *   SCENE=shy OUT=/tmp/clips npx playwright test --config scripts/story-clips/playwright.config.ts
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
  outputDir: "../../test-results/story-clips",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
