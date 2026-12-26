import { defineConfig } from "@playwright/test";
import court from "../../champion-redesign/court/playwright.config";

/**
 * The trial costumes in the running game: on a court, in the Lobby, and what
 * a frame of a six-fighter match costs.
 *
 *   OUT=<folder> npx playwright test --config scripts/costumes-2-0/game/playwright.config.ts [-g court|lobby|cost]
 */
export default defineConfig({
  ...court,
  testDir: ".",
  testMatch: "*.spec.ts",
  fullyParallel: true,
  workers: Number(process.env.WORKERS) || 3,
  outputDir: "../../../test-results/costumes-2-0",
});
