import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/** Films of the results screen, frame by frame (README.md beside this file). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 900_000,
  fullyParallel: true,
  workers: Number(process.env.WORKERS) || 3,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/results-clip",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
