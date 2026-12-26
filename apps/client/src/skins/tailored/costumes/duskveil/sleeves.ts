import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { DRESS_SLEEVES } from "../../../../champion-redesign/duskveil-dress";
import { fadedOut } from "../../armhole";
import { shoulderCloth } from "../../bodice";
import { clothFill } from "../../fabric";
import { headShade } from "../../folds";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { GAUZE, INK, SHADE, WHITE } from "./cloth";
import { showsThrough } from "./gauze";

/**
 * The gown's sleeves, cut on the wraith's own wide ones (duskveil-dress.ts):
 * the gauze, and the white tunic's longer sleeve coming out of its end.
 */
type Cut = (typeof DRESS_SLEEVES)[keyof typeof DRESS_SLEEVES];
/** Drawn up, clear of the pale hands that come out of them. */
const DRAWN_UP = "matrix(1 0 0 .87 0 15.3)",
  LONGER = "translate(.4 5.6)",
  /** Only its end shows: higher up it would glint past the armhole. */
  END = "M0 147H222V200H0Z";
const sleeve = (
  k: Kit,
  name: string,
  { cloth, edge, ends, cuff, folds, light }: Cut,
) =>
  group(
    k.cut(
      group(
        k.form(cloth, clothFill(k, `${name}w`, WHITE, light), "", {
          outline: edge,
        }),
        LONGER,
      ),
      END,
    ) +
      k.form(
        cloth,
        clothFill(k, name, GAUZE, light),
        showsThrough(cloth) +
          shoulderCloth(k, GAUZE) +
          line(folds, GAUZE.deep, 1.8, 0.7) +
          line(cuff, GAUZE.deep, 1.2, 0.8) +
          line(edge, GAUZE.light, 4.4, 0.35) +
          headShade(k, GAUZE, SHADE),
        { outline: edge },
      ) +
      (ends?.map((run) => fadedOut(run, INK)).join("") ?? ""),
    DRAWN_UP,
  );

export const sleeves = ({ dir }: TailorView): TailoredLayers => {
  const { front, side } = DRESS_SLEEVES;
  if (dir === "left")
    return {
      armR: {
        keep: "M40 146H122V200H40Z",
        over: (k) => sleeve(k, "near", side),
      },
    };
  return {
    armR: { keep: "M100 146H180V200H100Z", over: (k) => sleeve(k, "r", front) },
    armL: {
      keep: "M100 146L20 146L20 200L100 200Z",
      over: (k) => mirrored(sleeve(k, "l", front)),
    },
  };
};
