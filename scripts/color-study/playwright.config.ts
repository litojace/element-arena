import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * The color study's pictures: every main screen in the real client, in
 * today's look and in directions A and B (looks/). Not part of the suite.
 *
 *   LOOKS=today,a,b SIZES=phone SCREENS=lobby,shop OUT=<folder> \
 *     npx playwright test --config scripts/color-study/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 120_000,
  fullyParallel: true,
  workers: Number(process.env.WORKERS) || 3,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/color-study",
  use: { ...visual.use, actionTimeout: 15_000 },
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
