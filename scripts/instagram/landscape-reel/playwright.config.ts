import { defineConfig } from "@playwright/test";
import preview from "../../app-store/preview/playwright.config";

/** The sideways Reel's recorder (README.md here), as the previews'. */
export default defineConfig({
  ...preview,
  testDir: ".",
  outputDir: "../../../test-results/landscape-reel",
});
