/** Thunder gives way to the words after it (scripts/series/sound/beds.ts). */
import { expect, test } from "vitest";
import { layBeds } from "../../scripts/series/sound/beds";
import type { Sound } from "../../scripts/series/engine/scene";

const RATE = 48_000;
/** Thunder alone, with words at 1.5 to 2.5 s. */
function heard(sound: Partial<Sound>) {
  const ears = [
    new Float32Array(3 * RATE),
    new Float32Array(3 * RATE),
  ] as const;
  const script = {
    ...{ name: "test", seconds: 3, cast: [], camera: [], lines: [] },
    ...{ screams: [], soundWords: [], music: [] },
    sounds: [{ kind: "thunder-near", at: 0, ...sound }],
  };
  layBeds(ears, script, [{ from: 1.5, to: 2.5 }]);
  return ears[0];
}
const loudest = (sound: Partial<Sound>) =>
  heard(sound).reduce((top, v) => Math.max(top, Math.abs(v)), 0);
/** How strong it is from `from` to `to`. */
function thunder(sound: Partial<Sound>, from: number, to: number) {
  const part = heard(sound).slice(from * RATE, to * RATE);
  return Math.sqrt(part.reduce((sum, v) => sum + v * v, 0) / part.length);
}
test("a louder thunder may step back further under words", () => {
  const roar = { loud: 2, underMore: 6.02 };
  expect(thunder(roar, 0, 1) / thunder({}, 0, 1)).toBeCloseTo(2, 1);
  expect(thunder(roar, 1.6, 2.4) / thunder({}, 1.6, 2.4)).toBeCloseTo(1, 1);
});
test("and rolls on, louder than it is made, only where it is told to", () => {
  const rolls = [
    { after: 0.5, db: 0 },
    { after: 0.7, db: 6.02 },
    { after: 1, db: 6.02 },
  ];
  expect(thunder({ rolls }, 0, 0.5) / thunder({}, 0, 0.5)).toBeCloseTo(1, 2);
  expect(thunder({ rolls }, 0.7, 1) / thunder({}, 0.7, 1)).toBeCloseTo(2, 1);
});
test("no peak of it is over what it may be", () => {
  expect(loudest({ loud: 3, peaks: -6 })).toBeCloseTo(0.5, 1);
  expect(loudest({ loud: 3 })).toBeGreaterThan(0.6);
});
