import { defineConfig } from "@playwright/test";
import visual from "../../../tests/visual/playwright.config";

/**
 * Pictures of Fawnfare's rig for review (docs/story/fawnfare-rig/), drawn
 * the game's way: its atlas painted once and placed by Phaser, beside
 * champions drawn by their own rig. Run with:
 *
 *   npx playwright test --config scripts/story/fawnfare-rig/playwright.config.ts
 *   python3 scripts/story/fawnfare-rig/boards.py
 *
 * FAWN_OUT names the folder the PNGs land in (default fawnfare-rig-shots/).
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
  outputDir: "../../../test-results/fawnfare-rig",
  webServer: { ...visual.webServer!, cwd: "../../.." } as any,
});
