import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Paint the champions' comic portraits (docs/story-server.md,
 * "Friendship") into the folder OUT names:
 *
 *   OUT=<folder> npx playwright test --config scripts/friend-portraits/playwright.config.ts
 *
 * `CHAMPIONS=terradon,wombolder` paints some.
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
