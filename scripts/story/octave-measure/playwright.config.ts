import { defineConfig } from "@playwright/test";
import visual from "../../../tests/visual/playwright.config";

/**
 * What the Octave (story finale, stage 4) would cost with seven Keepers in
 * one room: memory and frame work. Not a test: it prints numbers
 * (docs/story-finale.md). Run with:
 *
 *   npx playwright test --config scripts/story/octave-measure/playwright.config.ts
 *
 * OCTAVE_OUT names the folder its JSON and pictures land in
 * (default octave-measure/).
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
  outputDir: "../../../test-results/octave-measure",
  webServer: { ...visual.webServer!, cwd: "../../.." } as any,
});
