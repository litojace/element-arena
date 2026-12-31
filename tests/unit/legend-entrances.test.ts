import { describe, expect, it } from "vitest";
import {
  LEGEND_ENTRANCES,
  skinEntrance,
} from "../../apps/client/src/skins/legend-entrances";
import {
  FLOOR,
  onSkirt,
} from "../../apps/client/src/skins/legend-entrances/dance-skirt";
import { skirtAt } from "../../apps/client/src/skins/legend-entrances/skirt-dance";
import { collectionArrival } from "../../apps/client/src/skins/legend-moments/scene";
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
      // It does paint, right up to there or lower down.
      expect(reach(over, 1000).right).toBeGreaterThan(100);
    }
  });

  it("keeps Alma Mexicana's hem on the floor and its waist on the body", () => {
    // Until 26 Dec 2026 it was drawn in to the waist, so at 1.9 s a small dish
    // of it hung in the air, and a hopping fighter left its waistband below.
    for (let t = 0.16; t < 2.08; t += 1 / 60)
      expect(
        Math.abs(onSkirt(skirtAt(t, 0), 1, 0, t).y - FLOOR),
        `${t}`,
      ).toBeLessThan(4);
    // Never a strip before the belly: it is let go before it is that narrow.
    const half = (t: number) => onSkirt(skirtAt(t, 0), 1, 0.98, t).x;
    for (let t = 0.3; t < 2.1; t += 1 / 60)
      expect(half(t), `${t}`).toBeGreaterThan(30);
    const waist = (hop: number) => onSkirt(skirtAt(1.4, hop), 0, 0, 1.4).y,
      hem = (hop: number) => onSkirt(skirtAt(1.4, hop), 1, 0, 1.4).y;
    expect(waist(12)).toBeCloseTo(waist(0) - 12);
    expect(hem(12)).toBeCloseTo(hem(0));
    // The fighter's hop reaches it through its frame.
    const drawn = (hop: number) => {
      const r = recorder(),
        ctx = { g: r.g, sc: 1, hop, flat: 0.42, ambient: true };
      collectionArrival("alma-mexicana").draw(
        { ctx, g: r.g, under: r.g, x: 0, ground: 0 } as never,
        0.6,
      );
      return r.points();
    };
    expect(drawn(12)).not.toEqual(drawn(0));
  });

  it("belong to every skin of their collection, and to no other", () => {
    for (const { id } of CHAMPION_SKINS)
      expect(skinEntrance(id), id).toBe(IDS.find((c) => id.endsWith(c)));
    expect(skinEntrance(undefined)).toBeUndefined();
  });

  it.each(IDS)("%s plays whole, or leaves the mark at the feet", (id) => {
    /** What its first second draws and throws, told `sceneOut` as it begins. */
    const played = (sceneOut?: SceneOut) => {
      const r = recorder(),
        of = legendMoments(`voltkit-${id}`)!;
      let thrown = 0;
      const ctx = {
        g: r.g,
        under: r.g,
        emit: () => void thrown++,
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
            g: r.g,
            under: r.g,
            x: 0,
            fx: 0,
            ground: WORLD_ART.fighterFeet,
          } as never,
          of,
        );
      const { minX, maxX } = r.bounds();
      return { wide: maxX - minX, drawn: r.calls.length, thrown };
    };
    const whole = played();
    expect(whole.wide).toBeGreaterThan(200);
    // What a player owns never disappears (owner, 22 Dec 2026): the mark, a
    // far smaller thing than the scene, is drawn or thrown in its place.
    for (const out of ["worn", "crowd"] as const) {
      const mark = played(out);
      expect(mark.drawn + mark.thrown, out).toBeGreaterThan(4);
      expect(mark.drawn, out).toBeLessThan(whole.drawn / 3);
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
