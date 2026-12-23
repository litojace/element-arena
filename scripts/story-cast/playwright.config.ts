import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/** A story's pages as pictures, for comparing two casts (pages.spec.ts). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 600_000,
  fullyParallel: true,
  retries: 0,
  reporter: "line",
  outputDir: `../../test-results/story-cast-${process.env.VISUAL_CAST || "today"}`,
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
