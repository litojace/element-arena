import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Paint Story mode's comic stickers (docs/story-stickers.md): each into
 * apps/client/src/story/stickers/painted/. Run after changing a sticker, its
 * marks or its rim, and commit what it writes:
 *
 *   npx playwright test --config scripts/sticker-paint/playwright.config.ts
 *
 * `STICKERS=c1-hmph,c1-nap` paints some (and leaves the hash alone).
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  // Minutes: a Keeper modeled as a solid is worked out pixel by pixel.
  timeout: 1_800_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/sticker-paint",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
