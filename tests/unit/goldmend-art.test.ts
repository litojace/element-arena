import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { DOMParser } from "@xmldom/xmldom";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { creaturePalette } from "../../apps/client/src/creature-palette";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { GOLDMEND_LOOK } from "../../apps/client/src/skins/goldmend-look";

/**
 * The Goldmend Mythicals' art (first pass): every view at every Awakening
 * stage is well-formed SVG, because the rig decodes each part as an image
 * and an image that is not well-formed never shows (a bare `data-halo`
 * attribute blanked Voltkit's head-top texture in the first clips); and the
 * champion keeps its own anatomy colours under the glaze.
 */
const IDS = Object.keys(GOLDMEND_LOOK) as CharacterId[];
const VIEWS = ["down", "left", "right", "up"] as const;

describe("Goldmend art", () => {
  it.each(IDS)("draws %s as well-formed SVG in every view and stage", (id) => {
    for (const view of VIEWS)
      for (const stage of [1, 2, 3]) {
        const errors: string[] = [];
        new DOMParser({
          onError: (_l: string, m: string) => errors.push(m),
        } as any).parseFromString(
          creatureSvg(id, view, undefined, undefined, "normal", {
            skin: `${id}-goldmend`,
            stage,
          }),
          "image/svg+xml",
        );
        expect(errors, `${id} ${view} stage ${stage}`).toEqual([]);
      }
  });

  it("would catch an attribute without a value", () => {
    const errors: string[] = [];
    new DOMParser({
      onError: (_l: string, m: string) => errors.push(m),
    } as any).parseFromString(
      `<svg xmlns="http://www.w3.org/2000/svg"><g data-halo></g></svg>`,
      "image/svg+xml",
    );
    expect(errors.length).toBeGreaterThan(0);
  });

  it.each(IDS)("keeps %s's own dark, accent and glow (its anatomy)", (id) => {
    const own = creaturePalette[id],
      p = SKIN_ART[`${id}-goldmend`].palette;
    expect([p.dark, p.accent, p.glow]).toEqual([
      own.dark,
      own.accent,
      own.glow,
    ]);
  });
});
