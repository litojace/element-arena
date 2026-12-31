import { defineConfig } from "@playwright/test";
import visual from "../../../tests/visual/playwright.config";

/** The real title and sign-in screens, photographed (shots.spec.ts). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 600_000,
  retries: 0,
  reporter: "line",
  outputDir: "../../../test-results/welcome-look",
  webServer: { ...visual.webServer!, cwd: "../../.." } as any,
});
