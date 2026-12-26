import { describe, expect, it } from "vitest";
import {
  LEGEND_ENTRANCES,
  skinEntrance,
} from "../../apps/client/src/skins/legend-entrances";
import {
  beginMoment,
  drawMoments,
  legendMoments,
} from "../../apps/client/src/skins/legend-moments";
import { CEILING } from "../../apps/client/src/skins/legend-victories";
import type { SceneOut } from "../../apps/client/src/skins/own-scene";
import { stillSkinPiece } from "../../apps/client/src/skins/still-skin-piece";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { outlineRecorder } from "../../scripts/effect-spread/outline";
import { recorder } from "./fx-recorder";

/** The entrances Legendary skins bring (legend-entrances/). */
const FAINTEST = 0.05;
const IDS = Object.keys(LEGEND_ENTRANCES) as (keyof typeof LEGEND_ENTRANCES)[];

describe("Legendary skins' entrances", () => {
  it.each(IDS)("%s stays under the fighter's bar at every moment", (id) => {
    const { length, draw } = LEGEND_ENTRANCES[id];
    for (const plain of [false, true]) {
      const { g, reach } = outlineRecorder(FAINTEST);
      for (let t = 0; t <= length; t += 1 / 60)
        draw(g as never, 0, 0, 1, t, g as never, WORLD_ART.groundY, plain);
      const over = WORLD_ART.fighterFeet - CEILING;
      expect(reach(-1000, over)).toEqual({ left: 0, right: 0 });
      // It does paint near it, so the line above is a real one.
      expect(reach(over, over + 20).right).toBeGreaterThan(5);
    }
  });

  it("belong to every skin of their collection, and to no other", () => {
    for (const { id } of CHAMPION_SKINS)
      expect(skinEntrance(id), id).toBe(IDS.find((c) => id.endsWith(c)));
    expect(skinEntrance(undefined)).toBeUndefined();
  });

  it.each(IDS)("%s plays whole, or leaves the mark at the feet", (id) => {
    /** How wide its first second is drawn, told so as it begins. */
    const wide = (sceneOut?: SceneOut) => {
      const r = recorder(),
        of = legendMoments(`voltkit-${id}`)!,
        ctx = {
          g: r.g,
          under: r.g,
          emit: () => {},
          x: 0,
          y: 0,
          sc: 1,
          now: 1000,
          dt: 0.016,
          flat: WORLD_ART.groundY,
          ambient: true,
          greeting: true,
          celebrating: false,
          sceneOut,
        };
      beginMoment(ctx as never, of, WORLD_ART.fighterFeet, { c: 0, h: 0 });
      for (let now = 1100; now <= 2200; now += 100)
        drawMoments(
          {
            ctx: { ...ctx, greeting: false, now },
            under: r.g,
            x: 0,
            fx: 0,
            ground: WORLD_ART.fighterFeet,
          } as never,
          of,
        );
      const { minX, maxX } = r.bounds();
      return maxX - minX;
    };
    expect(wide()).toBeGreaterThan(150);
    // What a player owns never disappears (owner, 22 Dec 2026).
    for (const out of ["worn", "crowd"] as const) {
      expect(wide(out), out).toBeGreaterThan(5);
      expect(wide(out), out).toBeLessThan(150);
    }
  });

  it.each(IDS)("%s has a still version for Reduce motion", (id) => {
    const drawn = (worn?: string) => {
      const r = recorder();
      stillSkinPiece("entrance", `voltkit-${id}`, worn)!.draw(
        r.g as never,
        r.g as never,
        {},
      );
      return r;
    };
    expect(drawn().strongest()).toBeGreaterThan(0.9);
    expect(drawn().calls).toEqual(drawn().calls);
    expect(drawn("sunburst").calls).not.toEqual(drawn().calls);
  });
});
