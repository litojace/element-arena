import { defineConfig } from "@playwright/test";
import preview from "../../app-store/preview/playwright.config";

/** The newcomer posts' stills, as the 2.0 Reels. */
export default defineConfig({
  ...preview,
  testDir: ".",
  outputDir: "../../../test-results/newcomer",
});
