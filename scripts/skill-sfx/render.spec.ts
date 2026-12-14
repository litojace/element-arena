/**
 * Renders every skill's cast sound, the shared recipe (old: element × kind,
 * sfx-recipes.ts) and the champion's own (new: skill-sounds/), through the
 * game's own playRecipe in Chromium, and measures each
 * (docs/audio/skill-sfx-proposal/README.md).
 *
 *   PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
 *     OUT=/tmp/skill-sfx npx playwright test --config scripts/skill-sfx/playwright.config.ts render.spec.ts --trace off
 *
 * Writes OUT/old/<champion>-<slot>-<ability>.wav, OUT/new/... (each mono
 * 48 kHz 16-bit, as the game plays it at 100% effects: the bus, 0.52, and
 * its −10 dB limiter; casts are centred, so mono loses nothing),
 * OUT/mix-old.wav and OUT/mix-new.wav (four casts at once) and
 * OUT/metrics.json. `fit` is the gain each own sound needs to sit at its
 * slot's target (scripts/skill-sfx/fit-gains.ts writes it in).
 */
import { expect, test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = resolve(process.env.OUT ?? "skill-sfx");
/** Four casts at once, for the mix: yours first, then three others'. */
const MIX = (
  process.env.MIX ?? "static-lance,chestnut-storm,whiteout,hot-coals"
).split(",");

test("render skill sounds", async ({ page }) => {
  test.setTimeout(600_000);
  await page.goto("/");
  const result = await page.evaluate(
    async ({ root, mix }) => {
      const src = (f: string) => `/@fs${root}/${f}`;
      const m = await import(src("tests/visual/sfx-measure.ts"));
      const { sfxLength, isNoise } = await import(
        src("apps/client/src/sfx.ts")
      );
      const { sharedCastRecipeOf, skillSound } = await import(
        src("apps/client/src/sfx-recipes.ts")
      );
      const { SKILL_SOUNDS } = await import(
        src("apps/client/src/skill-sounds/index.ts")
      );
      const SLOT_LOUDNESS = m.SLOT_LOUDNESS;
      const { CHARACTERS } = await import(src("packages/shared/src/index.ts"));
      const noise = m.seedRandom();
      const render = (casts: any[], bus: number | null, channels = 1) =>
        m.renderCasts(casts, noise, bus, channels);
      /** Web Audio nodes a recipe makes when it plays (sfx.ts). */
      const nodesOf = (recipe: any) =>
        1 +
        recipe.layers.reduce(
          (n: number, l: any) =>
            n +
            2 +
            (l.filter ? 1 : 0) +
            (l.flutter ? 3 : 0) +
            (!isNoise(l) && l.wobble ? 2 : 0),
          0,
        );
      const table = {
        old: (id: string) => sharedCastRecipeOf(id),
        new: (id: string) => SKILL_SOUNDS[id],
      } as const;

      const rows: any[] = [];
      const files: Record<string, string> = {};
      for (const c of Object.values(CHARACTERS) as any[])
        for (const a of [c.basic, ...c.skills]) {
          const slot = skillSound(a.id).slot;
          for (const version of ["old", "new"] as const) {
            const recipe = table[version](a.id);
            if (!recipe) continue;
            const bare = await render([{ recipe, at: 0 }], null);
            const heard = await render([{ recipe, at: 0 }], m.SFX_GAIN);
            const measured = await m.measure(bare.buffer);
            files[`${version}/${c.id}-${slot}-${a.id}.wav`] = m.wavBase64(
              heard.buffer,
            );
            const gain = recipe.gain ?? 1;
            rows.push({
              version,
              champion: c.id,
              slot,
              id: a.id,
              name: a.name,
              kind: a.kind,
              seconds: Math.round(sfxLength(recipe) * 100) / 100,
              layers: recipe.layers.length,
              nodes: nodesOf(recipe),
              gain,
              renderMs: Math.round(bare.ms * 10) / 10,
              ...measured,
              fit:
                Math.round(
                  gain *
                    10 ** ((SLOT_LOUDNESS[slot] - measured.phoneDb) / 20) *
                    100,
                ) / 100,
            });
          }
        }

      // Four fighters casting at once in a 2v2: yours centred, the others'
      // at 42% (battle-sounds.ts OTHERS_VOLUME), panned, at the default
      // effects 60%.
      const mixes: any = {};
      for (const version of ["old", "new"] as const) {
        const recipeOf = (id: string) =>
          table[version](id) ?? sharedCastRecipeOf(id);
        const casts = [
          { recipe: recipeOf(mix[0]), at: 0, volume: 1, pan: 0 },
          { recipe: recipeOf(mix[1]), at: 0.05, volume: 0.42, pan: -0.5 },
          { recipe: recipeOf(mix[2]), at: 0.1, volume: 0.42, pan: 0.45 },
          { recipe: recipeOf(mix[3]), at: 0.12, volume: 0.42, pan: 0.2 },
        ];
        const bare = await render(casts, 1, 2);
        const heard = await render(casts, 0.6 * m.SFX_GAIN, 2);
        files[`mix-${version}.wav`] = m.wavBase64(heard.buffer);
        mixes[version] = {
          casts: mix,
          unlimitedPeakDb: (await m.measure(bare.buffer)).peakDb,
          heard: await m.measure(heard.buffer),
        };
      }

      // Cost: rendering every cast offline, as pre-baking them behind the
      // loading screen would.
      const all = (Object.values(CHARACTERS) as any[]).flatMap((c) =>
        [c.basic, ...c.skills].map(
          (a) => SKILL_SOUNDS[a.id] ?? sharedCastRecipeOf(a.id),
        ),
      );
      const t0 = performance.now();
      let samples = 0;
      for (const recipe of all)
        samples += (await render([{ recipe, at: 0 }], null)).buffer.length;
      const bake = {
        sounds: all.length,
        ms: Math.round(performance.now() - t0),
        monoMegabytes: Math.round(((samples * 4) / 1e6) * 10) / 10,
      };
      return { rows, target: SLOT_LOUDNESS, mixes, bake, files };
    },
    { root: ROOT, mix: MIX },
  );

  mkdirSync(join(OUT, "old"), { recursive: true });
  mkdirSync(join(OUT, "new"), { recursive: true });
  for (const [name, b64] of Object.entries(result.files))
    writeFileSync(join(OUT, name), Buffer.from(b64, "base64"));
  const { files, ...metrics } = result;
  writeFileSync(join(OUT, "metrics.json"), JSON.stringify(metrics, null, 2));
  expect(result.rows.length).toBeGreaterThan(90);
});
