import { describe, expect, it } from "vitest";
import {
  PLAZA_BENCHES,
  PLAZA_BUSHES,
  PLAZA_FLOODLIGHTS,
  PLAZA_LAMPS,
  PLAZA_ROCKS,
  PLAZA_TREES,
} from "../../packages/shared/src/plaza";
import { stillShadows } from "../../apps/client/src/plaza/plaza-still-shadows";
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
});
