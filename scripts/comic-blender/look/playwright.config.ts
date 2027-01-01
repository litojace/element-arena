import { defineConfig } from "@playwright/test";
import visual from "../../../tests/visual/playwright.config";

/** A new backdrop in the game's own comic panel (panel.spec.ts says how). */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 1_800_000,
  fullyParallel: true,
  retries: 0,
  reporter: "list",
  outputDir: "../../../test-results/comic-blender",
  webServer: { ...visual.webServer!, cwd: "../../.." } as any,
});
