import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Paint the fishing close-up's pictures (docs/fishing-scene.md) into
 * apps/client/src/plaza/fight/painted/. Run after changing a painter or a
 * brush it borrows (inputs.mjs), and commit what it writes:
 *
 *   npx playwright test --config scripts/fishing-scene/paint.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "paint.spec.ts",
  timeout: 600_000,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/fishing-scene-run",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
