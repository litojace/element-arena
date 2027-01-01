// Measure a comic's recorded sounds and the recipes they stand in for, as
// the game plays them: through the effects bus and its limiter at the
// default slider, rendered offline in Chromium; the loudest 50 ms, in full
// and through a phone speaker's range (300 Hz to 9 kHz).
//
// Writes sounds/files/<SET>.levels.json (tests/unit/story-sounds.test.ts
// reads it) and prints the gain each file needs in files/<SET>.ts to sit at
// its recipe's level. The recording is measured at gain 1.
import { test } from "@playwright/test";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SET = process.env.SET ?? "";
/** The Effects slider as a new player has it (audio.ts `effects`). */
const DEFAULT_SLIDER = 0.6;
const levelsFile = (set: string) =>
  `${ROOT}apps/client/src/sounds/files/${set}.levels.json`;
/** What a set's file holds so far: a new set has none. */
const rows = (set: string): object =>
  existsSync(levelsFile(set))
    ? JSON.parse(readFileSync(levelsFile(set), "utf8"))
    : {};

test("measure a set of sounds", async ({ page }) => {
  if (!SET) throw new Error("SET=<file name in sounds/files> says which set");
  await page.goto("/");
  const levels = await page.evaluate(
    async ({ root, set, slider }) => {
      const load = (path: string) =>
        import(/* @vite-ignore */ `/@fs${root}${path}`);
      const client = "apps/client/src/";
      const [files, cues, m] = await Promise.all([
        load(`${client}sounds/files/${set}.ts`),
        load(`${client}story/comic/cues/index.ts`),
        load("tests/visual/sfx-measure.ts"),
      ]);
      const sounds = Object.assign({}, ...Object.values(files)) as Record<
        string,
        { url: string }
      >;
      const out: Record<string, Record<string, number>> = {};
      for (const [id, { url }] of Object.entries(sounds)) {
        const cue = Object.values(cues.COMIC_CUES as object).find(
          (c) => c.recording === id || c.takes?.includes(id),
        );
        // (A recording whose cue is gone keeps the row it has.)
        if (!cue) continue;
        const volume = cue.volume ?? 1;
        const decoded = await new OfflineAudioContext(
          1,
          1,
          m.RATE,
        ).decodeAudioData(await (await fetch(url)).arrayBuffer());
        const bus = slider * m.SFX_GAIN;
        const file = await m.measure(
          await m.renderRecording(decoded, volume, bus),
        );
        const recipe = await m.measure(
          (await m.renderCasts([{ recipe: cue.recipe, at: 0, volume }], bus))
            .buffer,
        );
        out[id] = {
          phone: file.phoneDb,
          full: file.fullDb,
          recipePhone: recipe.phoneDb,
          recipeFull: recipe.fullDb,
        };
      }
      return out;
    },
    { root: ROOT, set: SET, slider: DEFAULT_SLIDER },
  );
  for (const [id, m] of Object.entries(levels))
    console.log(
      `${id}: gain ${(10 ** ((m.recipePhone - m.phone) / 20)).toFixed(3)}  ${JSON.stringify(m)}`,
    );
  if (process.env.WRITE !== "0")
    writeFileSync(
      levelsFile(SET),
      JSON.stringify({ ...rows(SET), ...levels }, null, 2) + "\n",
    );
});
