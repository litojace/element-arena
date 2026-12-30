import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Paint the welcome screen's airship (docs/welcome-deck.md) into
 * apps/client/src/welcome-deck/painted/. Run after changing its painters, its
 * layout or a scenery brush, and commit what it writes:
 *
 *   npx playwright test --config scripts/welcome-paint/playwright.config.ts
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
  outputDir: "../../test-results/welcome-paint",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
