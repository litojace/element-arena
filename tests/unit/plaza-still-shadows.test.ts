import { describe, expect, it } from "vitest";
import {
  PLAZA_BENCHES,
  PLAZA_BUSHES,
  PLAZA_FLOODLIGHTS,
  PLAZA_HOUSES,
  PLAZA_LAMPS,
  PLAZA_ROCKS,
  PLAZA_TREES,
} from "../../packages/shared/src/plaza";
import {
  houseShadows,
  stillShadows,
} from "../../apps/client/src/plaza/plaza-still-shadows";
import { GFX } from "../../apps/client/src/hub-art/gfx";
import { BATTLE_GROUND_FLAT } from "../../apps/client/src/ground";

/*
 * The Plaza's sun is straight overhead, as for the champions (owner,
 * 21 Dec: "Bóng của tất cả vật thể của plaza ... đi theo mặt trời chiếu từ
 * trên xuống ... Cho hợp với bóng của tướng"): every still thing's shadow
 * is centred under it, never thrown to one side.
 */
describe("the Plaza's still shadows", () => {
  const list = stillShadows();
  const things = [
    ...PLAZA_TREES,
    ...PLAZA_BUSHES,
    ...PLAZA_ROCKS,
    ...PLAZA_LAMPS,
    ...PLAZA_BENCHES,
    ...PLAZA_FLOODLIGHTS,
  ];

  it("lie centred under each thing", () => {
    for (const t of things) {
      const under = list.filter(
        (s) => Math.abs(s.y - t.y) <= 4 && Math.abs(s.x - t.x) < 30,
      );
      expect(under.length, `${t.x},${t.y}`).toBeGreaterThan(0);
      expect(
        under.some((s) => s.x === t.x),
        `${t.x},${t.y}`,
      ).toBe(true);
    }
  });

  it("are no taller than wide, a tree's as flat as a champion's", () => {
    for (const s of list) expect(s.ry).toBeLessThanOrEqual(s.rx);
    for (const pine of [false, true]) {
      const { rx, ry } = GFX.treeShadow(pine);
      expect(ry / rx).toBeCloseTo(BATTLE_GROUND_FLAT);
    }
  });

  it("a house's follows its walls, and stays close to them", () => {
    // Owner, 22 Dec: an ellipse stuck out past the square house like a plate.
    const plans = houseShadows();
    expect(plans).toHaveLength(PLAZA_HOUSES.length);
    PLAZA_HOUSES.forEach((h, i) => {
      const [fl, fr, br, bl] = plans[i]! as [number, number][] as [
        [number, number],
        [number, number],
        [number, number],
        [number, number],
      ];
      // Square to the front wall, and leaning back as the side wall does.
      expect(fl[1]).toBe(fr[1]);
      expect(bl[1]).toBe(br[1]);
      expect(br[0] - fr[0]).toBeCloseTo(bl[0] - fl[0]);
      expect(br[0]).toBeGreaterThan(fr[0]);
      // Seen in front of the house, but never far past it.
      expect(fl[1] - h.y).toBeGreaterThan(10);
      expect(fl[1] - h.y).toBeLessThan(20);
      expect((fl[0] + fr[0]) / 2).toBeCloseTo(h.x);
      // ...and no ellipse is left under it.
      expect(list.some((s) => s.x === h.x && Math.abs(s.y - h.y) < 10)).toBe(
        false,
      );
    });
  });
});
