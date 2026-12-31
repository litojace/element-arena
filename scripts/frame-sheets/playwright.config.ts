import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Pictures and films of the boss frames at every star level, drawn by the
 * game: boards, the header, the other screens (places) and a film.
 * FRAMES picks some (conqueror,reef), FRAMES_NAME names the board. Run with:
 *
 *   FRAMES_OUT=/some/folder npx playwright test --config scripts/frame-sheets/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 300_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/frame-sheets",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
