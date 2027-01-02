// The music the story's comics are read to (music/reading-song.ts) as the
// game plays it, rendered offline in Chromium by the game's own player:
//
// - its joint: the change of the spectrum from one 10 ms to the next where
//   the loop goes round (600 Hz to 6 kHz, mean dB), against every other
//   moment within 8 s of it. A joint nobody hears is like the others.
// - how far it goes down under a place that sounds now and then, the surf,
//   for how much of the time, and how long its shortest way down and back
//   takes (give-way.ts).
// - how much louder the music bus's limiter makes it, its make-up gain: what
//   scripts/music/story-reading/cut.py counts on for its level (BUS).
//
//   npx playwright test --config scripts/sounds/playwright.config.ts measure-reading
//
// OUT=<folder> keeps what it rendered, as raw 32-bit floats at 48 kHz.
import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { withReadingMusic } from "../comic-clip/stepped";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));

test("measure the reading music", async ({ page }) => {
  await withReadingMusic(page);
  await page.goto("/");
  const measured = await page.evaluate(async (root) => {
    const load = (path: string) =>
      import(/* @vite-ignore */ `/@fs${root}${path}`);
    const client = "apps/client/src/";
    const [{ ReadingSong }, { READING_MUSIC }, { SoundBeds }, files, audio] =
      await Promise.all([
        load(`${client}music/reading-song.ts`),
        load(`${client}story/comic/reading-music.ts`),
        load(`${client}sounds/sound-beds.ts`),
        load(`${client}sounds/sound-files.ts`),
        load(`${client}audio.ts`),
      ]);
    const RATE = 48000;
    const surf = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(
      await (
        await fetch(files.SOUND_FILES["story-bed-surf"].url)
      ).arrayBuffer(),
    );
    /** `seconds` of a piece from `at` s into it, past its rise; with a place
     *  that sounds (not itself heard), or without the bus's limiter, if
     *  asked. */
    const play = async (
      track: { loop: { from: number; to: number } },
      at: number,
      seconds: number,
      { place = false, limited = true } = {},
    ) => {
      const RISEN = 6;
      const ctx = new OfflineAudioContext(2, RATE * (seconds + RISEN), RATE);
      const bus = ctx.createGain();
      bus.gain.value = audio.musicLevel(audio.MUSIC_DEFAULT);
      bus.connect(
        limited ? audio.limiter(ctx, audio.MUSIC_LIMIT) : ctx.destination,
      );
      const beds = new SoundBeds(
        () => ({ ctx, bus: ctx.createGain() }),
        () => surf,
      );
      if (place) beds.play([{ bed: "story-bed-surf", volume: 0.355 }], 0.1);
      const song = new ReadingSong(
        () => ctx,
        () => bus,
        () => beds.heardThrough,
        () => {},
      );
      const long = track.loop.to - track.loop.from;
      // (Its place is its own to keep: one that starts later in its loop.)
      song.places.set(
        (track as never as { url: string }).url,
        (at - RISEN + long) % long,
      );
      await song.play(track);
      const whole = await ctx.startRendering();
      song.leave();
      beds.play([], 0);
      const [l, r] = [0, 1].map((c) =>
        whole.getChannelData(c).subarray(RISEN * RATE),
      );
      return l.map((v, i) => (v + r[i]) / 2);
    };
    /** What of it lies from `low` to `high` Hz. */
    const band = async (pcm: Float32Array, low: number, high: number) => {
      const ctx = new OfflineAudioContext(1, pcm.length, RATE);
      const source = ctx.createBufferSource();
      source.buffer = new AudioBuffer({ length: pcm.length, sampleRate: RATE });
      source.buffer.copyToChannel(pcm as Float32Array<ArrayBuffer>, 0);
      let last: AudioNode = source;
      for (const [type, hz] of [
        ["highpass", low],
        ["highpass", low],
        ["lowpass", high],
      ] as const) {
        const filter = ctx.createBiquadFilter();
        filter.type = type;
        filter.frequency.value = hz;
        last = last.connect(filter);
      }
      last.connect(ctx.destination);
      source.start();
      return (await ctx.startRendering()).getChannelData(0);
    };
    const db = (v: number) => 20 * Math.log10(v + 1e-9);
    const levels = (pcm: Float32Array, step: number) =>
      Array.from({ length: Math.floor(pcm.length / step) }, (_, i) => {
        let sum = 0;
        for (const v of pcm.subarray(i * step, (i + 1) * step)) sum += v * v;
        return db(Math.sqrt(sum / step));
      });
    const whole = (pcm: Float32Array) => levels(pcm, pcm.length)[0];
    const at = (values: number[], share: number) =>
      +[...values]
        .sort((a, b) => a - b)
        [Math.floor((values.length - 1) * share)].toFixed(1);
    /** The shortest time (s) a dip takes between its top and its bottom. */
    const ways = (dips: number[]) => {
      const took = { down: Infinity, back: Infinity };
      let last: { deep: boolean; i: number } | undefined;
      dips.forEach((d, i) => {
        if (d > 0.6 && d < 5.4) return;
        const deep = d >= 5.4;
        if (last && last.deep !== deep) {
          const way = deep ? "down" : "back";
          took[way] = Math.min(took[way], (i - last.i) / 20);
        }
        last = { deep, i };
      });
      return took;
    };
    const BANDS = [600, 900, 1300, 1900, 2800, 4200, 6000];
    const out: Record<string, object> = {};
    const kept: Record<string, number[]> = {};
    for (const [chapter, track] of Object.entries(READING_MUSIC) as [
      string,
      { loop: { from: number; to: number } },
    ][]) {
      const long = track.loop.to - track.loop.from;
      const joint = await play(track, long - 8, 16);
      const bare = await play(track, long - 8, 16, { limited: false });
      const bands = await Promise.all(
        BANDS.slice(1).map(async (high, b) =>
          levels(await band(joint, BANDS[b], high), RATE / 100),
        ),
      );
      const change = bands[0]
        .map((_, i) =>
          i
            ? bands.reduce((s, b) => s + Math.abs(b[i] - b[i - 1]), 0) /
              bands.length
            : 0,
        )
        .slice(1);
      const alone = levels(
        await band(await play(track, 0, long), 300, 9000),
        RATE / 20,
      );
      const under = levels(
        await band(await play(track, 0, long, { place: true }), 300, 9000),
        RATE / 20,
      );
      const dips = alone.map((v, i) => v - under[i]);
      out[chapter] = {
        joint: +Math.max(...change.slice(797, 802)).toFixed(1),
        makeUp: +(whole(joint) - whole(bare)).toFixed(2),
        elsewhere: { median: at(change, 0.5), most: at(change, 1) },
        // (Waves come and go: it is down for them, and back between.)
        underSurf: {
          most: at(dips, 1),
          median: at(dips, 0.5),
          downFor: +(dips.filter((d) => d > 1).length / dips.length).toFixed(2),
          ...ways(dips),
        },
      };
      kept[chapter] = Array.from(joint);
    }
    return { out, kept };
  }, ROOT);
  console.log(JSON.stringify(measured.out, null, 2));
  if (process.env.OUT)
    for (const [chapter, pcm] of Object.entries(measured.kept))
      writeFileSync(
        join(process.env.OUT, `reading-${chapter}-joint.f32`),
        Buffer.from(Float32Array.from(pcm).buffer),
      );
});
