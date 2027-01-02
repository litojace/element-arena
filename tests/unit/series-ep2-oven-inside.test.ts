import { FLAMES } from "../../scripts/series/episodes/ep2/kitchen/oven-flames";
/** What is inside the oven shows through its mouth alone, never beside the
 *  oven (shot 37: its bricks stood in the room to the left of it). */
import { describe, expect, it } from "vitest";
import { BENCH, OVEN } from "../../scripts/series/episodes/ep2/kitchen-map";
import { COALS } from "../../scripts/series/episodes/ep2/kitchen/oven-coals";
import {
  type Log,
  LOWER,
  UPPER,
} from "../../scripts/series/episodes/ep2/kitchen/oven-logs";
import type { Lens } from "../../scripts/series/episodes/ep2/kitchen/lens";
import { seen } from "../../scripts/series/episodes/ep2/kitchen/lens";
import { roundInPicture } from "../../scripts/series/episodes/ep2/kitchen/round-in-picture";
import { FRAME } from "../../scripts/series/engine/camera";

const { face, mouth, front, tall } = OVEN;
/** Close by the oven's near side, looking at its face aslant. */
const ASLANT: Lens = {
  eye: { x: face + 3, y: mouth.front + 1.5, up: 1 },
  looks: "oven",
  focal: 1500,
  middle: { x: 540, y: 960 },
};
const edge = (up: number) => [
  { x: face, y: mouth.back, up },
  { x: face, y: mouth.front, up },
];
const MOUTH = [...edge(0.5), ...edge(0.5 + mouth.tall)];

describe("the box of the picture round the oven's mouth", () => {
  it("holds all of the mouth and ends within the oven's face", () => {
    const box = roundInPicture(ASLANT, MOUTH)!;
    const inPicture = (y: number, up: number) => {
      const p = seen(ASLANT, { x: face, y, up });
      return { x: p.x / p.far, y: FRAME.height - p.y / p.far };
    };
    for (const { y, up } of MOUTH) {
      const p = inPicture(y, up);
      expect(p.x).toBeGreaterThanOrEqual(box.x);
      expect(p.x).toBeLessThanOrEqual(box.x + box.wide);
      expect(p.y).toBeGreaterThanOrEqual(box.y);
      expect(p.y).toBeLessThanOrEqual(box.y + box.tall);
    }
    expect(box.x).toBeGreaterThan(inPicture(front, tall).x);
  });
  it("is none when some of it is behind the lens", () => {
    const behind = { x: ASLANT.eye.x + 1, y: 0, up: 1 };
    expect(roundInPicture(ASLANT, [...MOUTH, behind])).toBeUndefined();
  });
});

describe("the logs in the oven", () => {
  const apart = (a: Log, b: Log) =>
    Math.hypot(a.to.y - b.to.y, a.to.up - b.to.up);
  it("lie on its floor below", () => {
    for (const { from, to, thick } of LOWER) {
      expect(from.up).toBe(to.up);
      expect(to.up - thick).toBeCloseTo(BENCH.tall);
    }
  });
  it("lie above on two others, as far out as one sees them", () => {
    for (const it of UPPER) {
      const under = LOWER.filter(
        (log) => Math.abs(apart(it, log) - it.thick - log.thick) < 1e-9,
      );
      expect(under).toHaveLength(2);
      expect(Math.max(...under.map(({ to }) => to.x))).toBeGreaterThan(it.to.x);
    }
  });
  it("end behind the mouth, whole", () => {
    for (const { to, thick } of [...LOWER, ...UPPER]) {
      expect(to.x).toBeLessThan(face);
      expect(to.y - thick).toBeGreaterThan(mouth.back);
      expect(to.y + thick).toBeLessThan(mouth.front);
    }
  });
});

describe("the coals in the oven", () => {
  it("lie on its floor behind the mouth, none by the back wall", () => {
    for (const { x, y } of COALS) {
      expect(x).toBeLessThan(face);
      expect(x).toBeGreaterThan(face - 0.8);
      expect(y).toBeGreaterThan(mouth.back);
      expect(y).toBeLessThan(mouth.front);
    }
  });
  it("are of many sizes and in no row", () => {
    const sizes = COALS.map(({ size }) => size);
    expect(Math.max(...sizes) / Math.min(...sizes)).toBeGreaterThan(2.5);
    for (const key of ["x", "y"] as const)
      expect(
        new Set(COALS.map((it) => it[key].toFixed(3))).size,
      ).toBeGreaterThan(COALS.length * 0.8);
  });
});

describe("the tall flames beside the logs, seen from the side", () => {
  const { side } = FLAMES.behind;
  it("have their round ends behind coals", () => {
    expect(side.sinks).toBeGreaterThan(0.05);
    const nearer = COALS.filter(
      ({ x, y }) => x > face - 0.2 && y > side.deep && y < side.deep + 0.2,
    );
    expect(nearer.length).toBeGreaterThan(3);
  });
});
