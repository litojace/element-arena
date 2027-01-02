import { edged, mirrored } from "../../champion-redesign/kit";
import type { Piece, TailoredLayers, TailorView } from "./types";

/**
 * Halcyra's short sleeves with the wing raised, from the front. At rest the
 * inner side of one lies on the garment in its own cloth, with no line; raised,
 * that side is the sleeve's underside, out in the air: it was cloth with no
 * edge, cut off flat on the chest (the owner, 1 Jan, on Duskveil's). So there
 * it has its line, from the hem into the armpit, and its root goes in under the
 * garment (over-shoulders.ts).
 */
const MARK = "data-raised-sleeve";
/** Whether an arm's drawing has such a sleeve: one of its own for when it is
 *  raised, where its champion's costumes share the resting one. */
export const hasRaisedSleeve = (svg: string) => svg.includes(MARK);

/** That side as the sleeves are cut, on the viewer's right, up from the hem. */
export const UNDERSIDE = {
  /** A cap to the bend of the wing (wing-sleeves.ts). */
  short: "M118.4 134Q117 120 112 110",
  /** One that goes on past the bend. */
  long: "M119 142Q118 124 112 110",
  /** That one with fur at its hem: the line ends at the fur, not across it. */
  furred: "M118.7 136.5Q117.4 122 112 110",
} as const;

/** `underside`: none for a sleeve that has its line all round at rest too, and
 *  only goes in under the garment. */
export function raisedWingSleeves(
  { dir, arms }: Pick<TailorView, "dir" | "arms">,
  wings: TailoredLayers,
  underside?: string,
): TailoredLayers {
  const { armL, armR } = wings;
  if (arms !== "raised" || dir !== "down" || !armL?.over || !armR?.over)
    return wings;
  const lined =
    (sleeve: Piece, line: string): Piece =>
    (k) =>
      `<g ${MARK}="1">${sleeve(k)}${line}</g>`;
  const line = underside ? edged(underside) : "";
  return {
    ...wings,
    armR: { ...armR, over: lined(armR.over, line) },
    armL: { ...armL, over: lined(armL.over, mirrored(line)) },
  };
}
