import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/** What a player's cosmetics look like at each graphics level (README.md). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 300_000,
  fullyParallel: true,
  workers: Number(process.env.WORKERS) || 2,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/cosmetic-levels",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
