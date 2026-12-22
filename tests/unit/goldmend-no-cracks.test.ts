import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { GLAZE } from "../../apps/client/src/skins/goldmend-look";

/**
 * A crack is drawn as a dark edge (GLAZE.crackEdge) round its gold.
 * The Goldmend Mythicals carry no cracks on the body (owner, 15 Dec: "t
 * thấy vết nứt trên người skin mythic mới ko cần thiết lắm, bỏ đi"): no
 * Goldmend skin lays the kintsugi pattern, at any stage, in any view, and
 * the cuirass draws no crack seams (their dark under-line, 5.8 wide at .38).
 */
const SEAM_UNDER = 'stroke-width="5.8" stroke-opacity=".38"';
const goldmends = Object.entries(SKIN_ART).filter(([, a]) => a.goldmend);

describe("Goldmend skins without cracks", () => {
  it("covers all 18 champions", () => {
    expect(goldmends).toHaveLength(18);
  });

  it("lays no crack pattern", () => {
    for (const [skin, art] of goldmends)
      expect(art.pattern?.kind, skin).not.toBe("kintsugi");
  });

  it("draws no crack lines, front, side and back, at every stage", () => {
    for (const [skin] of goldmends) {
      const id = skin.split("-")[0] as CharacterId;
      for (const dir of ["down", "left", "up"] as const)
        for (const stage of [1, 2, 3]) {
          const { layers } = creatureLayers(id, dir, "normal", { skin, stage });
          const svg = Object.values(layers).join("");
          const at = `${skin} ${dir} ${stage}`;
          expect(svg, at).not.toContain(`fill="${GLAZE.crackEdge}"`);
          expect(svg, at).not.toContain(SEAM_UNDER);
        }
    }
  });
});
