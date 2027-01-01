import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/** Every briefing a player can meet, photographed in the real client (briefings.ts). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 300_000,
  fullyParallel: true,
  workers: Number(process.env.WORKERS) || 2,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/stage-briefings",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
