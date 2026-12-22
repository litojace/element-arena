import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Before/after clips of a hit's knockback on your own fighter (scripts/knockback-clip/README.md):
 *
 *   OUT=/tmp/knockback npx playwright test --config scripts/knockback-clip/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 600_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/knockback-clip",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
