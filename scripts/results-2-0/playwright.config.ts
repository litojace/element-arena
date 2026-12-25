import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/** Every way a match can end, photographed in the real client (ends.ts). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 240_000,
  fullyParallel: true,
  workers: Number(process.env.WORKERS) || 2,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/results-2-0",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
