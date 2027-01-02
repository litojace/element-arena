import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/** What the Titles page's list costs a weak phone (docs/titles-page-2-0.md). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  workers: 1,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/titles-page",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
