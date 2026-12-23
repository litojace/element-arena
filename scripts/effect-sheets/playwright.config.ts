import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/** Stills of every entrance, victory and ultimate in a match (README.md). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 600_000,
  fullyParallel: true,
  workers: Number(process.env.WORKERS) || 3,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/effect-sheets",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
