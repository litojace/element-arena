import { defineConfig } from "@playwright/test";
import visual from "../ult-video/playwright.config";

/** Pictures of the marks hits leave on the floor (docs/floor-marks.md). */
export default defineConfig({
  ...visual,
  testDir: ".",
  outputDir: "../../test-results/floor-marks",
});
