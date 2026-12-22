/**
 * The knockout finishes' recordings, played in Chromium and measured
 * (tests/visual/sfx-measure.ts): each sits at the level of the recipe it
 * stands in for, and under the knockout's own hit, so a finish never
 * covers the hit that earned it.
 */
import { expect, test } from "@playwright/test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

test("the finishes' sounds sit at their recipes' level, under the knockout's hit", async ({
  page,
}) => {
  await page.goto("/");
  const { rows, hit } = await page.evaluate(async (root) => {
    const src = (f: string) => `/@fs${root}/${f}`;
    const m = await import(src("tests/visual/sfx-measure.ts"));
    const { SOUND_FILES } = await import(
      src("apps/client/src/sounds/sound-files.ts")
    );
    const { FINISH_RECIPES } = await import(
      src("apps/client/src/sounds/knockout-sounds.ts")
    );
    const { hitRecipe } = await import(src("apps/client/src/sfx-recipes.ts"));
    const recipeDb = async (recipe: unknown) =>
      (await m.measure((await m.renderCasts([{ recipe, at: 0 }], null)).buffer))
        .phoneDb as number;
    const rows = [];
    for (const [id, recipe] of Object.entries(FINISH_RECIPES)) {
      const file = SOUND_FILES[id];
      const bytes = await (await fetch(file.url)).arrayBuffer();
      const recording = await new OfflineAudioContext(
        1,
        m.RATE,
        m.RATE,
      ).decodeAudioData(bytes);
      const raw = (await m.measure(recording)).phoneDb as number;
      rows.push({
        id,
        raw,
        level: raw + 20 * Math.log10(file.gain),
        recipe: await recipeDb(recipe),
      });
    }
    const hit = await recipeDb(
      hitRecipe({ role: "dealt", damage: 20, element: "Fire", ko: true }),
    );
    return { rows, hit };
  }, ROOT);
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) {
    const where = `${r.id}: ${JSON.stringify(r)}, the hit ${hit}`;
    expect(Math.abs(r.level - r.recipe), where).toBeLessThanOrEqual(1);
    expect(r.level, where).toBeLessThan(hit - 3);
  }
});
