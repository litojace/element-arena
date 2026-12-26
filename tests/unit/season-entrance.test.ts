import { describe, expect, it } from "vitest";
import { SIGNATURE_ENTRANCES } from "../../apps/client/src/skins/signature";
import { seasonLook } from "../../apps/client/src/skins/signature/season";
import {
  JOURNEY_ITEM_BY_ID,
  SEASON_THEMES,
  type SeasonTheme,
} from "../../packages/shared/src/journey";
import { recorder } from "./fx-recorder";

/**
 * A season's entrance (tier 20 of its road) promises "a fall of this
 * season's stars". Until 22 Dec 2026 the four were one drawing in four
 * colours; each is now a scene of its own (tests/unit/signature-effects.test.ts
 * holds them apart), and all four still let the season's own stars fall.
 */
const THEMES = Object.keys(SEASON_THEMES) as SeasonTheme[];
const sceneOf = (theme: SeasonTheme) =>
  SIGNATURE_ENTRANCES[`season-${theme}-entrance`];

/** The colours a scene paints with over its life, and where, up is negative. */
function painted(theme: SeasonTheme) {
  const scene = sceneOf(theme),
    seen: { color: number; y: number; t: number }[] = [];
  for (let t = 0; t <= scene.length; t += 1 / 30) {
    const r = recorder(),
      g = r.g as unknown as Parameters<typeof scene.draw>[0];
    let color = 0;
    const spy = new Proxy(g, {
      get: (target, name) => {
        const real = Reflect.get(target, name) as (...a: number[]) => unknown;
        return (...a: number[]) => {
          if (name === "fillStyle") color = a[0];
          if (name === "fillPoints")
            for (const p of a[0] as unknown as { y: number }[])
              seen.push({ color, y: p.y, t });
          const back = real(...a);
          return back === g ? spy : back;
        };
      },
    });
    scene.draw(spy, 0, 0, 1, t, spy);
  }
  return seen;
}

describe("season entrances", () => {
  it("are one for every season, each a tier-20 entrance in the shared data", () => {
    for (const theme of THEMES) {
      expect(sceneOf(theme), theme).toBeDefined();
      expect(JOURNEY_ITEM_BY_ID[`season-${theme}-entrance`]?.slot).toBe(
        "entrance",
      );
    }
    expect(new Set(THEMES.map(sceneOf)).size).toBe(THEMES.length);
  });

  it.each(THEMES)("%s: the season's own stars come down", (theme) => {
    const lit = seasonLook(theme).star.lit,
      stars = painted(theme).filter((p) => p.color === lit);
    expect(stars.length).toBeGreaterThan(0);
    // From over the fighter's head down to its feet or the thing they fall in.
    expect(Math.min(...stars.map((p) => p.y))).toBeLessThan(-75);
    expect(Math.max(...stars.map((p) => p.y))).toBeGreaterThan(-35);
  });
});
