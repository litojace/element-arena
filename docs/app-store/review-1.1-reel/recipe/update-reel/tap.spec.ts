/**
 * The sound of a button tap, played by the game itself, to OUT/game/tap.wav
 * for the end card's button (mix.ts).
 *
 *   PW_CHROMIUM=<chrome> npx playwright test \
 *     --config scripts/instagram/update-reel/playwright.config.ts tap.spec.ts
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { OUT } from "./plan";

test("tap", async ({ page }) => {
  await page.goto("/");
  const wav: string = await page.evaluate(async (root) => {
    const src = (f: string) => `/@fs${root}/${f}`;
    const { playMenus } = await import(src("scripts/game-sfx/menu-offline.ts"));
    const { wavBase64 } = await import(src("tests/visual/sfx-measure.ts"));
    return wavBase64(await playMenus([[0, "ui"]], 1));
  }, path.resolve("."));
  mkdirSync(`${OUT}/game`, { recursive: true });
  writeFileSync(`${OUT}/game/tap.wav`, Buffer.from(wav, "base64"));
});
