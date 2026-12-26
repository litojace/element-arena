import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { wing } from "../../../../champion-redesign/plush/halcyra";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { onTheWing } from "../../../carry-strap";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { clothFill } from "../../fabric";
import { headShade } from "../../folds";
import type { Kit, TailoredLayers } from "../../types";
import { GOLD } from "../metal";
import { trumpet } from "../props/trumpet";
import { FEATHERS, INK, PLUMES } from "./cloth";

/** Its wings under short capped sleeves; the left one closes on the trumpet. */
type View = "front" | "side" | "back";
const CAP: Record<View, { shape: string; end: string }> = {
  front: {
    shape:
      "M113 120Q122 114.6 133 118Q138.6 122 140.6 129.4Q130 137 115 134.6Q111 128 113 120Z",
    end: "M140.6 129.4Q130 137 115 134.6",
  },
  side: {
    shape:
      "M95 121Q104 114 113.4 118.4Q119 123.6 121 130.4Q109 138.6 92 135Q90 128 95 121Z",
    end: "M121 130.4Q109 138.6 92 135",
  },
  back: {
    shape:
      "M100 114Q118 108 132 114Q137.4 119.6 139.6 129Q126 137.6 101.4 134.6Q97 124 100 114Z",
    end: "M139.6 129Q126 137.6 101.4 134.6",
  },
};
const cap = (k: Kit, name: string, view: View) => {
  const { shape, end } = CAP[view];
  return k.form(
    shape,
    clothFill(k, name, PLUMES, [100, 116, 140, 132]),
    headShade(k, PLUMES, [112, 130]) +
      line(end, GOLD.deep, 8.4) +
      line(end, GOLD.base, 6) +
      `<g transform="translate(0 -1.8)">${line(end, GOLD.lit, 1.1)}</g>`,
  );
};
/** How that wing reaches out, and where the trumpet's mouthpiece is. */
const REACH: Record<View, { turn: string; foot: readonly [number, number] }> = {
  front: { turn: "translate(5 1) rotate(-46 118 124)", foot: [156, 164] },
  side: { turn: "translate(6 1) rotate(-42 104 124)", foot: [143, 165] },
  back: { turn: "translate(12 1) rotate(-40 106 120)", foot: [158, 164] },
};
const heraldWing = (k: Kit, view: View) => {
  const { turn, foot } = REACH[view];
  return heldUp(
    slungProp("trumpet", trumpet(k, { foot, tall: 62, lean: 16, ink: INK })) +
      group(
        wing(k, FEATHERS, view, "heraldwing") + cap(k, "heraldcap", view),
        turn,
      ),
  );
};
const APART = {
  front: "translate(8 0) rotate(-12 118 124)",
  back: "translate(9 0)",
};
const freeWing = (k: Kit, view: "front" | "back") =>
  mirrored(
    group(
      wing(k, FEATHERS, view, "freewing") + cap(k, "freecap", view),
      APART[view],
    ),
  );
export const wings = (dir: RedesignView): TailoredLayers => {
  if (dir === "left")
    return { armR: { keep: "", over: (k) => heraldWing(k, "side") } };
  if (dir === "down")
    return {
      armL: { keep: "", over: (k) => freeWing(k, "front") },
      armR: { keep: "", over: (k) => heraldWing(k, "front") },
    };
  // From behind both are one picture, the trumpet on the other side.
  return {
    wings: {
      keep: "",
      over: (k) =>
        onTheWing(
          mirrored(freeWing(k, "back")) + mirrored(heraldWing(k, "back")),
        ),
    },
  };
};
