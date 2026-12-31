import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Clips of other fighters being pushed, and how far each frame moves them (scripts/push-clip/README.md):
 *
 *   OUT=/tmp/push npx playwright test --config scripts/push-clip/playwright.config.ts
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
  outputDir: "../../test-results/push-clip",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
