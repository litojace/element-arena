/**
 * Dragonling's own piece (a Legendary), beside its own horns: small dragon
 * wings on its back, each a few ribs webbed with a scalloped edge. They
 * ride the ornament's bone on its body (`accTop`, the rig's "beat"): they
 * beat, faster on the move. Layered by where they are (CLAUDE.md): behind
 * its body from the front and three-quarters front, over its back from
 * behind, and in profile its near wing in front, its far wing behind.
 */
import type { PetColors } from "../../../../../packages/shared/src/pets";
import type { PetView } from "../pet-art";
import { dark, light } from "../pet-colour";
import { f, type FormPaint, type FormPieces } from "../mythic/kit";

/** Where its wings grow from, by view (drawing units): the rig beats them there. */
export const WING_ROOT: Record<PetView, [number, number]> = {
  front: [50, 64],
  front3q: [54, 64],
  side: [61, 66],
  back3q: [50, 66],
  back: [50, 66],
};
/** Their size: big enough that from the front their tips show past its quills. */
const SPAN = 1.6;

/** A wing from (x, y), out to the side `dir`, `k` its size. */
function wing(
  x: number,
  y: number,
  dir: 1 | -1,
  k: number,
  c: PetColors,
  line: string,
) {
  const X = (dx: number) => f(x + dir * dx * k),
    Y = (dy: number) => f(y + dy * k);
  const web =
    `M${X(0)} ${Y(0)} L ${X(9)} ${Y(-13)} L ${X(19)} ${Y(-16)} ` +
    `Q ${X(17)} ${Y(-9)} ${X(20)} ${Y(-5)} Q ${X(14)} ${Y(-6)} ${X(13)} ${Y(-1)} Q ${X(8)} ${Y(-3)} ${X(6)} ${Y(3)} Z`;
  return (
    `<path d="${web}" fill="${light(c.accent, 0.15)}" stroke="${line}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="M${X(9)} ${Y(-13)} L ${X(13)} ${Y(-1)} M${X(9)} ${Y(-13)} L ${X(20)} ${Y(-5)}" stroke="${dark(c.accent, 0.3)}" stroke-width=".9" stroke-linecap="round"/>` +
    `<path d="M${X(0)} ${Y(0)} L ${X(9)} ${Y(-13)} L ${X(19)} ${Y(-16)}" fill="none" stroke="${dark(c.accent, 0.35)}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`
  );
}

export function dragonWings(p: FormPaint, view: PetView): FormPieces {
  const { c, line } = p;
  const [x, y] = WING_ROOT[view];
  if (view === "side") {
    // Its near wing in front (rising back from its back), its far one behind.
    return {
      accTop: {
        under: wing(x - 3, y - 1, 1, 0.9 * SPAN, c, line),
        over: wing(x, y, 1, SPAN, c, line),
      },
    };
  }
  const k = (view === "front3q" || view === "back3q" ? 0.9 : 1) * SPAN;
  const both = wing(x - 5, y, -1, k, c, line) + wing(x + 5, y, 1, k, c, line);
  if (view === "back" || view === "back3q") return { accTop: { over: both } };
  return { accTop: { under: both } };
}
