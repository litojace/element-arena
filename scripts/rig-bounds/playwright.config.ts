import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Measure every rig part's drawn extent (docs/rig-bounds.md): each
 * champion × look × view × part, into
 * apps/client/src/animation/rig-bounds.data.ts. Run after changing any
 * champion or skin drawing, and commit what it writes:
 *
 *   npx playwright test --config scripts/rig-bounds/playwright.config.ts
 *
 * `CHAMPIONS=halcyra,voltkit` measures some (the rest are kept).
 * `VISUAL_CAST=classic` measures version 1's champions, into files of their own.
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
  outputDir: "../../test-results/rig-bounds",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
