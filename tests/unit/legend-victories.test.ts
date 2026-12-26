import { describe, expect, it } from "vitest";
import {
  CEILING,
  LEGEND_VICTORIES,
  skinVictory,
  type LegendVictory,
} from "../../apps/client/src/skins/legend-victories";
import { PLATE_OVER_FIGHTER } from "../../apps/client/src/player-nameplate";
import { stillSkinPiece } from "../../apps/client/src/skins/still-skin-piece";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { outlineRecorder } from "../../scripts/effect-spread/outline";
import { recorder } from "./fx-recorder";

/**
 * A Legendary skin's own victory stays under its winner's name and health
 * bar. Three of them burst behind it until 24 Dec 2026: up to two thirds of
 * what was drawn couldn't be seen, for 54 skins.
 */
/** A champion's scale in a battle. */
const SCALE = 0.7;
/** Fainter than this it is light in the air, not a shape. */
const FAINTEST = 0.05;

describe("Legendary skins' victories", () => {
  it("know where the winner's bar is", () => {
    // A champion's floor is at least the shared feet line under its place.
    expect(CEILING * SCALE).toBeLessThanOrEqual(
      PLATE_OVER_FIGHTER.layered + WORLD_ART.fighterFeet * SCALE,
    );
  });

  it.each(Object.entries(LEGEND_VICTORIES))(
    "%s stays under the winner's bar at every moment",
    (_id, { length, draw }) => {
      for (const plain of [false, true]) {
        const { g, reach } = outlineRecorder(FAINTEST);
        for (let t = 0; t <= length; t += 1 / 60)
          draw(g as never, 0, 0, 1, t, WORLD_ART.groundY, plain);
        const over = WORLD_ART.fighterFeet - CEILING;
        expect(reach(-1000, over)).toEqual({ left: 0, right: 0 });
        // It does paint just under it, so the line above is a real one.
        expect(reach(over, over + 20).right).toBeGreaterThan(5);
      }
    },
  );

  it.each(["sky-pirates", "hua-yun"] as const)(
    "%s leaves the front of the winner's own ring and Aura uncovered",
    (id) => {
      // What a player owns never disappears (owner, 22 Dec 2026).
      const { draw, length } = LEGEND_VICTORIES[id];
      for (const plain of [false, true]) {
        const { g, reach } = outlineRecorder(0.3);
        for (let t = 0; t <= length; t += 1 / 60)
          draw(g as never, 0, 0, 1, t, WORLD_ART.groundY, plain);
        const floor = WORLD_ART.fighterFeet;
        expect(reach(floor + 2, floor + 60)).toEqual({ left: 0, right: 0 });
        // It does come down behind the ring, so the line above is a real one.
        expect(reach(floor - 30, floor).right).toBeGreaterThan(40);
      }
    },
  );

  it("take Alma Mexicana's poles, pots and line away together", () => {
    // They sank until 24 Dec 2026, so the poles hung over the floor once
    // their pots had gone under it.
    const { draw, length } = LEGEND_VICTORIES["alma-mexicana"];
    const at = (t: number) => {
      const r = recorder();
      draw(r.g as never, 0, 0, 1, t, WORLD_ART.groundY);
      return r;
    };
    // Paper and sweets have gone by 2.4 s: what is left is what stands.
    const lit = [2.4, 2.45, 2.5, 2.55].map((t) => at(t).strongest());
    for (const [i, a] of lit.entries())
      expect(a).toBeCloseTo((length - 2.4 - i * 0.05) / 0.35, 5);
    const whole = at(2.4);
    expect(whole.calls.length).toBeGreaterThan(100);
    expect(at(2.55).calls).toEqual(whole.calls);
    expect(at(2.55).bounds()).toEqual(whole.bounds());
  });

  it("hold Stars & Stripes still where all four stars are open", () => {
    // Held at 0.92 s it caught the last one as a white flash.
    const { draw, still } = LEGEND_VICTORIES["stars-stripes"];
    const { g, reach } = outlineRecorder(FAINTEST);
    draw(g as never, 0, 0, 1, still, WORLD_ART.groundY);
    // The lower points of the two small ones, under everything else, reach
    // as far on both sides (it was 73 and 66).
    const { left, right } = reach(4, 14);
    expect(left).toBeGreaterThan(70);
    expect(Math.abs(left - right)).toBeLessThan(2);
  });

  it("belong to every skin of their collection, and to no other", () => {
    for (const { id, collection } of CHAMPION_SKINS) {
      const own = Object.keys(LEGEND_VICTORIES).find((c) => id.endsWith(c));
      expect(skinVictory(id), `${id} (${collection})`).toBe(own);
    }
    expect(skinVictory(undefined)).toBeUndefined();
  });

  it.each(Object.keys(LEGEND_VICTORIES) as LegendVictory[])(
    "%s has a still version for Reduce motion, the same picture each time",
    (id) => {
      const picture = () => {
        const r = recorder();
        stillSkinPiece("victory", `voltkit-${id}`)!.draw(
          r.g as never,
          r.g as never,
          {},
        );
        return r;
      };
      expect(picture().strongest()).toBeGreaterThan(0.9);
      expect(picture().calls).toEqual(picture().calls);
    },
  );
});
