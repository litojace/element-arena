import { defineConfig } from "@playwright/test";
import preview from "../../app-store/preview/playwright.config";

/** The moment Reels' recorder (README.md here), as the previews'. */
export default defineConfig({
  ...preview,
  testDir: ".",
  outputDir: "../../../test-results/moment-reels",
});
