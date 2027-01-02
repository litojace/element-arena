import { describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "@arena/shared";
import type { Facing } from "../../apps/client/src/animation/controller";
import {
  bendOf,
  mostLean,
  pushedAside,
  tailLean,
  type TailBend,
} from "../../apps/client/src/animation/tail-bend";
import { SWAY } from "../../apps/client/src/animation/tail-sway";

const BEATS = Array.from({ length: 629 }, (_, i) => i / 100);
const ROWS = Array.from({ length: 101 }, (_, i) => i / 100);
const TAILS = FIGHTER_IDS.flatMap((id): [string, TailBend][] => {
  const bend = bendOf(id);
  return bend ? [[id, bend]] : [];
});

describe("tails that bend", () => {
  it("are the soft ones (owner, 1 Jan)", () => {
    expect(TAILS.map(([id]) => id).sort()).toEqual([
      "auralynx",
      "cindrake",
      "coilemur",
      "pangrove",
      "pyranda",
      "shadopus",
      "tidefin",
      "voltkit",
    ]);
  });

  it.each(TAILS)(
    "%s: still at the root, and further over with every row above",
    (_, bend) => {
      expect(pushedAside(bend, 1)).toBe(0);
      const up = ROWS.toReversed().map((row) => pushedAside(bend, row)),
        steps = up.slice(1).map((aside, i) => aside - up[i]!);
      steps.forEach((step, i) => {
        expect(step).toBeGreaterThanOrEqual(0);
        // (A row's lean: never less than the one's below, nor a corner.)
        if (i) expect(step).toBeGreaterThanOrEqual(steps[i - 1]! - 1e-9);
        if (i) expect(step - steps[i - 1]!).toBeLessThan(0.0003);
        expect(step).toBeLessThanOrEqual(0.01 + 1e-9);
      });
      expect(up.at(-1)).toBeGreaterThan(0.2);
    },
  );

  it.each(TAILS)("%s: the tip comes after the root, without a jump", (_, b) => {
    const peak = (of: (beat: number) => number) =>
      BEATS.reduce((best, beat) => (of(beat) > of(best) ? beat : best));
    const late = peak((beat) => tailLean(b, "down", beat)) - peak(Math.sin);
    expect(late).toBeGreaterThan(0.9);
    expect(late).toBeLessThan(2);
    for (const beat of BEATS) {
      const lean = tailLean(b, "down", beat);
      expect(Math.abs(lean)).toBeLessThanOrEqual(mostLean(b) + 1e-9);
      // (A frame is about 0.05 of a beat.)
      expect(Math.abs(tailLean(b, "down", beat + 0.05) - lean)).toBeLessThan(
        0.02,
      );
    }
  });

  it.each(TAILS)(
    "%s: its tip goes no further behind the head than a stiff one's",
    (_, bend) => {
      // Our right is away from the head from the front, our left from behind.
      for (const [dir, head] of [
        ["down", -1],
        ["left", -1],
        ["right", 1],
        ["up", 1],
      ] as [Facing, number][]) {
        const toHead = (lean: (beat: number) => number) =>
          Math.max(
            ...BEATS.map(
              (beat) =>
                head *
                (Math.sin(beat) * SWAY * 0.9 +
                  lean(beat) * pushedAside(bend, 0)),
            ),
          );
        expect(toHead((beat) => tailLean(bend, dir, beat))).toBeLessThan(
          toHead(() => 0) + 1e-3,
        );
      }
    },
  );
});
