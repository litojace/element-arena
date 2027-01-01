// Measure each of the story's places as the game plays it: its beds through
// the real bed player (sounds/sound-beds.ts), its filters and levels, and
// the effects bus at the default slider, rendered offline in Chromium.
//
// Writes story/comic/soundscapes/places.levels.json: the level through a
// phone speaker's range (300 Hz to 9 kHz) most of the time (`phone`, the
// median 50 ms) and at its loudest 50 ms (`phoneMost`), the same from 200 Hz to
// 2 kHz (`middle`, `middleMost`), the share of the time it is over FLOOR
// there (`busy`), what is above 3 kHz (`shrill`), in full (`full`), and its
// peak, in dBFS; and pop.levels.json, a bubble's pop as a page plays it.
// tests/unit/story-soundscapes.test.ts reads both.
//
//   npx playwright test --config scripts/sounds/playwright.config.ts measure-places
import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const OUT = "apps/client/src/story/comic/soundscapes/places.levels.json";
const POP_OUT = "apps/client/src/story/comic/soundscapes/pop.levels.json";
/** Under this a place is as good as silent, at its beds' own level (dBFS):
 *  20 dB and more under the loudest any may be. */
const FLOOR = -55;
/** The Effects slider as a new player has it (audio.ts `effects`). */
const DEFAULT_SLIDER = 0.6;

test("measure the story's places", async ({ page }) => {
  await page.goto("/");
  const { places: levels, pop } = await page.evaluate(
    async ({ root, slider, floor }) => {
      const load = (path: string) =>
        import(/* @vite-ignore */ `/@fs${root}${path}`);
      const client = "apps/client/src/";
      const [{ SoundBeds }, files, { PLACES }, pops, cues, takes, rungs, m] =
        await Promise.all([
          load(`${client}sounds/sound-beds.ts`),
          load(`${client}sounds/sound-files.ts`),
          load(`${client}story/comic/soundscapes/places.ts`),
          load(`${client}story/comic/bubble-pops.ts`),
          load(`${client}story/comic/comic-sounds.ts`),
          load(`${client}story/comic/cues/takes.ts`),
          load(`${client}story/comic/cues/rungs.ts`),
          load("tests/visual/sfx-measure.ts"),
        ]);
      const decoded = async (id: string): Promise<AudioBuffer> =>
        new OfflineAudioContext(1, 1, m.RATE).decodeAudioData(
          await (await fetch(files.SOUND_FILES[id].url)).arrayBuffer(),
        );
      const buffers = new Map<string, AudioBuffer>();
      for (const id of files.BED_IDS) buffers.set(id, await decoded(id));
      // Past the beds' fade in, then a whole loop of the longest.
      const RISE = 1,
        SECONDS = 36;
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
        out[id] = await m.measureSteady(settled, floor);
      }
      const call = cues.comicCall(
        "bubblePop",
        pops.BUBBLE_POP * rungs.rungGain("bubblePop"),
      );
      // (Its takes are all as loud: sounds/files/story-comic.levels.json.)
      const [take] = takes.cueRecordings("bubblePop") as string[];
      const popped = await m.renderRecording(
        await decoded(take),
        files.SOUND_FILES[take].gain * (call.volume ?? 1),
        slider * m.SFX_GAIN,
      );
      const pop = {
        phoneMost: (await m.measure(popped)).phoneDb,
        middleMost: await m.middleMost(popped),
      };
      return { places: out, pop };
    },
    { root: ROOT, slider: DEFAULT_SLIDER, floor: FLOOR },
  );
  for (const [id, m] of Object.entries(levels))
    console.log(`${id.padEnd(18)} ${JSON.stringify(m)}`);
  console.log(`a pop ${JSON.stringify(pop)}`);
  if (process.env.WRITE === "0") return;
  writeFileSync(ROOT + OUT, JSON.stringify(levels, null, 2) + "\n");
  writeFileSync(ROOT + POP_OUT, JSON.stringify(pop, null, 2) + "\n");
});
