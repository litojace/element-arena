import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Skill sound renders and clips for the proposal (docs/audio/skill-sfx-proposal):
 *
 *   OUT=/tmp/skill-sfx npx playwright test --config scripts/skill-sfx/playwright.config.ts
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
  outputDir: "../../test-results/skill-sfx",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
