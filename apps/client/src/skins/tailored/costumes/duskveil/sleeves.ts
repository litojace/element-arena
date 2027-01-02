import { group, line } from "../../../../champion-redesign/kit";
import { fadedOut } from "../../armhole";
import { shoulderCloth } from "../../bodice";
import { clothFill } from "../../fabric";
import { headShade } from "../../folds";
import type { Kit, TailorView } from "../../types";
import { dressSleeves, type DressCut } from "../../wraith";
import { GAUZE, INK, SHADE, WHITE } from "./cloth";
import { showsThrough } from "./gauze";

/**
 * The gown's sleeves, cut on the wraith's own wide ones (duskveil-dress.ts):
 * the gauze, and the white tunic's longer sleeve coming out of its end.
 */
/** Drawn up, clear of the pale hands that come out of them. */
const DRAWN_UP = "matrix(1 0 0 .87 0 15.3)",
  LONGER = { front: "translate(1.3 5.4)", side: "translate(-1.3 5.4)" },
  /**
   * Only its end shows, below the gauze's own slanted one: higher up it would
   * glint past the sleeve's inner side.
   */
  END = {
    front: "M100 159.4L120 157L146 151H222V200H100Z",
    side: "M0 151H74L100 157L122 159.4V200H0Z",
  };
const sleeve = (
  k: Kit,
  name: string,
  { cloth, edge, ends, cuff, folds, light }: DressCut,
) => {
  const view = name === "near" ? "side" : "front";
  return group(
    k.cut(
      group(
        k.form(cloth, clothFill(k, `${name}w`, WHITE, light), "", {
          outline: edge,
        }),
        LONGER[view],
      ),
      END[view],
    ) +
      k.form(
        cloth,
        clothFill(k, name, GAUZE, light),
        showsThrough(cloth) +
          shoulderCloth(k, GAUZE) +
          line(folds.split(/(?=M)/)[0], GAUZE.deep, 1.1, 0.45) +
          line(cuff, GAUZE.deep, 0.9, 0.55) +
          line(edge, GAUZE.light, 4.8, 0.8) +
          headShade(k, GAUZE, SHADE),
        { outline: edge },
      ) +
      (ends?.map((run) => fadedOut(run, INK)).join("") ?? ""),
    DRAWN_UP,
  );
};

export const sleeves = (view: TailorView) => dressSleeves(view, sleeve, 146);
