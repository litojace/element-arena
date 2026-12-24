import { defineConfig } from "@playwright/test";
import clips from "../ult-video/playwright.config";

/** Clips of knockout finishes for review (scripts/finish-video/README.md). */
export default defineConfig({
  ...clips,
  testDir: ".",
  outputDir: "../../test-results/finish-video",
});
