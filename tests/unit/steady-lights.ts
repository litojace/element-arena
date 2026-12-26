import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";

const drawn = (skin: string, dir: "down" | "left") =>
  Object.values(
    creatureLayers(skin.split("-")[0] as CharacterId, dir, "normal", {
      skin,
      stage: 1,
    }).layers,
  ).join("");
const lights = (svg: string) => svg.split('data-glow=""').length - 1;

/**
 * An Epic collection drawn anew: one ornament of each costume shines, softly
 * and always the same, painted with it (starlight-idol/props/soft-glow.ts).
 * `sets`: how many lights in a view (`<skin> <view>`), for things that shine as
 * a set.
 */
export const holdOneLightEach = (
  collection: string,
  skins: readonly string[],
  sets: Readonly<Record<string, number>>,
) =>
  describe(`${collection}'s one light`, () => {
    it.each(skins)("%s: steady, in sight", (skin) => {
      for (const dir of ["down", "left"] as const) {
        const svg = drawn(skin, dir),
          view = `${skin} ${dir}`;
        expect(lights(svg), view).toBe(sets[view] ?? 1);
        expect(svg, view).not.toContain('class="lume"');
      }
    });
  });
