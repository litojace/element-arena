import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Pictures of the Plaza from the real game, for judging its paint
 * (docs/plaza-paint.md): the same views on any checkout, so main and a
 * branch can be put side by side.
 *
 *   LOOK_OUT=<folder> npx playwright test --config scripts/plaza-look/playwright.config.ts
 *
 * `LOOK=wide,close` takes some of the sets (wide, close, night, whole).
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
  outputDir: "../../test-results/plaza-look",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
