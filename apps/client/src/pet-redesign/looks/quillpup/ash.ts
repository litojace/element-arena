import type { BodyView } from "../../../pets/pet-bodies";
import { fill, lit } from "../../kit";
import { quiff, QUIFF, wholeCoat } from "../../quillpup-coat";
import type { LookDraw, SkinLook } from "../look";

/** A badger's mask: dark all round its pale face, the stripe running up from it. */
const MASK: Partial<Record<BodyView, string>> = {
  front:
    "M20 40H80V68C74 69 70.6 64 69.8 57C68 45 54.6 44.6 50 51.4C45.4 44.6 32 45 30.2 57C29.4 64 26 69 20 68Z",
  front3q:
    "M20 40H80V66C70 70 61.4 66 59.2 57.4C57.6 45.6 43.6 44.8 39.4 51.6C35.6 45.4 26.8 47.4 26.4 57L20 62Z",
  side: "M22 40H72V64C62 69 52 66 49.8 58C49 51 45 48.4 39 48.4C32 48.6 29 56 25 59Z",
};

/** Ash: a banked fire, embers in the tips of its charcoal quills. */
const draw: LookDraw = (p, view) => {
  const { accent, trim, belly } = p.c;
  const ember = ["#ff7a2e", "#ffb52e"] as const;
  const coal = lit(accent, 0.34);
  const mask = MASK[view];
  const at = view === "back" || view === "back3q" ? undefined : QUIFF[view];
  return {
    body: {
      marks: mask && fill(mask, lit(accent, 0.12)),
      quiff:
        at &&
        quiff(
          p,
          at.dx,
          at.k,
          fill(
            "M43 52C42 42 43 34 45 24H58C55 33 56 42 57 52Z",
            lit(belly, 0.6),
          ),
        ),
      // About one tip in three still glows.
      quills: wholeCoat(p, view, (row, i) =>
        (i * 2 + row * 3) % 5 === 1
          ? ember[(row + i) % 2]
          : (i * 2 + row * 3) % 5 === 3 && row > 2
            ? trim
            : coal,
      ),
    },
  };
};
export const ash: SkinLook = { draw };
