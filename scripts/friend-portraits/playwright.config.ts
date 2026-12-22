import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Paint the champions' Comic portraits (docs/hidden-picks.md, "Avatars")
 * into the avatar library, each under its avatar's id:
 *
 *   npx playwright test --config scripts/friend-portraits/playwright.config.ts
 *
 * `CHAMPIONS=terradon,wombolder` paints some; `OUT=<folder>` paints them
 * elsewhere, to look at first.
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
  outputDir: "../../test-results/friend-portraits",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
