// A scripted bot's walk round the Coliseum's pillars (apps/server/src/
// court-route.ts): a story ally walking to its seat beside Cragmuff got
// stuck on a pillar when it walked straight (19 Dec).
import { beforeEach, describe, expect, it } from "vitest";
import { clearWalk, route } from "../../apps/server/src/court-route";
import { OBSTACLES, useObstacles } from "../../packages/shared/src/index";

describe("route", () => {
  // The Coliseum's five pillars standing.
  beforeEach(() => useObstacles(OBSTACLES));

  it("walks straight when nothing stands in the way", () => {
    expect(route({ x: 300, y: 150 }, { x: 1300, y: 150 })).toEqual([
      { x: 1300, y: 150 },
    ]);
  });

  it("goes round a pillar, every leg clear of it", () => {
    const from = { x: 353, y: 330 },
      seat = { x: 690, y: 360 };
    // Straight, it would walk into the upper-left pillar.
    expect(clearWalk(from, seat)).toBe(false);
    const way = route(from, seat);
    expect(way.at(-1)).toEqual(seat);
    expect(way.length).toBeGreaterThan(1);
    [from, ...way].reduce((a, b) => {
      expect(
        clearWalk(a, b),
        `${JSON.stringify(a)} → ${JSON.stringify(b)}`,
      ).toBe(true);
      return b;
    });
  });
});
