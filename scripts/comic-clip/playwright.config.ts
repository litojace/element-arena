import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/** Story comics as clips and frame strips (comic-clip.spec.ts says how). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 2_700_000,
  fullyParallel: true,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/comic-clip",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
