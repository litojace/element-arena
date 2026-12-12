import type { CharacterId } from "@arena/shared";
import type { SkinArt } from "./skin-art";
import { GOLDMEND_LOOK, ELEMENT_LIGHT, GLAZE } from "./goldmend-look";

/**
 * The Goldmend Mythicals' skin data (first pass, proposal): porcelain
 * glaze with a breath of the element, gold-mended cracks lit by the
 * element (the `kintsugi` pattern), the costume (`modern-goldmend`) and
 * its stage pieces (`goldmend`). Keyed `<champion>-goldmend`; not in the
 * Shop until the set ships.
 */
export const GOLDMEND_ART: Record<string, SkinArt> = Object.fromEntries(
  (Object.keys(GOLDMEND_LOOK) as CharacterId[]).map((id) => {
    const look = GOLDMEND_LOOK[id]!;
    const { light } = ELEMENT_LIGHT[look.element];
    const hex = Number.parseInt(light.slice(1), 16);
    return [
      `${id}-goldmend`,
      {
        palette: {
          light: look.body.light,
          mid: look.body.mid,
          dark: GLAZE.ink,
          glow: light,
          accent: light,
        },
        pattern: {
          kind: "kintsugi",
          color: GLAZE.gilt,
          color2: light,
          opacity: 0.9,
          parts: ["body", "tail", "armL", "armR", "legL", "legR", "wings"],
        },
        accessories: ["modern-goldmend"],
        replaces: ["flame", "scarf"],
        trail: { kind: "star", colors: [hex, 0xf0d68a] },
        skill: hex,
        detail: "glint",
        goldmend: id,
      } satisfies SkinArt,
    ];
  }),
);
