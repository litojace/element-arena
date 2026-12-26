import { defineConfig } from "@playwright/test";
import visual from "../../../tests/visual/playwright.config";

/** The same fight on two builds: what a frame costs (README.md). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 600_000,
  retries: 0,
  reporter: "line",
  outputDir: "../../../test-results/battle-pace",
  webServer: { ...visual.webServer!, cwd: "../../.." } as any,
});
