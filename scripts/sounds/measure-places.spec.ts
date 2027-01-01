// Measure each of the story's places as the game plays it: its beds through
// the real bed player (sounds/sound-beds.ts), its filters and levels, and
// the effects bus at the default slider, rendered offline in Chromium.
//
// Writes story/comic/soundscapes/places.levels.json: the level through a
// phone speaker's range (300 Hz to 9 kHz) most of the time (`phone`, the
// median 50 ms) and at its loudest 50 ms (`phoneMost`), what is above 3 kHz
// (`shrill`), in full (`full`), and its peak, in dBFS. tests/unit/story-soundscapes.test.ts reads it.
//
//   npx playwright test --config scripts/sounds/playwright.config.ts measure-places
import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const OUT = "apps/client/src/story/comic/soundscapes/places.levels.json";
/** The Effects slider as a new player has it (audio.ts `effects`). */
const DEFAULT_SLIDER = 0.6;

test("measure the story's places", async ({ page }) => {
  await page.goto("/");
  const levels = await page.evaluate(
    async ({ root, slider }) => {
      const load = (path: string) =>
        import(/* @vite-ignore */ `/@fs${root}${path}`);
      const client = "apps/client/src/";
      const [{ SoundBeds }, files, { PLACES }, m] = await Promise.all([
        load(`${client}sounds/sound-beds.ts`),
        load(`${client}sounds/sound-files.ts`),
        load(`${client}story/comic/soundscapes/places.ts`),
        load("tests/visual/sfx-measure.ts"),
      ]);
      const buffers = new Map<string, AudioBuffer>();
      for (const id of files.BED_IDS)
        buffers.set(
          id,
          await new OfflineAudioContext(1, 1, m.RATE).decodeAudioData(
            await (await fetch(files.SOUND_FILES[id].url)).arrayBuffer(),
          ),
        );
      // Past the beds' fade in, then a whole loop of the longest.
      const RISE = 1,
        SECONDS = 28;
      const out: Record<string, unknown> = {};
      for (const [id, place] of Object.entries(PLACES) as [
        string,
        { beds: unknown[] },
      ][]) {
        const ctx = new OfflineAudioContext(
          1,
          m.RATE * (RISE + SECONDS),
          m.RATE,
        );
        const bus = ctx.createGain();
        bus.gain.value = slider * m.SFX_GAIN;
        bus.connect(ctx.destination);
        const beds = new SoundBeds(
          () => ({ ctx, bus }),
          (bed: string) => buffers.get(bed),
        );
        beds.play(place.beds, 0.1);
        const whole = await ctx.startRendering();
        beds.play([], 0);
        const settled = new AudioBuffer({
          numberOfChannels: 1,
          length: m.RATE * SECONDS,
          sampleRate: m.RATE,
        });
        settled.copyToChannel(
          whole.getChannelData(0).subarray(m.RATE * RISE),
          0,
        );
        out[id] = await m.measureSteady(settled);
      }
      return out;
    },
    { root: ROOT, slider: DEFAULT_SLIDER },
  );
  for (const [id, m] of Object.entries(levels))
    console.log(`${id.padEnd(18)} ${JSON.stringify(m)}`);
  if (process.env.WRITE !== "0")
    writeFileSync(ROOT + OUT, JSON.stringify(levels, null, 2) + "\n");
});
