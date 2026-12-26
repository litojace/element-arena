import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKIN_BY_ID } from "../../packages/shared/src/shop";
import { redesignOf } from "../../apps/client/src/champion-redesign/registry";
import { creaturePalette } from "../../apps/client/src/creature-palette";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { sleeveOf } from "../../apps/client/src/skins/sleeves";
import {
  PLUSH_CUT,
  PLUSH_ROBE,
} from "../../apps/client/src/champion-redesign/plush/garment-cut";
import { creatureLayers } from "../../apps/client/src/creature-design";
import {
  ARMPIT,
  openAtArmpits,
} from "../../apps/client/src/skins/garment-line";
import { drawOlder } from "./older-drawing";

const numbers = (d: string) => (d.match(/-?\d*\.?\d+/g) ?? []).map(Number);
const heights = (d: string) => numbers(d).filter((_, i) => i % 2);

describe("a garment's line, its sleeves coming out from under it", () => {
  it.each([
    ["a shirt", PLUSH_CUT],
    ["a robe", PLUSH_ROBE],
  ])("%s's runs from armpit to armpit, round the hem", (_, cut) => {
    for (const d of [cut.down, cut.up]) {
      const { line } = openAtArmpits(d);
      expect(line).not.toContain("Z");
      expect(Math.min(...heights(line))).toBeCloseTo(ARMPIT, 0);
      expect(Math.max(...heights(line))).toBe(Math.max(...heights(d)));
    }
  });

  it("leaves the two armholes, up to the shoulders", () => {
    const { armholes } = openAtArmpits(PLUSH_CUT.down);
    expect(armholes.match(/M/g)).toHaveLength(2);
    expect(Math.min(...heights(armholes))).toBe(126);
    expect(Math.max(...heights(armholes))).toBeCloseTo(ARMPIT, 0);
  });

  /** The strokes on a drawing that go all the way round a cut. */
  const closed = (svg: string, cut: string) =>
    [...svg.matchAll(/<path [^>]*>/g)].filter(
      ([tag]) => tag.includes(`d="${cut}"`) && tag.includes('fill="none"'),
    );
  const worn = (skin: string, dir: "down" | "left" | "up") =>
    closed(
      creatureLayers(skin.split("-")[0] as CharacterId, dir, "normal", {
        skin,
        stage: 3,
      }).layers.body,
      PLUSH_CUT[dir],
    );
  describe("on a jersey from before the tailored costumes", () => {
    drawOlder("voltkit-grand-prix");

    it("no line parts a shirt from its own sleeves", () => {
      expect(worn("voltkit-grand-prix", "down")).toEqual([]);
      expect(worn("voltkit-grand-prix", "up")).toEqual([]);
    });

    it("one goes all the way round a shirt in profile", () => {
      expect(worn("voltkit-grand-prix", "left").length).toBeGreaterThan(0);
    });
  });
  describe("under a costume from before the tailored ones", () => {
    drawOlder("shadopus-rainy-day");

    it("one closes Shadopus's shoulders from behind: its arms leave them lower", () => {
      expect(worn("shadopus-rainy-day", "up").length).toBeGreaterThan(0);
    });
  });

  it.each(Object.keys(CHAMPION_SKIN_BY_ID))(
    "%s's garment is open in front where it wears sleeves, and only there",
    (skin) => {
      const id = CHAMPION_SKIN_BY_ID[skin].champion as CharacterId;
      if (redesignOf(id)?.armsUnder !== true) return;
      const { layers } = creatureLayers(id, "down", "normal", {
        skin,
        stage: 3,
      });
      const rings =
        closed(layers.body, PLUSH_CUT.down).length +
        closed(layers.body, PLUSH_ROBE.down).length;
      const sleeve = sleeveOf(id, SKIN_ART[skin], creaturePalette[id]);
      if (sleeve) expect(rings).toBe(0);
      else if (layers.body.includes(`d="${PLUSH_CUT.down}" transform`))
        expect(rings).toBeGreaterThan(0);
    },
  );
});
