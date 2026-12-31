import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Take the fishing guide's pictures again, from the game itself
 * (docs/fishing-guide.md says when):
 *
 *   npx playwright test --config scripts/fishing-guide/paint.config.ts
 *
 * They are saved over apps/client/src/plaza/fishing-guide/painted/; OUT=<folder>
 * saves them there instead, to look at first.
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "paint.spec.ts",
  timeout: 300_000,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/fishing-guide-run",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
