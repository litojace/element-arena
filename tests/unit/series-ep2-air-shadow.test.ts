import { describe, expect, it } from "vitest";
import {
  groundUnder,
  solesPastTheBench,
  shadowsInAir,
} from "../../scripts/series/episodes/ep2/kitchen/ground-under";
import {
  BENCH,
  CINDRAKE_WORKS,
} from "../../scripts/series/episodes/ep2/kitchen-map";

const overTheMarble = { x: 0, y: 0.7 },
  onTheFloor = { x: 0, y: 3 };

describe("the shadow of a figure that leaves the ground (episode 2)", () => {
  it.each([
    ["the bench", overTheMarble, BENCH.tall],
    ["the floor", onTheFloor, 0],
  ])(
    "stays on %s, straight below it, however high it is",
    (_, spot, ground) => {
      for (const high of [0.02, 0.3, 0.9, 2]) {
        const [only, ...more] = shadowsInAir({ ...spot, up: ground + high });
        expect(more).toEqual([]);
        expect(only.at).toEqual({ ...spot, up: ground });
      }
    },
  );

  it("gets paler, wider and softer on the way up, from what it is on the ground", () => {
    const all = [0.005, 0.2, 0.5, 0.9].map(
      (up) => shadowsInAir({ ...onTheFloor, up })[0],
    );
    expect(all[0].dark).toBeCloseTo(1, 1);
    expect(all[0].wide).toBeCloseTo(1, 1);
    all.slice(1).forEach((it, i) => {
      expect(it.dark).toBeLessThan(all[i].dark);
      expect(it.wide).toBeGreaterThan(all[i].wide);
      expect(it.core).toBeLessThan(all[i].core);
    });
  });

  it("goes over to the floor as the feet pass the bench's end, never two dark ones", () => {
    const from = { x: BENCH.right - 0.4, up: BENCH.tall + 0.05 };
    for (let k = 0; k <= 1; k += 0.05) {
      const foot = { x: from.x + k, y: 0.2, up: from.up + 0.2 * k },
        parts = shadowsInAir(foot),
        dark = (on: string) => parts.find((it) => it.on === on)?.dark ?? 0;
      expect(dark("floor") + dark("bench")).toBeLessThanOrEqual(1);
      if (foot.x > BENCH.right + 0.25) expect(dark("bench")).toBe(0);
      if (foot.x < BENCH.right - 0.1) expect(dark("floor")).toBe(0);
      for (const { on, at } of parts)
        expect(at).toEqual({ ...foot, up: on === "bench" ? BENCH.tall : 0 });
    }
  });

  it("has a surface under the whole soles of who stands", () => {
    const end = { x: 3.87, up: BENCH.tall };
    expect(solesPastTheBench({ ...end, y: 0.21 }, "oven")).toBe(0);
    expect(solesPastTheBench({ ...end, y: -0.01 }, "oven")).toBeCloseTo(0.2);
    expect(solesPastTheBench({ ...end, y: -0.01, up: 0 }, "oven")).toBe(0);
  });

  it("is none in the air for who stands, on the bench or behind it", () => {
    expect(shadowsInAir({ ...onTheFloor, up: 0 })).toEqual([]);
    for (const spot of [overTheMarble, CINDRAKE_WORKS]) {
      expect(groundUnder({ ...spot, up: BENCH.tall })).toBe(BENCH.tall);
      expect(shadowsInAir({ ...spot, up: BENCH.tall })).toEqual([]);
    }
  });
});
