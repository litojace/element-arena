import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * The Founder pack's design review sheets (docs/founder/): the frame on
 * the player card, the title in six languages, the aura from every side.
 *
 *   PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
 *     npx playwright test --config scripts/founder/playwright.config.ts --trace off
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
  outputDir: "../../test-results/founder",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
