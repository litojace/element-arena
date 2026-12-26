import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { STARLIGHT_IDOL } from "../../apps/client/src/skins/tailored/starlight-idol";

/**
 * Starlight Idol is Epic: one ornament of each costume shines, softly and
 * always the same, painted with it (props/soft-glow.ts).
 */
const drawn = (skin: string, dir: "down" | "left") =>
  Object.values(
    creatureLayers(skin.split("-")[0] as CharacterId, dir, "normal", {
      skin,
      stage: 1,
    }).layers,
  ).join("");
const lights = (svg: string) => svg.split('data-glow=""').length - 1;
/** Things that shine as a set. */
const SETS: Record<string, number> = {
  "wombolder-starlight-idol down": 2,
  "wombolder-starlight-idol left": 2,
  "mossloth-starlight-idol down": 2,
};

describe("Starlight Idol's one light", () => {
  it.each(Object.keys(STARLIGHT_IDOL))("%s: steady, in sight", (skin) => {
    for (const dir of ["down", "left"] as const) {
      const svg = drawn(skin, dir),
        view = `${skin} ${dir}`;
      expect(lights(svg), view).toBe(SETS[view] ?? 1);
      expect(svg, view).not.toContain('class="lume"');
    }
  });
});
