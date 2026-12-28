import { defineConfig } from "@playwright/test";
import film from "./film.config";

/**
 * A caught fish's way in, close up, as strips of the game's own frames 0.1 s
 * apart: one row for each champion (or skin:
 * WHO=voltkit-stormcrown) and fish (docs/fishing-scene.md):
 *
 *   OUT=<folder> [WHO=voltkit,mystowl] [FISH=static-urchin,geode-lobster]
 *   [GFX=low|calm] [EVERY=0.1] [SIZE=844x390] npx playwright test --config
 *   scripts/fishing-scene/landing.config.ts
 */
export default defineConfig({ ...film, testMatch: "landing.spec.ts" });
