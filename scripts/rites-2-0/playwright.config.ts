import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Pictures of the rites and skill tiles in the game's own screens, for the
 * owner to choose from (README.md):
 *
 *   LOOK=today,a,b OUT=/tmp/rites npx playwright test \
 *     --config scripts/rites-2-0/playwright.config.ts --trace off
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 300_000,
  fullyParallel: true,
  workers: Number(process.env.WORKERS) || 2,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/rites-2-0",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
