/** What is on the table stays there from one picture to the next, and thunder
 *  gives way to the words after it (scripts/series/episodes/ep1). */
import { expect, test } from "vitest";
import { PEEK } from "../../scripts/series/episodes/ep1/peeking";
import {
  lettersAt,
  POST_BY_BOX,
} from "../../scripts/series/episodes/ep1/letters-on-table";
import { layBeds } from "../../scripts/series/sound/beds";
import type { Sound } from "../../scripts/series/engine/scene";

test("the letters are where the last scene had them till he pulls them nearer", () => {
  expect(lettersAt(0)).toEqual(POST_BY_BOX);
  expect(lettersAt(PEEK.toEar - 0.01)).toEqual(POST_BY_BOX);
  expect(lettersAt(PEEK.toEar)).toBeDefined();
});

/** How strong thunder is from `from` to `to`, with words at 1.5 to 2.5 s. */
function thunder(sound: Partial<Sound>, from: number, to: number) {
  const rate = 48_000,
    ears = [new Float32Array(3 * rate), new Float32Array(3 * rate)] as const;
  const script = {
    ...{ name: "test", seconds: 3, cast: [], camera: [], lines: [] },
    ...{ screams: [], soundWords: [], music: [] },
    sounds: [{ kind: "thunder-near", at: 0, ...sound }],
  };
  layBeds(ears, script, [{ from: 1.5, to: 2.5 }]);
  const heard = ears[0].slice(from * rate, to * rate);
  return Math.sqrt(heard.reduce((sum, v) => sum + v * v, 0) / heard.length);
}
test("a louder thunder may step back further under words", () => {
  const roar = { loud: 2, under: 9.02 };
  expect(thunder(roar, 0, 1) / thunder({}, 0, 1)).toBeCloseTo(2, 1);
  expect(thunder(roar, 1.6, 2.4) / thunder({}, 1.6, 2.4)).toBeCloseTo(1, 1);
});
