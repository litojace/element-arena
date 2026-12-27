import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { headShade } from "../../folds";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { onTheWing } from "../../../carry-strap";
import { MOSS, MOSS_DARK } from "../kit/cloth";

/**
 * The short caps of its jerkin, on the shoulders of its wings, which are its
 * arms: from the front and in profile on the arms' layers, from behind on the
 * wings'. One wing for each way it is seen, on the viewer's right.
 */
const CAP = {
  front: {
    shape:
      "M118 124Q125.4 121 129 111.6Q135.6 113.6 140 119Q146.4 126 149 134.6Q141 140 132 137.6Q125 140 118.6 137Z",
    outline:
      "M129 111.6Q135.6 113.6 140 119Q146.4 126 149 134.6Q141 140 132 137.6Q125 140 118.6 137",
    hem: "M149 134.6Q141 140 132 137.6Q125 140 118.6 137",
  },
  side: {
    shape:
      "M96 126.6Q112 126.4 121 114.4Q125 119 128 124Q133.6 130.6 136 137Q127 143.6 116 141.6Q104.6 141 98 135.4Q95 131 96 126.6Z",
    outline:
      "M121 114.4Q125 119 128 124Q133.6 130.6 136 137Q127 143.6 116 141.6Q104.6 141 98 135.4",
    hem: "M136 137Q127 143.6 116 141.6Q104.6 141 98 135.4",
  },
} as const;
const cap = (k: Kit, name: string, seen: keyof typeof CAP) => {
  const { shape, outline, hem } = CAP[seen];
  return k.form(
    shape,
    clothFill(k, name, MOSS, [100, 116, 144, 138]),
    line(hem, MOSS.deep, 9, 0.4) +
      line(hem, MOSS_DARK.base, 6.4) +
      headShade(k, MOSS, [110, 126]),
    { outline },
  );
};
export const wingCaps = ({ dir }: TailorView): TailoredLayers => {
  if (dir === "up")
    return {
      wings: {
        over: (k) =>
          onTheWing(
            ["r", "l"]
              .map((name) => {
                const one = group(cap(k, name, "front"), "translate(2 1)");
                return name === "r" ? one : mirrored(one);
              })
              .join(""),
          ),
      },
    };
  if (dir === "left") return { armR: { over: (k) => cap(k, "n", "side") } };
  return {
    armR: { over: (k) => cap(k, "r", "front") },
    armL: { over: (k) => mirrored(cap(k, "l", "front")) },
  };
};
