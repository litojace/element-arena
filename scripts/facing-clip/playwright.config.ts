import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * How often fighters turn in a fight, and a clip of it (scripts/facing-clip/README.md):
 *
 *   OUT=/tmp/facing npx playwright test --config scripts/facing-clip/playwright.config.ts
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
  outputDir: "../../test-results/facing-clip",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
