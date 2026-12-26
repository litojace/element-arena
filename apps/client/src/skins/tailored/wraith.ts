import { group, mirrored } from "../../champion-redesign/kit";
import {
  DUSKVEIL_FACE,
  DUSKVEIL_ROBE,
} from "../../champion-redesign/plush/duskveil";
import { clothFill, type Fabric } from "./fabric";
import { fold, headShade } from "./folds";
import type { Kit, Piece, TailoredLayers, TailorView } from "./types";

/**
 * What a costume needs to know of Duskveil, whose head is a hood with the dark
 * in it, whose body is a robe with no legs, and whose arms are two wide
 * sleeves over that robe.
 */
type Seen = keyof typeof DUSKVEIL_FACE;
/** A ring round the dark in its hood, `out` from the edge of it. */
export const roundFace = (view: Seen, out: number) => {
  const [x, y, rx, ry] = DUSKVEIL_FACE[view],
    [a, b] = [rx + out, ry + out];
  return `M${x - a} ${y}A${a} ${b} 0 1 1 ${x + a} ${y}A${a} ${b} 0 1 1 ${x - a} ${y}Z`;
};
/** What stays of its head under a hood of the costume's: the dark, the smile. */
export const keptFace = (dir: TailorView["dir"]) =>
  dir === "up" ? "" : roundFace(dir === "left" ? "side" : "front", 3);

/** The moon on the back of its hood, for a hood of the costume's. */
export const MOON =
  "M104 70Q82 72 82 92Q84 112 106 112Q117 110 122 101Q106 103 100 91Q97 80 104 70Z";

/** Its robe in the costume's cloth; `worked` lies on the cloth. */
export const wraithRobe = (
  k: Kit,
  dir: TailorView["dir"],
  cloth: Fabric,
  worked = "",
) => {
  const middle = dir === "left" ? 103 : 100;
  return k.form(
    dir === "left" ? DUSKVEIL_ROBE.side : DUSKVEIL_ROBE.front,
    clothFill(k, "robe", cloth, [70, 122, 134, 166]),
    [-26, -13, 0, 13, 26]
      .map((x, i) =>
        fold(
          k,
          `rf${i}`,
          [
            [middle + x * 0.6, 122],
            [middle + x * 0.86, 146],
            [middle + x * 1.14, 178],
          ],
          8,
          cloth,
          { depth: 0.8 },
        ),
      )
      .join("") +
      worked +
      headShade(k, cloth, [116, 140]),
  );
};

/**
 * Its sleeves, drawn once for the front's right one (x 112 to 153, the hand
 * under y 153): turned round for the left one, and for the near one in
 * profile, whose elbow hangs behind.
 */
const NEAR = "translate(222 0) scale(-1 1)";
export const wraithSleeves = (
  { dir }: TailorView,
  sleeve: Piece,
): TailoredLayers =>
  dir === "left"
    ? { armR: { over: (k) => group(sleeve(k), NEAR) } }
    : {
        armR: { over: sleeve },
        armL: { over: (k) => mirrored(sleeve(k)) },
      };
/** That sleeve's cloth, a stitch wider than its own robe's. */
export const WRAITH_SLEEVE = {
  edge: "M112 117Q139 120.6 148.4 136.4Q153.6 146 153.4 154Q142 161 126.4 156.4Q125.4 147 113 135",
  cuff: "M126 148.4Q140 153.4 152 145.6Q154.6 150.4 153.4 154.6Q142 162 126 157.4Q124.6 152.6 126 148.4Z",
};

/** Its crook, out of the near hand and over: what it holds up hangs at the end. */
export const wraithCrook = (dir: TailorView["dir"]) =>
  `${dir === "left" ? "M120 158Q142 160 150 150" : "M138 160Q148 156 152 146"}Q153 142 157 120Q160 98 171 93Q179 91 179 99`;
