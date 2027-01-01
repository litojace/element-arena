/** The light of skills, timed (README.md): one page at a time. */
import { defineConfig } from "@playwright/test";
import sheets from "../effect-sheets/playwright.config";

export default defineConfig({
  ...sheets,
  testDir: ".",
  workers: 1,
  outputDir: "../../test-results/skill-light",
});
