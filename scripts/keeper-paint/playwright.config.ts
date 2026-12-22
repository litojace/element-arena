import { defineConfig } from "@playwright/test";
import denPaint from "../den-paint/playwright.config";

/**
 * Paint the small Keepers of the dens (docs/den-keepers.md, "Painted once")
 * into apps/client/src/lobby-dens/keepers/painted/. Run after changing how a
 * Keeper is drawn, its perches or its boss's own rig, and commit what it
 * writes:
 *
 *   npx playwright test --config scripts/keeper-paint/playwright.config.ts
 */
export default defineConfig({
  ...denPaint,
  outputDir: "../../test-results/keeper-paint",
});
