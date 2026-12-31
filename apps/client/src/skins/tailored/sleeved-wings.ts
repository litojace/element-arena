import { group, mirrored } from "../../champion-redesign/kit";
import { tonesOf, wing } from "../../champion-redesign/plush/halcyra";
import type { RedesignView } from "../../champion-redesign/registry";
import { onTheWing } from "../carry-strap";
import { heldUp } from "../free-paw";
import type { Kit, TailoredLayers } from "./types";

/**
 * Halcyra's wings in a costume's sleeves: one reaches out and holds something
 * up, the other hangs a little off the body. Drawn as the viewer's right wing;
 * from behind the pair is one picture, what is held on the other side.
 */
export type WingView = "front" | "side" | "back";
export interface SleevedWings {
  feathers: ReturnType<typeof tonesOf>;
  /** Over each wing, by a name of its own. */
  sleeve: (k: Kit, name: string, view: WingView) => string;
  /** On the wing that holds nothing, under its sleeve. */
  worn?: (k: Kit, view: "front" | "back") => string;
  /** What is held, and how its wing is turned to reach it. */
  held: (k: Kit, view: WingView) => string;
  reach: Record<WingView, string>;
  /** Held before the wing, so that only from behind the wing covers it. */
  heldBefore?: boolean;
}
const APART = {
  front: "translate(8 0) rotate(-12 118 124)",
  back: "translate(9 0)",
};
export function sleevedWings(
  dir: RedesignView,
  { feathers, sleeve, worn, held, reach, heldBefore }: SleevedWings,
): TailoredLayers {
  const holding = (k: Kit, view: WingView) => {
    const thing = held(k, view),
      reached = group(
        wing(k, feathers, view, "heldwing") + sleeve(k, "heldsleeve", view),
        reach[view],
      );
    return heldUp(
      heldBefore && view !== "back" ? reached + thing : thing + reached,
    );
  };
  const hanging = (k: Kit, view: "front" | "back") =>
    mirrored(
      group(
        wing(k, feathers, view, "freewing") +
          (worn?.(k, view) ?? "") +
          sleeve(k, "freesleeve", view),
        APART[view],
      ),
    );
  if (dir === "left")
    return { armR: { keep: "", over: (k) => holding(k, "side") } };
  if (dir === "down")
    return {
      armL: { keep: "", over: (k) => hanging(k, "front") },
      armR: { keep: "", over: (k) => holding(k, "front") },
    };
  return {
    wings: {
      keep: "",
      over: (k) =>
        onTheWing(mirrored(hanging(k, "back")) + mirrored(holding(k, "back"))),
    },
  };
}
