import { defineConfig } from "@playwright/test";
import sounds from "../skill-sfx/playwright.config";

/** The game's other sounds, rendered and measured (docs/audio/game-sounds.md). */
export default defineConfig({
  ...sounds,
  testDir: ".",
  outputDir: "../../test-results/game-sfx",
});
