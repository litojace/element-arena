import { describe, expect, it } from "vitest";
import {
  PING_BOB,
  PING_GAP,
  PING_RETURN,
  pingBox,
  pingSpot,
  raiderBoxes,
} from "../../apps/client/src/battle/over-plates";
import { PING_SIZE } from "../../apps/client/src/battle/raid-ping-badges";

// Where a raider's signal goes round their name plate
// (battle/over-plates.ts).
const SIZE = PING_SIZE.phone;
const BOUNDS = { top: 50, width: 667, bottom: 375 };
const plate = (x: number, bottom: number) => ({
  x,
  bottom,
  w: 66,
  h: 30,
  above: 40,
});
const box = (p: ReturnType<typeof plate>) => ({
  left: p.x - p.w / 2,
  right: p.x + p.w / 2,
  top: p.bottom - p.h,
  bottom: p.bottom,
});
const meet = (a: ReturnType<typeof box>, b: ReturnType<typeof box>) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

describe("a raider's signal round their name plate", () => {
  it("sits above the name, clear of it through its whole bob", () => {
    const mine = plate(300, 200);
    const spot = pingSpot(mine, [], BOUNDS, SIZE);
    expect(spot).toEqual({
      side: "above",
      x: 300,
      y: 170 - PING_GAP - SIZE / 2,
    });
    expect(PING_BOB).toBeLessThan(PING_GAP);
    expect(meet(pingBox(spot, SIZE), box(mine))).toBe(false);
  });

  it("goes beside the name where above is under the raid's HUD", () => {
    const mine = plate(300, 100);
    const spot = pingSpot(mine, [], BOUNDS, SIZE);
    expect(spot.side).toBe("right");
    const at = pingBox(spot, SIZE);
    expect(at.top).toBeGreaterThanOrEqual(BOUNDS.top);
    expect(at.bottom).toBeLessThanOrEqual(mine.bottom);
    expect(meet(at, box(mine))).toBe(false);
  });

  it("stays whole and below the HUD even when the plate itself is under it", () => {
    const at = pingBox(pingSpot(plate(300, 54), [], BOUNDS, SIZE), SIZE);
    expect(at.top).toBeGreaterThanOrEqual(BOUNDS.top);
  });

  it("stays whole at the screen's sides", () => {
    for (const x of [4, 663]) {
      for (const bottom of [200, 90]) {
        const at = pingBox(pingSpot(plate(x, bottom), [], BOUNDS, SIZE), SIZE);
        expect(at.left).toBeGreaterThanOrEqual(0);
        expect(at.right).toBeLessThanOrEqual(BOUNDS.width);
      }
    }
  });

  it("keeps off another raider's plate, on the side that is clear", () => {
    const mine = plate(300, 200),
      behind = plate(310, 165),
      right = plate(372, 200);
    const spot = pingSpot(mine, [behind, right].map(box), BOUNDS, SIZE);
    expect(spot.side).toBe("left");
    for (const other of [behind, right])
      expect(meet(pingBox(spot, SIZE), box(other))).toBe(false);
  });

  it("keeps off another raider's face, under their plate", () => {
    // Above is taken; to the right, below their plate, another raider stands.
    const mine = plate(300, 200),
      friend = plate(360, 165);
    const above = box(plate(300, 160));
    const spot = pingSpot(mine, [above, ...raiderBoxes(friend)], BOUNDS, SIZE);
    expect(spot.side).toBe("left");
    const [, body] = raiderBoxes(friend);
    expect(body).toEqual({ left: 344, right: 376, top: 165, bottom: 205 });
    // On the right it would have been on them.
    const right = pingSpot(mine, [above], BOUNDS, SIZE);
    expect(right.side).toBe("right");
    expect(meet(pingBox(right, SIZE), body)).toBe(true);
  });

  it("keeps its side while that is clear, and goes back above with room to spare", () => {
    const mine = plate(300, 200);
    // A plate whose bottom just clears the badge's top above the name.
    const top = pingBox(pingSpot(mine, [], BOUNDS, SIZE), SIZE).top;
    const near = box(plate(300, top - PING_RETURN / 2));
    expect(pingSpot(mine, [near], BOUNDS, SIZE, "left").side).toBe("left");
    expect(pingSpot(mine, [near], BOUNDS, SIZE).side).toBe("above");
    const far = box(plate(300, top - PING_RETURN));
    expect(pingSpot(mine, [far], BOUNDS, SIZE, "left").side).toBe("above");
  });

  it("goes over the crowd when no side is clear, or under it by the HUD", () => {
    for (const [bottom, side] of [
      [250, "above"],
      [118, "below"],
    ] as const) {
      const mine = plate(300, bottom),
        crowd = [
          plate(300, bottom - 35),
          plate(372, bottom),
          plate(228, bottom),
        ];
      const spot = pingSpot(mine, crowd.map(box), BOUNDS, SIZE);
      expect(spot.side).toBe(side);
      for (const other of [mine, ...crowd])
        expect(meet(pingBox(spot, SIZE), box(other))).toBe(false);
    }
  });

  it("goes above when no side is clear", () => {
    const around = [plate(300, 165), plate(372, 200), plate(228, 200)];
    const spot = pingSpot(plate(300, 200), around.map(box), BOUNDS, SIZE);
    expect(spot.side).toBe("above");
  });
});
