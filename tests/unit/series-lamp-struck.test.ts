/** The lamp goes out because lightning strikes close by, not by itself: the
 *  owner, 31 December (episode 1, the first knock). */
import { expect, test } from "vitest";
import {
  BEATS,
  FIRST_KNOCK,
} from "../../scripts/series/episodes/ep1/first-knock";
import { fromDb, RATE } from "../../scripts/series/sound/dsp";
import { layBeds } from "../../scripts/series/sound/beds";

test("the knock, the light, the crack, the lamp: one after the other", () => {
  const { knock, strikes, cracks, lampJerks, lampOut, scream, polite } = BEATS;
  const order = [knock, strikes, cracks, lampJerks, lampOut, scream, polite];
  expect(order).toEqual([...order].sort((a, b) => a - b));
  // (The knock is the box's own: nothing on it.)
  expect(strikes - knock).toBeGreaterThanOrEqual(0.3);
  expect(cracks - strikes).toBeLessThanOrEqual(0.1);
});
test("that thunder is heard right after the knock, and gone by the next words", () => {
  const ears = [0, 1].map(
    () => new Float32Array(BEATS.seconds * RATE),
  ) as unknown as [Float32Array, Float32Array];
  const thunder = FIRST_KNOCK.sounds.filter(
    (s) =>
      s.kind.endsWith("-knock") ||
      (s.kind === "thunder-near" && s.at > BEATS.knock),
  );
  layBeds(ears, { ...FIRST_KNOCK, sounds: thunder }, []);
  const loudest = (from: number, to: number) =>
    ears[0]
      .slice(from * RATE, to * RATE)
      .reduce((top, v) => Math.max(top, Math.abs(v)), 0);
  expect(loudest(BEATS.knock, BEATS.strikes)).toBe(0);
  expect(loudest(BEATS.cracks, BEATS.cracks + 0.3)).toBeGreaterThan(fromDb(-3));
  expect(loudest(BEATS.cries, BEATS.raps[0])).toBeLessThan(fromDb(-60));
});
