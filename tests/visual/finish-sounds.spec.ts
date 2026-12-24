/**
 * The knockout finishes' recordings, played in Chromium and measured
 * (tests/visual/sfx-measure.ts): each sits at the level of the recipe it
 * stands in for, and, as a fight plays both, under the knockout's own
 * recordings (game-audio/fight-sounds.ts), so a finish never covers the hit
 * that earned it.
 */
import { expect, test } from "@playwright/test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

test("the finishes' sounds sit at their recipes' level, under the knockout's own", async ({
  page,
}) => {
  await page.goto("/");
  const { rows, knockout } = await page.evaluate(async (root) => {
    const src = (f: string) => `/@fs${root}/${f}`;
    const m = await import(src("tests/visual/sfx-measure.ts"));
    const { SOUND_FILES } = await import(
      src("apps/client/src/sounds/sound-files.ts")
    );
    const { FINISH_RECIPES } = await import(
      src("apps/client/src/sounds/knockout-sounds.ts")
    );
    const { FIGHT_SOUNDS } = await import(
      src("apps/client/src/game-audio/fight-sounds.ts")
    );
    const { gainFor } = await import(
      src("apps/client/src/skill-audio/clip-picker.ts")
    );
    const decode = async (url: string) =>
      new OfflineAudioContext(1, m.RATE, m.RATE).decodeAudioData(
        await (await fetch(url)).arrayBuffer(),
      );
    /** A recording at `gain` in the middle of the panner (audio.ts startClip). */
    const playedDb = async (
      buffer: AudioBuffer,
      gain: number,
      { at, length } = { at: 0, length: buffer.duration },
    ) => {
      const ctx = new OfflineAudioContext(
        1,
        Math.ceil((length + 0.1) * m.RATE),
        m.RATE,
      );
      const source = ctx.createBufferSource(),
        level = ctx.createGain();
      source.buffer = buffer;
      level.gain.value = gain;
      source
        .connect(level)
        .connect(ctx.createStereoPanner())
        .connect(ctx.destination);
      source.start(0, at, length);
      return (await m.measure(await ctx.startRendering())).phoneDb as number;
    };
    const recipeDb = async (recipe: unknown) =>
      (await m.measure((await m.renderCasts([{ recipe, at: 0 }], null)).buffer))
        .phoneDb as number;
    const rows = [];
    for (const [id, recipe] of Object.entries(FINISH_RECIPES)) {
      const file = SOUND_FILES[id];
      const recording = await decode(file.url);
      const raw = (await m.measure(recording)).phoneDb as number;
      rows.push({
        id,
        raw,
        level: raw + 20 * Math.log10(file.gain),
        recipe: await recipeDb(recipe),
        played: await playedDb(recording, file.gain),
      });
    }
    // The quietest of the three: yours, your own fall, one between others.
    const { sheet, parts } = FIGHT_SOUNDS;
    const sounds = await decode(sheet.url);
    const levels: number[] = [];
    for (const { clips, db } of [
      parts["ko-yours"],
      parts["ko-you"],
      parts["ko-other"],
    ]) {
      const clip = sheet.clips[clips[0]];
      levels.push(await playedDb(sounds, gainFor(db, clip), clip));
    }
    return { rows, knockout: Math.min(...levels) };
  }, ROOT);
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) {
    const where = `${r.id}: ${JSON.stringify(r)}, the knockout ${knockout}`;
    expect(Math.abs(r.level - r.recipe), where).toBeLessThanOrEqual(1);
    expect(r.played, where).toBeLessThan(knockout - 3);
  }
});
