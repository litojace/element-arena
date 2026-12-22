import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Measure a set of recorded sounds against the recipes they stand in for
 * (measure.spec.ts says what it writes and what to do with it):
 *
 *   SET=story-chapter-1 npx playwright test --config scripts/sounds/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/sounds",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
