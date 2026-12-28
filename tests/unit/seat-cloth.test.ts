// A costume's long cloth folds away under a champion who sits
// (apps/client/src/animation/seat-cloth.ts).
import { describe, expect, it, vi } from "vitest";
import {
  artOrigins,
  lumeLayers,
  rigAssets,
} from "../../apps/client/src/animation/assets";
import {
  clothTucked,
  rising,
  sinking,
} from "../../apps/client/src/animation/champion-sits";
import {
  seatedAssets,
  seatedKey,
} from "../../apps/client/src/animation/seat-cloth";
import { hasDrape } from "../../apps/client/src/skins/drape";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";

vi.mock("phaser", () => ({ default: {} }));

const svgOf = (url: string) => atob(url.split(",")[1]);
const champions = Object.keys(CHARACTERS) as CharacterId[];
const WEAR_AO_DAI: CharacterId[] = ["astrabun", "lumoth", "sunbara", "tidefin"];
/** An áo dài's panel, wherever a costume draws one: 22 units past the waist. */
const PANEL = /M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) \2L(-?[\d.]+) (-?[\d.]+)Q/g;

describe("long cloth on a seated champion", () => {
  // A test for each champion: drawing every costume in one took 7.5 of its
  // 10 s on a slow runner (25 Dec).
  it.each(champions)("is marked wherever %s hangs an áo dài's panel", (who) => {
    let panels = 0;
    for (const skin of CHAMPION_SKINS) {
      if (skin.champion !== who) continue;
      const bodies = rigAssets(who, { skin: skin.id }).filter((a) =>
        a.key.includes("-body"),
      );
      for (const a of bodies) {
        const svg = svgOf(a.url);
        const hangs = [...svg.matchAll(PANEL)].some(
          ([, x0, y0, x1, , y1]) => +x1 - +x0 === 16 && +y1 - +y0 === 22,
        );
        if (!hangs) continue;
        panels++;
        expect(hasDrape(svg), a.key).toBe(true);
      }
    }
    // The pattern finds them where costumes are known to hang them.
    if (WEAR_AO_DAI.includes(who)) expect(panels).toBeGreaterThan(5);
  });

  it("has a copy without it, light layers too, where the body was", () => {
    const own = rigAssets("tidefin", { skin: "tidefin-hon-viet" });
    const copies = seatedAssets(own);
    expect(copies.length).toBeGreaterThan(4);
    for (const c of copies) {
      expect(hasDrape(svgOf(c.url)), c.key).toBe(false);
      expect(artOrigins.get(c.key), c.key).toEqual([c.originX, c.originY]);
    }
    const front = "rig-tidefin-down-body~tidefin-hon-viet";
    const keys = new Set(copies.map((c) => c.key));
    expect(keys).toContain(seatedKey(front));
    for (const l of lumeLayers.get(seatedKey(front)) ?? [])
      expect(keys).toContain(l.key);
  });

  it("costs a look without long cloth nothing", () => {
    for (const who of ["tidefin", "cindrake"] as CharacterId[])
      expect(seatedAssets(rigAssets(who))).toEqual([]);
  });

  it("folds as the seat comes down, not before, and hangs again after", () => {
    expect(clothTucked(sinking(0))).toBe(false);
    expect(clothTucked(sinking(1))).toBe(true);
    expect(clothTucked(rising(1, 0))).toBe(true);
    expect(clothTucked(rising(1, 1))).toBe(false);
  });
});
