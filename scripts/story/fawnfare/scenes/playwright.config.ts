import { defineConfig } from "@playwright/test";
import visual from "../../../../tests/visual/playwright.config";

/**
 * Fawnfare's design pictures in the game (docs/story/fawnfare/): each
 * option on a court beside two champions, in the Plaza and in a comic
 * panel, taken in the real client (the visual harness). Run with:
 *
 *   npx playwright test --config scripts/story/fawnfare/scenes/playwright.config.ts
 *
 * FAWN_OUT names the folder the PNGs land in (default fawnfare-shots/).
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 240_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../../../test-results/fawnfare",
  webServer: { ...visual.webServer!, cwd: "../../../.." } as any,
});
