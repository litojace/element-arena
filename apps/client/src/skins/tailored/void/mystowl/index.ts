import { gorget } from "../../armor/harness";
import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { book } from "./book";
import { headgear } from "./hood";
import { IRON } from "./iron";
import { armor } from "./robe";
import { ruff } from "./ruff";
import { wings } from "./wings";

/**
 * Mystowl "Void Inquisitor": the judge nobody can lie to. An iron hood with a
 * third eye open on its brow, wings of steel feathers, and the Book of
 * Verdicts chained to its gorget, whose clasp is an eye as well.
 *
 * - Stage I: the hood, the armor, the book.
 * - Stage II: two quills on the hood, a ruff of quill blades at its shoulders.
 * - Stage III: two more on the hood, and the ruff a great fan behind it.
 */
export const VOID_INQUISITOR: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    const { dir, stage } = view,
      side = dir === "left";
    return {
      ...headgear(view),
      wings: wings(view),
      ...dressedChest(view, {
        garment: (k) => armor(view)(k) + (side ? book(k, view) : ""),
        shoulders: (k) => (side ? "" : book(k, view)),
        neck: gorget(view, IRON),
        ...(stage > 1 && { back: (k) => ruff(k, view) }),
      }),
    };
  },
};
