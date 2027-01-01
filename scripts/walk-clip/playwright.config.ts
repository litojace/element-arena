import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/** How champions walk, in clips and in numbers (README.md beside this file). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 900_000,
  fullyParallel: true,
  workers: Number(process.env.WORKERS ?? 1),
  retries: 0,
  reporter: "list",
  outputDir: "../../test-results/walk-clip",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
