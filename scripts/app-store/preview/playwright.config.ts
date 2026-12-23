import { defineConfig } from "@playwright/test";
import visual from "../../../tests/visual/playwright.config";

/** The App Store app previews' recorder (README.md here). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 3_600_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "../../../test-results/app-preview",
  webServer: { ...visual.webServer!, cwd: "../../.." } as any,
});
