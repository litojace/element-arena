import { defineConfig } from "@playwright/test";
import visual from "../../../tests/visual/playwright.config";

/** A court beside its new pictures, in the real game (../README.md). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 900_000,
  retries: 0,
  reporter: "line",
  outputDir: "../../../test-results/court-blender",
  webServer: { ...visual.webServer!, cwd: "../../.." } as any,
});
