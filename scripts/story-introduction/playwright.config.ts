import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/** The story's introduction, a demo for the owner (page-side.ts). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 600_000,
  fullyParallel: true,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/story-introduction",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
