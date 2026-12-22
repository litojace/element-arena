import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { openHub } from "./helpers";

/**
 * The finale's last note has no gap (story/finale/last-note.ts): the seven
 * held notes hand over to the eighth, which carries them on. Rendered
 * offline with the game's own code and recordings, the press at any moment
 * of the loop.
 */
const ROOT = resolve(import.meta.dirname, "../..");
/** When the press comes (s): once the seven are in (HELD_FADE_IN), on to the loop's seam and past it. */
const PRESSES = [0.3, 1.3, 2.9, 4.4, 5.95, 13.2];
/** The five notes that stay (Hz): FA and TI let go. */
const STAY = [130.81, 196, 293.66, 440, 659.26];

test("the seven hand over to the eighth without a gap", async ({ page }) => {
  await openHub(page);
  const seams = await page.evaluate(
    async ({ root, presses, stay }) => {
      const src = (f: string) =>
        import(/* @vite-ignore */ `/@fs${root}/apps/client/src/${f}`);
      const { SOUND_FILES } = await src("sounds/sound-files.ts");
      const { holdSound } = await src("sounds/held-sound.ts");
      const { HAND_OVER_SECONDS } = await src("story/finale/last-note.ts");
      const RATE = 48000,
        WINDOW = 0.05;
      const decode = async (id: string) =>
        new OfflineAudioContext(1, 1, RATE).decodeAudioData(
          await (await fetch(SOUND_FILES[id].url)).arrayBuffer(),
        );
      const seven = await decode("story-seven-held"),
        eighth = await decode("story-eighth-note");
      const render = async (press: number) => {
        const ctx = new OfflineAudioContext(1, (press + 3) * RATE, RATE);
        const { gain, loop } = SOUND_FILES["story-seven-held"];
        const held = holdSound(ctx, ctx.destination, seven, loop, gain, 0);
        void ctx.suspend(press).then(() => {
          const note = ctx.createBufferSource(),
            level = ctx.createGain();
          note.buffer = eighth;
          level.gain.value = SOUND_FILES["story-eighth-note"].gain;
          note.connect(level).connect(ctx.destination);
          note.start(ctx.currentTime + 0.005);
          held.end(HAND_OVER_SECONDS);
          void ctx.resume();
        });
        return (await ctx.startRendering()).getChannelData(0);
      };
      const rms = (y: Float32Array, from: number, seconds: number) => {
        let sum = 0;
        const a = Math.round(from * RATE),
          n = Math.round(seconds * RATE);
        for (let i = a; i < a + n; i++) sum += y[i] ** 2;
        return Math.sqrt(sum / n);
      };
      /** How strongly one note sounds in the 0.2 s round `at`. */
      const strength = (y: Float32Array, hz: number, at: number) => {
        const n = 0.2 * RATE,
          a = Math.max(0, Math.round(at * RATE - n / 2));
        let re = 0,
          im = 0;
        for (let i = 0; i < n; i++) {
          const w = 1 - Math.cos((2 * Math.PI * i) / n),
            t = (2 * Math.PI * hz * i) / RATE;
          re += y[a + i] * w * Math.cos(t);
          im += y[a + i] * w * Math.sin(t);
        }
        return Math.hypot(re, im) / n;
      };
      const chord = (y: Float32Array, at: number) =>
        Math.hypot(...stay.map((hz) => strength(y, hz, at)));
      // The chord held, over a whole loop: its steady loudness.
      const steady = await render(8);
      const waiting = rms(steady, 1, 6);
      const beats = Array.from({ length: 60 }, (_, i) =>
        chord(steady, 1 + i / 10),
      );
      const out = [];
      for (const press of presses) {
        const y = await render(press);
        const loud: number[] = [],
          chords: number[] = [];
        for (let t = press; t < press + 1.5; t += WINDOW)
          loud.push(rms(y, t, WINDOW) / waiting);
        for (let t = press + 0.1; t < press + 1.5; t += WINDOW)
          chords.push(chord(y, t) / Math.min(...beats));
        out.push({
          press,
          quietest: Math.min(...loud),
          chord: Math.min(...chords),
        });
      }
      return out;
    },
    { root: ROOT, presses: PRESSES, stay: STAY },
  );
  console.log(JSON.stringify(seams));
  for (const { press, quietest, chord } of seams) {
    // Never quieter than the waiting chord, bar its own beating...
    expect(quietest, `the sound after a press at ${press} s`).toBeGreaterThan(
      0.8,
    );
    // ...and the chord itself goes on under the bell.
    expect(chord, `the chord after a press at ${press} s`).toBeGreaterThan(0.6);
  }
});
