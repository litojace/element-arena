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

/**
 * The Goldmend Mythicals' skin data (first pass, proposal): the champion's
 * own colours under a porcelain glaze (lighter, never erased: its markings,
 * face and `accent` anatomy stay its own), no cracks on the body (owner,
 * 15 Dec), the costume (`modern-goldmend`) and its stage pieces
 * (`goldmend`). Keyed `<champion>-goldmend`; not in the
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
        // No cracks on the body any more (owner, 15 Dec: "t thấy vết nứt
        // trên người skin mythic mới ko cần thiết lắm, bỏ đi"): the glaze,
        // the gold pieces and the halo carry the set.
        accessories: ["modern-goldmend"],
        // Its own head-top piece is re-made, or kept under a halo, by the
        // Goldmend block (goldmend-heads.ts), which measures it first.
        replaces: ["scarf"],
        // Its held piece re-made for the set (goldmend-held.ts).
        ...(holdsGoldmend(id) ? { heldOff: true } : {}),
        ...(id === "tidefin" ? { onPole: true } : {}),
        trail: { kind: "star", colors: [hex, 0xf0d68a] },
        skill: hex,
        detail: "glint",
        goldmend: id,
      } satisfies SkinArt,
    ];
  }),
);
