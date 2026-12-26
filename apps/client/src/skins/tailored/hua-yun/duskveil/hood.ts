import { DUSKVEIL_HOOD } from "../../../../champion-redesign/plush/duskveil";
import {
  flat,
  line,
  mirroredPath,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fading, fold } from "../../folds";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { keptFace, MOON, roundFace } from "../../wraith";
import { AMBER, CREAM, INDIGO, INK } from "./cloth";

/** A plain cloth hood in its own hood's shape, bound in indigo at the face. */
const CUT: Record<RedesignView, string> = {
  down: DUSKVEIL_HOOD.front,
  up: mirroredPath(DUSKVEIL_HOOD.front),
  left: DUSKVEIL_HOOD.side,
};
const CREASES: Record<RedesignView, readonly (readonly Pt[])[]> = {
  down: [
    [
      [92, 40],
      [72, 58],
      [57, 92],
    ],
    [
      [106, 40],
      [130, 60],
      [142, 96],
    ],
  ],
  left: [
    [
      [100, 40],
      [124, 62],
      [128, 108],
    ],
    [
      [92, 40],
      [80, 50],
      [68, 58],
    ],
  ],
  up: [
    [
      [94, 40],
      [70, 62],
      [59, 100],
    ],
    [
      [106, 40],
      [130, 60],
      [142, 98],
    ],
  ],
};
/** The cord that gathers it under the tip. */
const TIE: Record<RedesignView, string> = {
  down: "M88 40.4Q99 45.6 111 38",
  left: "M83 43Q95 46.8 110 39.6",
  up: "M112 40.4Q101 45.6 89 38",
};
const cloth = (k: Kit, dir: RedesignView) =>
  k.form(
    CUT[dir],
    clothFill(k, "hood", AMBER, [58, 50, 140, 112]),
    CREASES[dir]
      .map((run, i) => fold(k, `h${i}`, run, i ? 9 : -9, AMBER, { depth: 0.7 }))
      .join("") +
      (dir === "up"
        ? flat(MOON, CREAM.base, 0.95) + line(MOON, AMBER.deep, 1.3)
        : "") +
      fading(
        k,
        "hoodfar",
        [
          [126, 46],
          [144, 78],
          [143, 116],
        ],
        14,
        AMBER.deep,
        0.5,
        true,
      ),
  ) +
  line(TIE[dir], INK, 6.6) +
  line(TIE[dir], INDIGO.base, 3.8) +
  line(TIE[dir], INDIGO.light, 1, 0.8);
const binding = (side: boolean) => {
  const d = roundFace(side ? "side" : "front", 3);
  return (
    line(d, INK, 7.4) +
    line(d, INDIGO.base, 4.6) +
    line(d, CREAM.base, 1.1, 0.9)
  );
};
export const hood = ({ dir }: TailorView): TailoredLayers => ({
  head: {
    keep: keptFace(dir),
    under: (k) => cloth(k, dir),
    ...(dir !== "up" && { over: () => binding(dir === "left") }),
  },
});
