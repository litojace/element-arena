import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Find a place for every small mark of the skins' prints
 * (docs/pattern-marks.md): into apps/client/src/skins/mark-spots.data.ts. Run
 * after changing a redesigned champion's body, arms or costume, and commit
 * what it writes:
 *
 *   npx playwright test --config scripts/mark-spots/playwright.config.ts
 *
 * `CHAMPIONS=voltkit,tidefin` places some champions' (the rest are kept).
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 3_600_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/mark-spots",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
