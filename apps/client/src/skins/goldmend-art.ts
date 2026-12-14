import type { CharacterId } from "@arena/shared";
import type { SkinArt } from "./skin-art";
import { creaturePalette } from "../creature-palette";
import {
  GOLDMEND_LOOK,
  ELEMENT_LIGHT,
  GLAZE,
  GLAZE_LIFT,
} from "./goldmend-look";
import { holdsGoldmend } from "./goldmend-held";
import { GOLDMEND_CONCEPTS } from "./goldmend-concepts";

/**
 * The Goldmend Mythicals' skin data (first pass, proposal): the champion's
 * own colours under a porcelain glaze (lighter, never erased: its markings,
 * face and `accent` anatomy stay its own), cracks lit by the element (the
 * `kintsugi` pattern), the costume (`modern-goldmend`) and
 * its stage pieces (`goldmend`). Keyed `<champion>-goldmend`; not in the
 * Shop until the set ships.
 */
/** Mix a colour toward white by t (0 keeps it, 1 is white). */
const toWhite = (hex: string, t: number) => {
  const v = Number.parseInt(hex.slice(1), 16);
  const ch = (shift: number) =>
    Math.round(((v >> shift) & 255) + (255 - ((v >> shift) & 255)) * t);
  return `#${[16, 8, 0].map((sh) => ch(sh).toString(16).padStart(2, "0")).join("")}`;
};
/**
 * The champion's palette glazed: light and mid lifted toward porcelain; its
 * dark lines, accent and glow kept, because champions draw anatomy with them
 * (Duskveil's face and eyes, Terradon's shell moss), save an accent that is
 * only trim, which turns gold (`giltAccent`). The element is the armour's:
 * its seams, edges and halo.
 */
const glazed = (id: CharacterId) => {
  const c = creaturePalette[id];
  const gilt = GOLDMEND_LOOK[id]?.giltAccent;
  return {
    light: toWhite(c.light, GLAZE_LIFT),
    mid: toWhite(c.mid, GLAZE_LIFT),
    dark: c.dark,
    glow: c.glow,
    accent: gilt ? GLAZE.gilt : c.accent,
  };
};

export const GOLDMEND_ART: Record<string, SkinArt> = Object.fromEntries(
  (Object.keys(GOLDMEND_LOOK) as CharacterId[]).map((id) => {
    const look = GOLDMEND_LOOK[id]!;
    const { light } = ELEMENT_LIGHT[look.element];
    const hex = Number.parseInt(light.slice(1), 16);
    return [
      `${id}-goldmend`,
      {
        palette: glazed(id),
        pattern: {
          // Bold amber-gold lines (goldmend-cracks.ts), off the face.
          kind: "kintsugi",
          color: GLAZE.amber,
          color2: "#fff2c4",
          opacity: 1,
          avoidFace: true,
          overCostume: true,
          // Not on wings, a shell or a back its concept gilds (there the gold
          // rims and mended seams are its cracks), nor on a limb it swaps for
          // a Goldmend piece from Stage II (goldmend-concepts.ts).
          parts: (
            [
              "head",
              "body",
              "tail",
              "armL",
              "armR",
              "legL",
              "legR",
              "wings",
            ] as const
          ).filter(
            (part) =>
              !GOLDMEND_CONCEPTS[id]?.restyle?.[part] &&
              !GOLDMEND_CONCEPTS[id]?.swap?.[part],
          ),
        },
        accessories: ["modern-goldmend"],
        // Its own head-top piece is re-made, or kept under a halo, by the
        // Goldmend block (goldmend-heads.ts), which measures it first.
        replaces: ["scarf"],
        // Its held piece re-made for the set (goldmend-held.ts).
        ...(holdsGoldmend(id) ? { heldOff: true } : {}),
        trail: { kind: "star", colors: [hex, 0xf0d68a] },
        skill: hex,
        detail: "glint",
        goldmend: id,
      } satisfies SkinArt,
    ];
  }),
);
