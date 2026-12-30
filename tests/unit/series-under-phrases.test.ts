/** Music under words (scripts/series/sound/under-phrases.ts). */
import { expect, it } from "vitest";
import { RATE } from "../../scripts/series/sound/dsp";
import type { Stereo } from "../../scripts/series/sound/mix";
import { keepUnderPhrases } from "../../scripts/series/sound/under-phrases";

const SECONDS = 2;
const PHRASE = { id: "line", from: 0.5, to: 1.5 };
/** The same in both ears: tones as [pitch in Hz, how loud]. */
const tones = (...all: readonly (readonly [number, number])[]): Stereo => {
  const ear = Float32Array.from({ length: SECONDS * RATE }, (_, i) =>
    all.reduce(
      (sum, [hz, loud]) => sum + loud * Math.sin((2 * Math.PI * hz * i) / RATE),
      0,
    ),
  );
  return [ear, ear.slice()];
};
const loudest = (ear: Float32Array, from: number, to: number) =>
  ear
    .subarray(from * RATE, to * RATE)
    .reduce((top, v) => Math.max(top, Math.abs(v)), 0);

// A voice strong in its tone (500 Hz), far fainter in its consonants (2 kHz).
const VOICE = tones([500, 0.3], [2000, 0.03]);

it("steps back from a voice's consonants, not only from its tone", () => {
  // 17 dB under the voice as a whole, yet over its consonants.
  const music = tones([2000, 0.04]);
  const [beside] = keepUnderPhrases(music, VOICE, [PHRASE]);
  expect(loudest(music[0], 0.8, 1.2)).toBeLessThan(0.02);
  expect(beside.db).toBeLessThan(0);
});
it("leaves music alone that is out of a voice's way", () => {
  const music = tones([500, 0.03]);
  keepUnderPhrases(music, VOICE, [PHRASE]);
  expect(loudest(music[0], 0.8, 1.2)).toBeCloseTo(0.03, 3);
});
