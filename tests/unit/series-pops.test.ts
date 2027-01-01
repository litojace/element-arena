import { describe, expect, it } from "vitest";
import {
  parted,
  popsIn,
  type Gray,
  type Pop,
} from "../../scripts/series/continuity/pops";

const GRID = { wide: 90, high: 160 };
interface Thing {
  x: number;
  y: number;
}
/** A gray floor with its grain, and a dark thing of 12 by 12 on it. */
function frame(thing?: Thing, camera = 0): Gray {
  const gray = new Uint8Array(GRID.wide * GRID.high);
  for (let y = 0; y < GRID.high; y++)
    for (let x = 0; x < GRID.wide; x++)
      gray[y * GRID.wide + x] =
        thing &&
        x >= thing.x &&
        x < thing.x + 12 &&
        y >= thing.y &&
        y < thing.y + 12
          ? 40
          : 150 + 10 * Math.sin((x + camera) / 7);
  return gray;
}
const shot = (at: (i: number) => Thing | undefined, camera = 0) =>
  Array.from({ length: 12 }, (_, i) => frame(at(i), i * camera));
const spot = { x: 30, y: 60 };

describe("a pop inside a shot", () => {
  it("names a thing that is gone from one frame to the next, and where", () => {
    const [pop, ...more] = popsIn(
      shot((i) => (i < 6 ? spot : undefined)),
      GRID,
    );
    expect(more).toEqual([]);
    expect(pop.frame).toBe(6);
    expect(pop.from.x * GRID.wide).toBeLessThanOrEqual(spot.x);
    expect(pop.to.x * GRID.wide).toBeGreaterThanOrEqual(spot.x + 12);
    expect(pop.to.y * GRID.high).toBeLessThan(spot.y + 24);
  });
  it("names one that appears, and one that jumps", () => {
    const comes = popsIn(
      shot((i) => (i < 4 ? undefined : spot)),
      GRID,
    );
    expect(comes.map((it) => it.frame)).toEqual([4]);
    const jumps = popsIn(
      shot((i) => (i < 7 ? spot : { ...spot, x: 60 })),
      GRID,
    );
    expect(new Set(jumps.map((it) => it.frame))).toEqual(new Set([7]));
  });
  it("names it under a camera that moves, too", () => {
    const pops = popsIn(
      shot((i) => (i < 6 ? spot : undefined), 0.3),
      GRID,
    );
    expect(pops.map((it) => it.frame)).toEqual([6]);
  });
  it("leaves alone what walks, and what stands", () => {
    expect(
      popsIn(
        shot((i) => ({ ...spot, x: 20 + 2 * i })),
        GRID,
      ),
    ).toEqual([]);
    expect(
      popsIn(
        shot(() => spot),
        GRID,
      ),
    ).toEqual([]);
  });
  it("says which frame has another size", () => {
    expect(() => popsIn([frame(), new Uint8Array(3)], GRID)).toThrow(
      "Frame 1 has 3 points, not 14400",
    );
  });
});

describe("pops that happen again and again", () => {
  const pop = (frame: number, x: number): Pop => ({
    ...{ frame, much: 40, share: 0.01 },
    ...{ from: { x, y: 0.4 }, to: { x: x + 0.1, y: 0.5 } },
  });
  const frames = (pops: readonly Pop[]) => pops.map((it) => it.frame);

  it("tells a blink and a speaking mouth from what happens once", () => {
    const blink = [pop(10, 0.3), pop(14, 0.31)],
      speaks = [5, 25, 45, 65].map((frame) => pop(frame, 0.6)),
      gone = pop(30, 0.9);
    const { once, again } = parted([...blink, ...speaks, gone]);
    expect(frames(once)).toEqual([30]);
    expect(again.map(frames)).toEqual([
      [10, 14],
      [5, 25, 45, 65],
    ]);
  });
  it("names both, where a thing goes and comes back much later", () => {
    const { once, again } = parted([pop(10, 0.3), pop(50, 0.3)]);
    expect(frames(once)).toEqual([10, 50]);
    expect(again).toEqual([]);
  });
});
