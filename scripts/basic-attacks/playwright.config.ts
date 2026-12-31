import { defineConfig } from "@playwright/test";
import sheets from "../effect-sheets/playwright.config";

/** How loud each basic attack is, and films of one in a crowd (README.md). */
export default defineConfig({
  ...sheets,
  testDir: ".",
  timeout: 3_600_000,
  outputDir: "../../test-results/basic-attacks",
});
