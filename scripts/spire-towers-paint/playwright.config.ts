import { defineConfig } from "@playwright/test";
import painting from "../story-paint/playwright.config";

/**
 * Paint the towers behind a climb's end (results/stage/towers/paint.ts).
 * Run after changing the painter, and commit what it writes:
 *
 *   npx playwright test --config scripts/spire-towers-paint/playwright.config.ts
 */
export default defineConfig({
  ...painting,
  testDir: ".",
  outputDir: "../../test-results/spire-towers-paint",
});
