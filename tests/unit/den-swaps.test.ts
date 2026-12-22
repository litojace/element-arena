// One picture of a small Keeper gives way to the next without a pop
// (docs/den-keepers.md, "One picture at a time"): at the change both are as
// tall and as wide, for every pair that can happen, both ways (LEAD, 22 Dec:
// a cat that was small, whole and small again).
import { describe, expect, it } from "vitest";
import { HABITS } from "../../apps/client/src/story/den-keepers/habits";
import type { KeeperHabit } from "../../apps/client/src/story/den-keepers/habits/kit";
import {
  poursOf,
  swapOf,
  type Pictured,
  type Shape,
} from "../../apps/client/src/story/den-keepers/moves/swaps";
import {
  sizeIn,
  type View,
} from "../../apps/client/src/story/den-keepers/views";
import type { BodyId } from "../../apps/client/src/story/den-keepers/who";

const seatOf = (id: BodyId) => (HABITS[id] as KeeperHabit).seat;
const pictured = (id: BodyId, view: View): Pictured => ({
  view,
  // Out of the place it keeps it stands on it, or comes up out of it.
  lift: view === "rest" ? 0 : (seatOf(id)?.top ?? 0),
  ...sizeIn(id, view),
});
/** How a picture stands in a shape: across, and its top over the floor. */
const drawn = (p: Pictured, s: Shape) => ({
  w: p.w * s.sx,
  top: p.h * s.sy - (s.y ?? 0) + p.lift,
});

const PAIRS: readonly [BodyId, View, View][] = [
  ["grumblecrag", "rest", "walk"],
  ["somnara", "rest", "walk"],
  ["prismatail", "rest", "crawl"],
  ["gloomshade", "rest", "flow"],
];

describe.each(
  PAIRS.flatMap(([id, a, b]) => [[id, a, b] as const, [id, b, a] as const]),
)("%s, from %s to %s", (id, a, b) => {
  const from = pictured(id, a),
    to = pictured(id, b),
    { gathers, opens } = swapOf(from, to, seatOf(id) !== undefined);
  it("is as large in both pictures at the change", () => {
    const was = drawn(from, gathers[gathers.length - 1]),
      is = drawn(to, opens[0]);
    expect(is.w / was.w).toBeCloseTo(1, 1);
    expect(is.top / was.top).toBeCloseTo(1, 1);
  });
  it("begins and ends whole", () => {
    for (const s of [gathers[0], opens[opens.length - 1]])
      expect([s.sx, s.sy, s.y ?? 0]).toEqual([1, 1, 0]);
  });
});

it("up a wall and down, the stain on the floor is as large as the pool", () => {
  for (const view of ["flow", "rest"] as const) {
    const floor = sizeIn("gloomshade", view),
      wall = sizeIn("gloomshade", "wall"),
      down = 60,
      { pool, stain } = poursOf(floor, wall, down),
      tall = (wall.h + wall.bottom) * stain.sy;
    expect(wall.w * stain.sx).toBeCloseTo(floor.w * pool.sx, 5);
    expect(tall).toBeCloseTo(floor.h * pool.sy, 5);
    // Its foot is on the floor.
    expect(stain.y + wall.bottom * stain.sy).toBeCloseTo(down, 5);
  }
});

it("Tidelotl and its bubble change places out of sight, under the foam", () => {
  const { top } = seatOf("tidewyrm")!,
    // The foam over the tub's front (paint/seats.ts), and how wide it is.
    foam = 36,
    rim = 50,
    out = swapOf(
      pictured("tidewyrm", "rest"),
      pictured("tidewyrm", "bubble"),
      true,
    ),
    home = swapOf(
      pictured("tidewyrm", "bubble"),
      pictured("tidewyrm", "rest"),
      true,
    );
  for (const [p, s] of [
    [pictured("tidewyrm", "rest"), out.gathers[out.gathers.length - 1]],
    [pictured("tidewyrm", "rest"), home.opens[0]],
    [pictured("tidewyrm", "bubble"), out.opens[0]],
    [pictured("tidewyrm", "bubble"), home.gathers[home.gathers.length - 1]],
  ] as const) {
    expect(drawn(p, s).top, p.view).toBeLessThanOrEqual(foam);
    expect(drawn(p, s).w / 2, p.view).toBeLessThan(rim);
  }
  // Grown, no more of the bubble is under the rim than the tub hides.
  const round = sizeIn("tidewyrm", "bubble").h / 2,
    under = foam - top;
  expect(2 * round * under - under ** 2).toBeLessThan(rim ** 2);
});
