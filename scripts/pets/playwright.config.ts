import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Pet skins in the four places a player sees a pet (Lobby, Plaza, a fight,
 * the Shop's stage), frame by frame, for design review. Run with:
 *
 *   npx playwright test --config scripts/pets/playwright.config.ts
 *
 * and in the story's pages (comic-pages.spec.ts, -g "comic pages").
 * PETS_OUT=<folder> sets where the pictures go; PETS_SKINS=<ids> the skins.
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 180_000,
  fullyParallel: true,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/pets-places",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
