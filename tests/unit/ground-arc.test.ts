import { describe, expect, it } from "vitest";
import {
  GROUND_ARC_MIN_SEGMENTS,
  groundHalfRing,
} from "../../apps/client/src/skins/ground-arc";
import { BATTLE_SHADOW_FLAT } from "../../apps/client/src/battle/fighter-shadow";
import {
  MENU_GROUND_FLAT,
  BATTLE_GROUND_FLAT,
} from "../../apps/client/src/ground";

// A ring drawn in two halves (far half behind the fighter, near half in
// front) looked broken at both sides on the Legendary aura's gold rim in the
// Lobby, Shop and Wardrobe (owner, 1 Dec 2026): each half ended on a tilted
// chord, and the two square-cut ends met in a notch.
describe("groundHalfRing", () => {
  for (const flat of [
    MENU_GROUND_FLAT,
    BATTLE_GROUND_FLAT,
    BATTLE_SHADOW_FLAT,
  ]) {
    const rx = 50,
      ry = rx * flat;
    const near = groundHalfRing(100, 40, rx, ry, true, 10);
    const far = groundHalfRing(100, 40, rx, ry, false, 10);

    it(`starts and ends each half on the side points, where the other half meets it (flat ${flat})`, () => {
      expect(near[0]).toEqual({ x: 150, y: 40 });
      expect(far[far.length - 1]).toEqual({ x: 150, y: 40 });
      expect(near[near.length - 1]).toEqual({ x: 50, y: 40 });
      expect(far[0]).toEqual({ x: 50, y: 40 });
    });

    it(`leaves each side point along the vertical tangent, so the square-cut ends close up (flat ${flat})`, () => {
      for (const pts of [near, far]) {
        const [a, b] = [pts[0], pts[1]];
        const [c, d] = [pts[pts.length - 2], pts[pts.length - 1]];
        expect(b.x).toBe(a.x);
        expect(c.x).toBe(d.x);
        expect(b.y).not.toBe(a.y);
      }
      // The near half bends down from the sides, the far half up.
      expect(near[1].y).toBeGreaterThan(40);
      expect(far[1].y).toBeLessThan(40);
    });

    it(`keeps the bend round: no segment turns more than a few degrees (flat ${flat})`, () => {
      for (const pts of [near, far]) {
        expect(pts.length).toBeGreaterThanOrEqual(GROUND_ARC_MIN_SEGMENTS + 3);
        for (let i = 1; i < pts.length - 1; i++) {
          const a1 = Math.atan2(
            pts[i].y - pts[i - 1].y,
            pts[i].x - pts[i - 1].x,
          );
          const a2 = Math.atan2(
            pts[i + 1].y - pts[i].y,
            pts[i + 1].x - pts[i].x,
          );
          let turn = Math.abs(a2 - a1);
          if (turn > Math.PI) turn = 2 * Math.PI - turn;
          expect(turn * (180 / Math.PI)).toBeLessThan(30);
        }
      }
    });
  }
});
