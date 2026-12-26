import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  ELEMENT_LIGHT,
  GLAZE,
  GOLDMEND_LOOK,
} from "../../apps/client/src/skins/goldmend-look";
import {
  enamelOf,
  goldmendCloisonne,
} from "../../apps/client/src/skins/goldmend-cloisonne";
import { stageKit } from "../../apps/client/src/skins/goldmend-kit";
import { fashionCut } from "../../apps/client/src/skins/fashion-fits";
import { cutPoints, inside } from "../../apps/client/src/skins/cut-outline";
import { isRedrawn } from "./redrawn-mythicals";

/**
 * The Goldmend cuirass's cloisonné (owner, 15 Dec: the plain garments made
 * up for the cracks taken off; direction 3, docs/goldmend/motifs/): on every
 * Goldmend, front, side and back, at every stage, placed inside the
 * champion's own garment cut, never crack-like, its enamel never melting
 * into the gold wire.
 */
const goldmends = Object.entries(SKIN_ART).filter(([, a]) => a.goldmend);
const DIRS = ["down", "left", "up"] as const;
const STAGES = [1, 2, 3];

/** Relative luminance (WCAG) of a #rrggbb colour. */
function luminance(c: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(c.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

function cloisonne(id: CharacterId, dir: (typeof DIRS)[number], stage: number) {
  const k = stageKit(id, dir, { cx: 100, top: 40 }, []);
  const el = ELEMENT_LIGHT[GOLDMEND_LOOK[id]!.element];
  return goldmendCloisonne(id, dir, stage, k, el);
}

describe("Goldmend cloisonné", () => {
  it("covers all 18 champions", () => {
    expect(goldmends).toHaveLength(18);
  });

  it("is worn front, side and back at every stage", () => {
    for (const [skin] of goldmends) {
      // A vestment of its own (redrawn-mythicals.test.ts).
      if (isRedrawn(skin)) continue;
      const id = skin.split("-")[0] as CharacterId;
      for (const dir of DIRS)
        for (const stage of STAGES) {
          const { layers } = creatureLayers(id, dir, "normal", { skin, stage });
          expect(
            Object.values(layers).join(""),
            `${skin} ${dir} ${stage}`,
          ).toContain('class="goldmend-cloisonne"');
        }
    }
  });

  it("sits inside the champion's own garment cut, clipped to it", () => {
    for (const [skin] of goldmends) {
      const id = skin.split("-")[0] as CharacterId;
      for (const dir of DIRS) {
        const side = dir === "left" ? -1 : 0;
        const cut = fashionCut(id, dir, "wayfarer");
        const edge = cutPoints(cut, 100 + side * 7);
        for (const stage of STAGES) {
          const { svg, anchors } = cloisonne(id, dir, stage);
          const at = `${skin} ${dir} ${stage}`;
          expect(svg, at).toContain(
            `<clipPath id="gm-cloisonne-${id}-${dir}-${stage}"><path d="${cut}"`,
          );
          // Some backs open down the middle (Lumoth): fewer pieces, never none.
          expect(anchors.length, at).toBeGreaterThan(2);
          for (const p of anchors)
            expect(inside(edge, p), `${at} ${p.x},${p.y}`).toBe(true);
        }
      }
    }
  });

  it("hangs the whole bib in front and in profile, under any V-neck", () => {
    for (const [skin] of goldmends) {
      const id = skin.split("-")[0] as CharacterId;
      expect(cloisonne(id, "down", 1).petals, `${skin} front`).toBe(5);
      expect(cloisonne(id, "left", 1).petals, `${skin} side`).toBe(4);
    }
  });

  it("draws nothing crack-like: only curves and arcs, no jagged lines", () => {
    for (const [skin] of goldmends) {
      const id = skin.split("-")[0] as CharacterId;
      for (const dir of DIRS)
        for (const stage of STAGES) {
          // The glints (lume) are stars, not on the garment's surface.
          const body = cloisonne(id, dir, stage).svg.replace(
            /<g class="lume"[\s\S]*?<\/g>/g,
            "",
          );
          // The clip is the garment's own cut, not a drawn line.
          const cut = fashionCut(id, dir, "wayfarer");
          const strokes = [...body.matchAll(/<path[^>]*\sd="([^"]+)"/g)]
            .map(([, d]) => d)
            .filter((d) => d !== cut);
          for (const d of strokes)
            expect(d, `${skin} ${dir} ${stage}`).toMatch(/^[MCAZ\d\s.,-]+$/);
        }
    }
  });

  it("keeps the enamel apart from the gold wire for every element", () => {
    for (const [element, el] of Object.entries(ELEMENT_LIGHT)) {
      const { deep } = enamelOf(el);
      expect(contrast(deep, GLAZE.gilt), element).toBeGreaterThanOrEqual(1.6);
    }
    // Warm lights (gold's own hues) are deepened further.
    for (const element of ["electric", "light", "earth"] as const) {
      const e = enamelOf(ELEMENT_LIGHT[element]);
      expect(e.warm, element).toBe(true);
      expect(contrast(e.deep, GLAZE.gilt), element).toBeGreaterThanOrEqual(2.5);
    }
  });
});
