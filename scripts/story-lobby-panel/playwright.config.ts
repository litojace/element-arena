import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Pictures of the Lobby's story panel in its designs and states, from the
 * real Lobby in the visual harness (docs/story-introduction.md):
 *
 *   SHOTS=<folder> npx playwright test --config scripts/story-lobby-panel/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 240_000,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/story-lobby-panel",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
