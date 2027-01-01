/** The scores of the series (scripts/series/sound/score): the players are in
 *  tune, the beat follows the picture, and where nobody plays nobody does. */
import { expect, test } from "vitest";
import { RATE, samples } from "../../scripts/series/sound/dsp";
import {
  barsAt,
  beatsIn,
  tempoOf,
  timeOf,
} from "../../scripts/series/sound/score/beats";
import {
  FIRST_PUSH,
  inOrder,
  KITCHEN,
  SECOND_PUSH,
} from "../../scripts/series/sound/score/marks";
import { hertz } from "../../scripts/series/sound/score/notes";
import { SCORED_PIECES } from "../../scripts/series/sound/score/pieces";
import { bowed, LONG, plucked } from "../../scripts/series/sound/score/strings";
import { onPhone } from "../../scripts/series/sound/heard";
import { kettledrum } from "../../scripts/series/sound/score/drums";
import {
  overtonesOf,
  roomFrom,
} from "../../scripts/series/sound/score/overtones";
import { theStage } from "../../scripts/series/sound/score/stage";
import { brass, reed } from "../../scripts/series/sound/score/winds";

/** How strongly a tone of that pitch is in a sound, after its attack. */
function toneIn(sound: Float32Array, hz: number) {
  let re = 0,
    im = 0;
  for (let i = samples(0.06); i < sound.length; i++) {
    const turn = (2 * Math.PI * hz * i) / RATE;
    re += sound[i] * Math.cos(turn);
    im += sound[i] * Math.sin(turn);
  }
  return Math.hypot(re, im);
}
const cents = Array.from({ length: 41 }, (_, i) => (i - 20) * 5);
/** How far off its pitch it is, in cents, by its strongest tone near it. */
const offBy = (sound: Float32Array, high: number) =>
  cents
    .map((off) => ({ off, k: toneIn(sound, hertz(high + off / 100)) }))
    .reduce((best, it) => (it.k > best.k ? it : best)).off;

test.each([
  ["a low pluck", -17, { rings: 0.55, bright: 0.45 }],
  ["a high pluck", 19, { rings: 0.5, bright: 0.6 }],
])("%s is in tune", (_, high, how) => {
  const sound = plucked({ at: 0, high, for: 0.5 }, how, 3);
  expect(Math.abs(offBy(sound, high))).toBeLessThanOrEqual(10);
});
test.each([
  ["reed", reed({ at: 0, high: 7, for: 0.5 }, 3), 7],
  ["horns", brass({ at: 0, high: -5, for: 0.5 }, { bright: 0.5 }, 3), -5],
  ["bows", bowed({ at: 0, high: 7, for: 0.8 }, LONG, 3), 7],
] as const)("the %s are in tune", (_, sound, high) => {
  expect(Math.abs(offBy(sound, high))).toBeLessThanOrEqual(10);
});

test("a beat falls on both ends of a stretch, as near the tempo as it can", () => {
  const bars = barsAt(2, 5.1, 150);
  expect(bars.beats).toBe(8);
  expect(timeOf(bars, 0)).toBe(2);
  expect(timeOf(bars, bars.beats)).toBeCloseTo(5.1);
  expect(tempoOf(bars)).toBeCloseTo(154.8, 1);
  expect(beatsIn(bars, 0.5)).toHaveLength(16);
});

test("nobody plays in a rest, and what rings is damped", () => {
  const stage = theStage(1, [{ from: 0.4, to: 0.6 }]),
    long = new Float32Array(samples(0.8)).fill(1);
  stage.play(long, 0.1, { pan: 0, db: 0 });
  stage.play(long, 0.5, { pan: 0, db: 0 });
  // (The hall's echo is all that is left.)
  const [ear] = stage.heard();
  expect(Math.abs(ear[samples(0.3)])).toBeGreaterThan(0.6);
  expect(Math.abs(ear[samples(0.55)])).toBeLessThan(0.1);
  expect(Math.abs(ear[samples(0.9)])).toBeLessThan(0.1);
});

test("a moment that is missing or out of order is named", () => {
  expect(() => inOrder(FIRST_PUSH, { grabs: 0 })).toThrow(/"lunges"/);
  const back = Object.fromEntries(FIRST_PUSH.map((name, i) => [name, i]));
  expect(() => inOrder(FIRST_PUSH, { ...back, caught: 0 })).toThrow(
    /"caught".*"backsAway"/,
  );
});

test.each(Object.keys(SCORED_PIECES))(
  "%s plays to other times of the picture too",
  (name) => {
    const names = name.includes("kitchen")
        ? KITCHEN
        : name.includes("first")
          ? FIRST_PUSH
          : SECOND_PUSH,
      every = 0.6,
      evenly = Object.fromEntries(names.map((it, i) => [it, i * every])),
      // (The breath before the bang is always a short one.)
      marks =
        "bursts" in evenly ? { ...evenly, hush: evenly.bursts - 0.25 } : evenly,
      { sound, other } = SCORED_PIECES[name]({
        ...{ seconds: names.length * every, stops: true, marks },
      });
    for (const ear of [sound, other!]) {
      expect(ear).toHaveLength(samples(names.length * every));
      expect(ear.every(Number.isFinite)).toBe(true);
    }
  },
  60_000,
);

/** The power of a sound, in dB. */
const power = (sound: Float32Array) =>
  10 * Math.log10(sound.reduce((sum, v) => sum + v * v, 0) / sound.length);
test.each([
  ["kettledrum", kettledrum({ at: 0, high: -17, for: 0.5 }, 3)],
  ["tuba", brass({ at: 0, high: -17, for: 0.5 }, { bright: 0.28 }, 3)],
  ["low bow", bowed({ at: 0, high: -12, for: 0.5 }, LONG, 3)],
] as const)("a phone gives more of a low %s with its overtones", (_, low) => {
  const over = overtonesOf(low),
    both = low.map((v, i) => v + over[i]);
  expect(power(onPhone(both)) - power(onPhone(low))).toBeGreaterThan(3);
});

test("the overtones are gone under every word, and back after it", () => {
  const room = roomFrom([
    { from: 1, to: 2 },
    { from: 2.05, to: 3 },
  ]);
  expect([0.5, 1, 1.5, 2.9, 3.5].map(room)).toEqual([1, 0, 0, 0, 1]);
});

test.each(["caper-kitchen", "fuse-kitchen"])(
  "%s is dead when the music has to be",
  (name) => {
    const marks = Object.fromEntries(KITCHEN.map((it, i) => [it, i * 0.8])),
      { sound } = SCORED_PIECES[name]({
        ...{ seconds: marks.dead + 1, stops: true, marks },
      }),
      last = sound.slice(samples(marks.dead + 0.6));
    expect(power(last)).toBeLessThan(-60);
  },
);
