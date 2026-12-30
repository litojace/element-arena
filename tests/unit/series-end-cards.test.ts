/** How every episode ends (scripts/series): on the whole tune. */
import { expect, test } from "vitest";
import {
  CARD_BREATH,
  endCards,
  STANDS,
  TUNE,
} from "../../scripts/series/engine/end-cards";
import { RATE } from "../../scripts/series/sound/dsp";
import { makeSound } from "../../scripts/series/sound/foley";
import { onPhone } from "../../scripts/series/sound/heard";
import { playMusic } from "../../scripts/series/sound/music";
import { KNOCK_RHYTHM, RINGS_OUT } from "../../scripts/series/sound/tune";

const AT = { asks: 1, no: 3, goesOn: 5 };
const ENDS = AT.goesOn + TUNE.after + TUNE.lasts;
const cards = (ends: number) =>
  endCards(
    {
      asks: { text: "Did you see it?", at: AT.asks },
      no: { text: "No.", at: AT.no },
      goesOn: { text: "PART 2", at: AT.goesOn },
    },
    ends,
    690,
  );
const db = (sound: Float32Array, from: number, to: number) => {
  const some = sound.subarray(from * RATE, to * RATE);
  return (
    10 * Math.log10(some.reduce((sum, v) => sum + v * v, 1e-15) / some.length)
  );
};

test("after the last card comes the whole tune, not one note of it", () => {
  expect(cards(ENDS).music).toEqual([
    { from: AT.goesOn + TUNE.after, to: ENDS, piece: "tune-ends" },
  ]);
});
test("the last word stays until the tune is gone, or the scene is too short", () => {
  expect(cards(ENDS).soundWords.at(-1)).toMatchObject({
    text: "PART 2",
    to: ENDS,
    stays: true,
  });
  expect(() => cards(ENDS - 0.1)).toThrow(/needs until/);
});
test("a card that goes before it can be read stops the film", () => {
  const second = (no: number) => () =>
    endCards(
      {
        asks: { text: "Did you see it?", at: AT.asks },
        no: { text: "No.", at: no },
        goesOn: { text: "PART 2", at: AT.goesOn },
      },
      ENDS,
      690,
    );
  // As short as episode 3 once had them: a second each.
  expect(second(AT.asks + 1.1)).toThrow(/"Did you see it\?" stands 1.00 s/);
  expect(second(AT.goesOn - 1.1)).toThrow(/"No\." stands 1.00 s/);
  expect(second(AT.asks + STANDS + 0.1)).not.toThrow();
});
test("each of its four notes is struck anew, and the last rings out", () => {
  const { sound, lastNote } = playMusic(cards(ENDS).music[0]);
  for (const at of KNOCK_RHYTHM.slice(1))
    expect(db(sound, at + 0.03, at + 0.08)).toBeGreaterThan(
      db(sound, at - 0.05, at) + 2,
    );
  expect(TUNE.lasts - lastNote).toBeGreaterThanOrEqual(RINGS_OUT);
  expect(db(sound, TUNE.lasts - 0.1, TUNE.lasts)).toBeLessThan(
    db(sound, lastNote, lastNote + 0.1) - 40,
  );
});
test("on a phone the last hit is well under the first note", () => {
  const hit = onPhone(makeSound({ kind: "card-goes-on", at: 0 })),
    tune = onPhone(playMusic(cards(ENDS).music[0]).sound),
    starts = CARD_BREATH["card-goes-on"] + TUNE.after;
  expect(db(tune, 0.02, 0.12)).toBeGreaterThan(
    db(hit, starts, starts + 0.1) + 15,
  );
});
