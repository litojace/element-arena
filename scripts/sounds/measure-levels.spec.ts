// Measure a set of a comic's recorded sounds (playwright.config.ts here says
// how to run it): each recording at gain 1, and the recipe it stands in for,
// through the effects bus at the default sliders. Writes the set's
// sounds/files/<set>.levels.json and prints the gain that brings each to its
// recipe's level on a phone's speaker; copy those into files/<set>.ts.
import { expect, test } from "@playwright/test";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const FILES = `${ROOT}/apps/client/src/sounds/files`;
/** The Effects slider's default (audio.ts `effects`). */
const SLIDER = 0.6;

test("measure a set of sounds", async ({ page }) => {
  const set = process.env.SET ?? "";
  const sets = readdirSync(FILES)
    .filter((f) => f.endsWith(".levels.json") || f.startsWith("story-"))
    .map((f) => f.replace(/(\.levels\.json|\.ts)$/, ""));
  expect(sets, "SET names a file in sounds/files/").toContain(set);
  const ids = [
    ...readFileSync(`${FILES}/${set}.ts`, "utf8").matchAll(
      /^ {2}"([^"]+)": /gm,
    ),
  ].map((m) => m[1]);
  await page.goto("/");
  const levels = await page.evaluate(
    async ({ root, ids, slider }) => {
      const src = (f: string) => import(/* @vite-ignore */ `/@fs${root}/${f}`);
      const m = await src("tests/visual/sfx-measure.ts");
      const { SOUND_FILES } = await src(
        "apps/client/src/sounds/sound-files.ts",
      );
      const { COMIC_CUES } = await src(
        "apps/client/src/story/comic/cues/index.ts",
      );
      const bus = slider * m.SFX_GAIN;
      const cues = Object.values(COMIC_CUES) as any[];
      const out: Record<string, Record<string, number>> = {};
      for (const id of ids) {
        const cue = cues.find((c) => c.recording === id);
        if (!cue) throw new Error(`${id}: no comic cue plays it`);
        const volume = cue.volume ?? 1;
        const bytes = await (await fetch(SOUND_FILES[id].url)).arrayBuffer();
        const recording = await new OfflineAudioContext(
          1,
          1,
          m.RATE,
        ).decodeAudioData(bytes);
        const own = await m.measure(
          (await m.renderRecording(recording, bus, volume)).buffer,
        );
        const recipe = await m.measure(
          (await m.renderCasts([{ recipe: cue.recipe, at: 0, volume }], bus))
            .buffer,
        );
        out[id] = {
          phone: own.phoneDb,
          full: own.fullDb,
          recipePhone: recipe.phoneDb,
          recipeFull: recipe.fullDb,
        };
      }
      return out;
    },
    { root: ROOT, ids, slider: SLIDER },
  );
  writeFileSync(
    `${FILES}/${set}.levels.json`,
    JSON.stringify(levels, null, 2) + "\n",
  );
  for (const [id, l] of Object.entries(levels))
    console.log(
      `${id}: gain ${(10 ** ((l.recipePhone - l.phone) / 20)).toFixed(3)}` +
        `  (recipe ${l.recipePhone} dB, recording ${l.phone} dB)`,
    );
});
