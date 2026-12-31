import { describe, expect, it, vi } from "vitest";
import {
  coatFor,
  type CoatShape,
} from "../../scripts/series/episodes/ep3/cast/coat-shapes";

import { SOFT_COATS } from "../../scripts/series/episodes/ep3/cast/film-looks";
import { closuresAt } from "../../scripts/series/episodes/ep3/props/coat-closures";

vi.mock("phaser", () => ({ default: {} }));

type Worn = Parameters<typeof coatFor>[0];
/** The soles, in the body's own art units. */
const FLOOR = 174;
/** On all fours the sheet is upright: ahead of the belly is the floor. */
const FLOOR_AHEAD = 60;
const legs = [] as unknown as NonNullable<Worn["legs"]>;
const POSES: Record<string, Worn> = {
  stands: { facing: "right" },
  sits: { facing: "right", sits: 1 },
  runs: { facing: "right", legs, pace: { right: 1.2, up: 0 } },
  "faces us": { facing: "down" },
  "sits to us": { facing: "down", sits: 1 },
  "half sits": { facing: "left", sits: 0.5 },
};
/** How long each one's is against Pyranda's (cast/film-looks.ts). */
const LONG = { pyranda: 1, voltkit: 0.92, mossloth: 1.05 } as const;
const points = ({ first, hem, last }: CoatShape) => [...first, ...hem, ...last];

describe("episode 3: what closes a soft coat", () => {
  /** From the side, sitting: a button's height, in art units, and how far the
   *  front's cloth goes from the neck. */
  const BUTTON = 8.6;
  it.each(["voltkit", "mossloth"] as const)(
    "%s sitting: no closure is on another, nor half behind the collar",
    (who) => {
      const { side, seated } = SOFT_COATS[who]!.closed.at,
        { first } = coatFor({ facing: "right", sits: 1 }, LONG[who]),
        long = first.at(-1)![1] - first[0][1],
        /** The collar lies this far down. */
        COLLAR = 14,
        seen = closuresAt(side, seated!, 1)
          .map((v) => v * long)
          .filter((y) => y > COLLAR && y <= long);
      expect(seen).toHaveLength(1);
      expect(closuresAt(side, seated!, 1).length).toBe(side.length);
      for (const y of closuresAt(side, seated!, 1).map((v) => v * long))
        if (y !== seen[0])
          expect(Math.abs(y - seen[0])).toBeGreaterThan(BUTTON);
    },
  );
  it("standing they are where the look has them", () => {
    expect(closuresAt([0.5, 0.9], [0.3, 1.3], 0)).toEqual([0.5, 0.9]);
  });
});
describe("episode 3: a soft coat", () => {
  it.each(Object.entries(POSES))(
    "%s: everybody's hem is above the floor",
    (_, worn) => {
      for (const [who, long] of Object.entries(LONG)) {
        // (As late as the hem can come.)
        const shape = coatFor({ ...worn, hem: { ahead: 7, down: 3.5 } }, long);
        for (const [, y] of points(shape)) expect(y, who).toBeLessThan(FLOOR);
      }
    },
  );
  it("sitting: a longer one lies on the floor in its folds, no lower", () => {
    const sits = { facing: "right", sits: 1 } as const;
    expect(coatFor(sits, LONG.mossloth)).toEqual(coatFor(sits));
  });
  it("is as long as the look says, from the neck on", () => {
    const [own, short] = [1, LONG.voltkit].map((long) =>
      coatFor({ facing: "right" }, long),
    );
    expect(short.first[0]).toEqual(own.first[0]);
    expect(short.hem[2][1]).toBeLessThan(own.hem[2][1] - 3);
    expect(short.hem[2][0]).toBe(own.hem[2][0]);
  });
  it("on all fours: it falls to the belly and not into the floor", () => {
    const shape = coatFor({ facing: "right", legs, tilt: 78 });
    for (const [x] of points(shape)) expect(x).toBeGreaterThan(FLOOR_AHEAD);
  });
  it.each(Object.entries(POSES))(
    "%s: its edges and its hem meet",
    (_, worn) => {
      const { first, hem, last } = coatFor({
        ...worn,
        hem: { ahead: 3, down: 1 },
      });
      expect(hem[0]).toEqual(first.at(-1));
      expect(hem.at(-1)).toEqual(last.at(-1));
    },
  );
  it("is held at the neck: only what hangs comes late", () => {
    const still = coatFor({ facing: "right" }),
      late = coatFor({ facing: "right", hem: { ahead: 5, down: 0 } });
    expect(late.first[0]).toEqual(still.first[0]);
    expect(late.hem[2][0]).toBeLessThan(still.hem[2][0] - 4);
  });
  it("sitting: the hem rides on feet and tail, not where it hung", () => {
    const [hangs, sits] = [0, 1].map((k) =>
      coatFor({ facing: "right", sits: k }),
    );
    expect(sits.hem[0][1]).toBeLessThan(hangs.hem[0][1]);
    expect(sits.hem.at(-1)![1]).toBeLessThan(hangs.hem.at(-1)![1]);
  });
  it("sitting: both feet come out in front of the hem", () => {
    // (From the soles to the ankle, in art units.)
    const ANKLE = { x: 86, y: 145 },
      covers = points(coatFor({ facing: "right", sits: 1 })).filter(
        ([x, y]) => x < ANKLE.x && y > ANKLE.y,
      );
    expect(covers).toEqual([]);
  });
});
