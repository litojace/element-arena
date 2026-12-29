import {
  dot,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import { clothFill, type Fabric } from "../fabric";
import { fold, headShade } from "../folds";
import type { Kit, TailorView } from "../types";
import { goldLine } from "./porcelain";

/** The long pleated robe under a vestment: only the feet show below it. */
const CUT = {
  down: "M82 111Q100 117 118 111Q125.4 117 128 130Q129.6 148 134 167.4Q117 173 100 173Q83 173 66 167.4Q70.4 148 72 130Q74.6 117 82 111Z",
  up: "M82 111Q100 117 118 111Q125.4 117 128 130Q129.6 148 134 167.4Q117 173 100 173Q83 173 66 167.4Q70.4 148 72 130Q74.6 117 82 111Z",
  left: "M86 111Q100 116 114 111Q122 116 126 129Q130 148 134.6 167Q118 173 101 173Q84 173 68.6 167Q71 148 74 129Q78 116 86 111Z",
};
const HEM = {
  down: "M64 164Q83 169.6 100 169.6Q117 169.6 136 164",
  up: "M64 164Q83 169.6 100 169.6Q117 169.6 136 164",
  left: "M66 163.6Q84 169.6 101 169.6Q118 169.6 137 163.6",
};
const pleat = (x: number, middle: number): readonly Pt[] => {
  const out = (x - middle) * 1.0;
  return [
    [middle + out * 0.72, 128],
    [middle + out * 0.86, 148],
    [middle + out, 172],
  ];
};
export const pleatedRobe = (
  k: Kit,
  dir: TailorView["dir"],
  cloth: Fabric,
  /** The band of color above the gold hem. */
  band: string,
) => {
  const middle = dir === "left" ? 101 : 100;
  return k.form(
    CUT[dir],
    clothFill(k, "robe", cloth, [70, 130, 132, 160]),
    [-27, -17, -7, 5, 15, 25]
      .map((x, i) =>
        fold(k, `rp${i}`, pleat(middle + x, middle), 7, cloth, {
          depth: 0.75,
        }),
      )
      .join("") +
      line(HEM[dir], band, 9, 0.9) +
      goldLine(HEM[dir], 2.2) +
      headShade(k, cloth),
  );
};

/**
 * The same silk hung from the waist over the root of a tail, for
 * the layer over the tail: it covers where the tail grows, which comes out from under its edge.
 */
const APRON = "M85 133.6Q100 137.4 115 133.6L121.6 158.6L101 169L80.6 158.6Z";
/** The gold drop at its point, whose weight keeps the silk straight. */
const weight = ([x, y]: Pt) =>
  path(
    `M${x} ${y - 2.4}Q${x + 4.4} ${y + 2.4} ${x} ${y + 5.4}Q${x - 4.4} ${y + 2.4} ${x} ${y - 2.4}Z`,
    "#eab03a",
    ' stroke-width="1.8"',
  ) + dot(x - 1, y + 1.4, 0.9, 1.3, "#fff6cc");
export const silkOverTail = (k: Kit, silk: Fabric, motif: string) =>
  k.form(
    APRON,
    clothFill(k, "apron", silk, [80, 134, 122, 162]),
    [-8, 9]
      .map((x, i) =>
        fold(
          k,
          `ap${i}`,
          [
            [100 + x * 0.8, 134],
            [100 + x, 150],
            [100 + x * 1.2, 166],
          ],
          6,
          silk,
          { depth: 0.55 },
        ),
      )
      .join("") +
      group(motif, "translate(100.6 149) scale(.86)") +
      goldLine(APRON, 3),
  ) + weight([101, 169]);

/** The panel of silk down the front and the back, bound in gold. */
const PANEL = {
  down: "M85 112H115L118.6 158L100 167L81.4 158Z",
  up: "M85 112H115L118.6 158L100 167L81.4 158Z",
  left: "M75 116L92 114L95 158L83 165L71 158Q72 136 75 116Z",
};
export const silkPanel = (
  k: Kit,
  dir: TailorView["dir"],
  silk: Fabric,
  /** What is embroidered on it, drawn round (0, 0). */
  motif: string,
) =>
  k.form(
    PANEL[dir],
    clothFill(k, "panel", silk, [80, 120, 120, 158]),
    group(
      motif,
      dir === "left"
        ? "translate(83 148) scale(.6 .8)"
        : "translate(100 146) scale(.86)",
    ) +
      headShade(k, silk, [112, 134]) +
      goldLine(PANEL[dir], 3),
  );
