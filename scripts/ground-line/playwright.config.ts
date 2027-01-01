import { defineConfig } from "@playwright/test";
import walk from "../walk-clip/playwright.config";

/** Where tails and soles are against the floor (README.md beside this file). */
export default defineConfig({
  ...walk,
  testDir: ".",
  timeout: 3_600_000,
  outputDir: "../../test-results/ground-line",
});
