/**
 * Renders every sound that is not a skill, a song or the story's, as the
 * game plays it now, for the audit (docs/audio/game-sounds.md):
 *
 *   OUT=<folder> npx playwright test --config scripts/game-sfx/playwright.config.ts measure.spec.ts --trace off
 *
 * Writes OUT/<name>.wav (mono, 48 kHz, the Effects slider full);
 * scripts/game-sfx/spectrum.py measures them.
 */
import { expect, test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = resolve(process.env.OUT ?? "game-sfx");

test("render today's sounds", async ({ page }) => {
  await page.goto("/");
  const files: Record<string, string> = await page.evaluate(async (root) => {
    const src = (f: string) => `/@fs${root}/${f}`;
    const { TODAY, renderToday } = await import(
      src("scripts/game-sfx/today.ts")
    );
    const { wavBase64, seedRandom } = await import(
      src("tests/visual/sfx-measure.ts")
    );
    const files: Record<string, string> = {};
    for (const name of Object.keys(TODAY)) {
      seedRandom();
      files[name] = wavBase64(await renderToday(name));
    }
    return files;
  }, ROOT);
  mkdirSync(OUT, { recursive: true });
  for (const [name, wav] of Object.entries(files))
    writeFileSync(join(OUT, `${name}.wav`), Buffer.from(wav, "base64"));
  expect(Object.keys(files).length).toBeGreaterThan(30);
});
