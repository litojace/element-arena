import { defineConfig } from "@playwright/test";
import visual from "../../../tests/visual/playwright.config";

/** A court in real fights, for setting two builds side by side (court.spec.ts). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 900_000,
  retries: 0,
  reporter: "line",
  outputDir: "../../../test-results/court-look",
  webServer: { ...visual.webServer!, cwd: "../../.." } as any,
});
