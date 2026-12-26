import { defineConfig } from "@playwright/test";
import preview from "../../app-store/preview/playwright.config";

/** The 2.0 Reels' recorder (README.md here), as the App Store previews'. */
export default defineConfig({
  ...preview,
  testDir: ".",
  outputDir: "../../../test-results/reels-2-0",
});
