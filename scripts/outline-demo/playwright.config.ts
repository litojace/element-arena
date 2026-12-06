import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * DEMO ONLY (thinner outlines, owner 6 Dec): comparison sheets in
 * pr-shots/outline-demo/. Run with:
 *
 *   npx playwright test --config scripts/outline-demo/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 240_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/outline-demo",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
