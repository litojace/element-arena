import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/** DEMO (not for merge): background line weight sheets (bgline.spec.ts). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 400_000,
  fullyParallel: true,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/bgline-run",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
