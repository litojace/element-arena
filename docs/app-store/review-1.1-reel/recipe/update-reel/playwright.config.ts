import { defineConfig } from "@playwright/test";
import preview from "../../app-store/preview/playwright.config";

/** The version 1.1 Reel's recorder (README.md here), as the App Store preview's. */
export default defineConfig({
  ...preview,
  testDir: ".",
  outputDir: "../../../test-results/update-reel",
});
