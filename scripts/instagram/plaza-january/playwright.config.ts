import { defineConfig } from "@playwright/test";
import preview from "../../app-store/preview/playwright.config";

/** The Plaza Reels' painter and recorder (README.md here). */
export default defineConfig({
  ...preview,
  testDir: ".",
  testMatch: "**/*.spec.ts",
  outputDir: "../../../test-results/plaza-january",
});
