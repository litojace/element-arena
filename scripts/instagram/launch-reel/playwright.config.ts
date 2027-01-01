import { defineConfig } from "@playwright/test";
import preview from "../../app-store/preview/playwright.config";

/** The launch Reel's recorder (README.md here), as the App Store preview's. */
export default defineConfig({
  ...preview,
  testDir: ".",
  outputDir: "../../../test-results/launch-reel",
});
