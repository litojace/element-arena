import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { HERO_SQUAD } from "../../apps/client/src/skins/tailored/hero-squad";

/**
 * Hero Squad is Epic: one ornament of each costume shines, softly and always
 * the same, painted with it (starlight-idol/props/soft-glow.ts).
 */
const drawn = (skin: string, dir: "down" | "left") =>
  Object.values(
    creatureLayers(skin.split("-")[0] as CharacterId, dir, "normal", {
      skin,
      stage: 1,
    }).layers,
  ).join("");
const lights = (svg: string) => svg.split('data-glow=""').length - 1;
/** Things that shine as a pair: the goggles' lenses. */
const PAIRS = ["pyranda-hero-squad"];

describe("Hero Squad's one light", () => {
  it.each(Object.keys(HERO_SQUAD))("%s: steady, in sight", (skin) => {
    for (const dir of ["down", "left"] as const) {
      const svg = drawn(skin, dir);
      expect(lights(svg), dir).toBe(PAIRS.includes(skin) ? 2 : 1);
      expect(svg, dir).not.toContain('class="lume"');
    }
  });
});
