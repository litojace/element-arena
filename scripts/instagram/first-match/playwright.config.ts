import { defineConfig } from "@playwright/test";
import preview from "../../app-store/preview/playwright.config";

/** The post "Your first match" (plan.ts), as the App Store previews. */
export default defineConfig({
  ...preview,
  testDir: ".",
  outputDir: "../../../test-results/first-match",
});
