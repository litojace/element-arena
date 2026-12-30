import { defineConfig } from "@playwright/test";
import visual from "../../../tests/visual/playwright.config";

/** The 1.2 Reel's recorder (README.md here). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 7_200_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "line",
  outputDir: "../../../test-results/friends-1-2",
  webServer: { ...visual.webServer!, cwd: "../../.." } as any,
});
