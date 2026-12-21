import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Paint the Plaza's pictures (docs/plaza-paint.md, "Painted when the game
 * is built") into apps/client/src/plaza/painted/. Run after changing a
 * painter, the drawings it repaints or the brushes it borrows
 * (inputs.mjs lists them), and commit what it writes:
 *
 *   npx playwright test --config scripts/plaza-paint/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 900_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/plaza-paint",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
