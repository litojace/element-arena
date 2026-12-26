import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * The lifecycle listener-order probe (docs/code-health-plan.md, step C11;
 * README.md here). Records, in order, every lifecycle listener the game adds
 * on `window` or `document`:
 *
 *   npx playwright test --config scripts/lifecycle-probe/playwright.config.ts
 *
 * `PROBE_LABEL=main` names the lists it writes to test-results/lifecycle-probe/.
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/lifecycle-probe/run",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
