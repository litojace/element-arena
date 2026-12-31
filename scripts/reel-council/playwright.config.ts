import { defineConfig } from "@playwright/test";
import siteClips from "../site-clips/playwright.config";

/**
 * The Reel council's try-outs: the moment an idea rests on, looked at in the
 * real client before the idea is judged (docs/reel-council/README.md).
 *
 *   npx playwright test --config scripts/reel-council/playwright.config.ts --trace off
 */
export default defineConfig({
  ...siteClips,
  testDir: ".",
  timeout: 90_000,
  outputDir: "../../test-results/reel-council",
});
