import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * The real skill effects for the creative assets' key art
 * (docs/store/creative-assets.md, "v6"): the game's own battle draws each
 * cast, and skill-fx.spec.ts keeps only the effect, as a picture with its
 * transparency.
 *
 *   npx playwright test --config scripts/store-art/playwright.config.ts
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "skill-fx.spec.ts",
  timeout: 900_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/store-art",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
