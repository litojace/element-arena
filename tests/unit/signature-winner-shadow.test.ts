import { describe, expect, it } from "vitest";
import {
  fighterShadow,
  SHADOW_ALPHA,
} from "../../apps/client/src/battle/fighter-shadow";
import {
  BATTLE_GROUND_FLAT,
  FOOTPRINT,
  MENU_GROUND_FLAT,
} from "../../apps/client/src/ground";
import {
  SIGNATURE_ENTRANCES,
  SIGNATURE_VICTORIES,
} from "../../apps/client/src/skins/signature";
import type { G } from "../../apps/client/src/skins/signature/shapes";
import { winnerShadow } from "../../apps/client/src/skins/signature/winner-shadow";
import { stageAt } from "../../apps/client/src/skins/signature/shapes";

/** A fight's scale (arena-scene.ts) and the feet line's floor at it. */
const SCALE = 0.7;
interface Oval {
  x: number;
  y: number;
  w: number;
  h: number;
  color: number;
  alpha: number;
}
/** A Graphics that keeps its ellipses and lets every other call pass. */
function recorder() {
  const ovals: Oval[] = [];
  let color = 0,
    alpha = 1;
  const g: G = new Proxy({} as G, {
    get:
      (_, name) =>
      (...a: number[]) => {
        if (name === "fillStyle") [color, alpha = 1] = a;
        if (name === "fillEllipse")
          ovals.push({ x: a[0], y: a[1], w: a[2], h: a[3], color, alpha });
        return g;
      },
  });
  return { g, ovals };
}
/** The darkness of ovals laid one over the other. */
const stacked = (ovals: Oval[]) =>
  1 - ovals.reduce((clear, o) => clear * (1 - o.alpha), 1);
const shadowOf = (flat: number) => {
  const { g, ovals } = recorder();
  winnerShadow(g, stageAt(0, 0, SCALE), flat, 1);
  return ovals;
};

describe("the fighter's shadow on a signature scene's own floor", () => {
  it("is a fight's own shadow: its size, plane and darkness", () => {
    const ovals = shadowOf(BATTLE_GROUND_FLAT),
      { w, h } = fighterShadow(1, 0);
    expect(Math.max(...ovals.map((o) => o.w))).toBeCloseTo(w, 5);
    expect(Math.max(...ovals.map((o) => o.h))).toBeCloseTo(h, 5);
    expect(stacked(ovals)).toBeCloseTo(SHADOW_ALPHA, 2);
  });
  it("is the menus' own shadow on their stages", () => {
    const widest = shadowOf(MENU_GROUND_FLAT)[0];
    // A rig unit is two art units (ground.ts).
    expect(widest.w).toBeCloseTo(FOOTPRINT * SCALE, 5);
    expect(widest.h / widest.w).toBeCloseTo(MENU_GROUND_FLAT, 5);
  });
  it.each([
    ["borealis-victory", 1.2],
    ["season-tide-victory", 0.9],
    ["disco-victory", 1.2],
  ])("is what %s draws under the winner", (id, t) => {
    const { g, ovals } = recorder();
    SIGNATURE_VICTORIES[id].draw(g, 0, 0, SCALE, t, BATTLE_GROUND_FLAT);
    const { w } = fighterShadow(1, 0);
    expect(ovals.some((o) => Math.abs(o.w - w) < 1e-6 && o.x === 0)).toBe(true);
  });
  it("is left to the court in Star-tunnel, which lays no floor", () => {
    const { g, ovals } = recorder(),
      floor = stageAt(0, 0, SCALE).floor;
    SIGNATURE_ENTRANCES["galaxy-entrance"].draw(g, 0, 0, SCALE, 0.9, g);
    const dark = ovals.filter(
      (o) =>
        o.color === 0x120a2c && Math.abs(o.y - floor) < 3 && o.w > 20 * SCALE,
    );
    expect(dark).toEqual([]);
  });
});
