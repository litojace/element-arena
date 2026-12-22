import { defineConfig } from "@playwright/test";
import film from "../../ult-video/playwright.config";

/**
 * The redesigned champions in a real fight (court-fights.spec.ts):
 *
 *   OUT=/tmp/fights npx playwright test --config scripts/champion-redesign/court/playwright.config.ts
 */
export default defineConfig({
  ...film,
  outputDir: "../../../test-results/court-fights",
  webServer: { ...film.webServer!, cwd: "../../.." } as any,
});
