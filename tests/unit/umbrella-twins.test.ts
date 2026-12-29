import { describe, expect, it } from "vitest";
import {
  CANOPIES,
  CROWN,
  ROD,
} from "../../apps/client/src/boss-redesign/twins-umbrella/shape";
import { stageAt, type G } from "../../apps/client/src/skins/signature/shapes";
import {
  clothForm,
  CRACKLE,
  FIZZ,
  heldAt,
  POLES,
  sheet,
} from "../../apps/client/src/skins/signature/umbrella-forms";
import {
  putAt,
  spotOf,
  umbrellaTwin,
  type Pose,
} from "../../apps/client/src/skins/signature/umbrella-twins";
import { recorder } from "./fx-recorder";

/** The little Storm Twins of an entrance and a victory are the raid's pair. */
const TWINS = [FIZZ, CRACKLE];
const POSE: Pose = {
  at: { x: 0, y: -60 },
  size: 1,
  lean: 0,
  hit: 0,
  mood: "ready",
  shown: 1,
};
const wide = (pts: { x: number }[]) =>
  Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x));

describe("the two little umbrellas", () => {
  it.each(TWINS)("$pre has the boss's own cloth", (o) => {
    for (const hold of ["own", "blown"] as const) {
      const { sides } = clothForm(o.pre, hold, false),
        c = CANOPIES[o.pre][hold];
      expect(wide(sides) / sheet / 2).toBeGreaterThan(c.wide(0) * 0.8);
      expect(wide(sides) / sheet / 2).toBeLessThan(c.wide(0) * 1.05);
    }
  });

  it("are told apart by outline: Fizz wide, Crackle narrow and taller", () => {
    const span = (o: typeof FIZZ) => wide(clothForm(o.pre, "own", false).hem),
      tall = (o: typeof FIZZ) => -POLES[o.pre].tip.y;
    expect(span(FIZZ)).toBeGreaterThan(span(CRACKLE) * 1.3);
    expect(tall(CRACKLE)).toBeGreaterThan(tall(FIZZ));
    expect(tall(CRACKLE) - tall(FIZZ)).toBeCloseTo(
      (CROWN.ck - CROWN.fz) * sheet,
      0,
    );
    expect(ROD).toBeGreaterThan(0);
  });

  it.each(TWINS)("$pre turns inside out without a jump", (o) => {
    const steps = Array.from(
      { length: 41 },
      (_, i) => heldAt(o.pre, "blown", i / 40, false).hem,
    );
    for (let i = 1; i < steps.length; i++)
      steps[i].forEach((p, j) => {
        const q = steps[i - 1][j];
        expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeLessThan(2);
      });
  });

  it.each(TWINS)("$pre is put with its crook, or its tip, on a point", (o) => {
    const to = { x: 31, y: -47 };
    for (const spot of ["hook", "tip"] as const) {
      const body = { size: 0.7, lean: 0.9 * o.way, hit: 0.4 },
        there = spotOf(
          o,
          { ...POSE, ...body, at: putAt(o, body, spot, to) },
          spot,
        );
      expect(there.x).toBeCloseTo(to.x, 6);
      expect(there.y).toBeCloseTo(to.y, 6);
    }
  });

  it.each(TWINS)("$pre is drawn whole, plain or not", (o) => {
    for (const plain of [false, true]) {
      const r = recorder(0.5);
      umbrellaTwin(r.g as unknown as G, stageAt(0, 0, 1), o, POSE, plain);
      const { minY, maxY } = r.bounds();
      // From the bead on its rod to the foot of its crook.
      expect(maxY - minY).toBeGreaterThan(
        (CROWN[o.pre] + ROD - 8) * sheet * 0.95,
      );
    }
  });
});
