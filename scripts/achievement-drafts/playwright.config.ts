import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/** The drafts of the Achievements tab and of the titles (README.md). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 120_000,
  workers: Number(process.env.WORKERS) || 2,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/achievement-drafts",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
