import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Paint the Lobby's dens (docs/lobby-dens.md, "Painted when the game is
 * built"): each den's pictures and markup into
 * apps/client/src/lobby-dens/painted/. Run after changing a den's drawing
 * or its painter, and commit what it writes:
 *
 *   npx playwright test --config scripts/den-paint/playwright.config.ts
 *
 * `DENS=club,roof` paints some.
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
  outputDir: "../../test-results/den-paint",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
