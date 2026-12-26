import { flat, group, line } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import { goldLine } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { keptFace, roundFace } from "../../wraith";
import { headboat } from "./boat";
import { INK, MOONLIT, NIGHT, stars, WARE } from "./ware";

/**
 * Its hood in moonlit silk, laid down round the head so that the boat can lie
 * on it, bound in gold round the dark; the dark is its own.
 */
const HEM = {
  down: "M145 107Q142 115 138 108Q135 105 133 111Q129 119 124 113Q115 125 100 125Q85 125 76 113Q71 119 67 111Q65 105 62 108Q58 115 55 107",
  up: "M145 107Q142 115 138 108Q135 105 133 111Q129 119 124 113Q115 125 100 125Q85 125 76 113Q71 119 67 111Q65 105 62 108Q58 115 55 107",
  left: "M139 110Q135 118 130 110Q127 107 124 115Q118 123 112 116Q102 126 84 125Q65 122 56 106",
};
const CUT = {
  down: `M55 107Q46 70 72 54Q86 46 100 46Q114 46 128 54Q154 70 145 107${HEM.down.slice(8)}Z`,
  up: `M55 107Q46 70 72 54Q86 46 100 46Q114 46 128 54Q154 70 145 107${HEM.up.slice(8)}Z`,
  left: `M56 106Q46 74 68 57Q82 46 98 46Q122 46 134 64Q146 84 139 110${HEM.left.slice(8)}Z`,
};
const FOLDS = {
  down: [58, 142],
  up: [66, 88, 112, 134],
  left: [116, 132],
};
/** Sewn on the back of it: the moon as it was before it was a boat. */
const MOON =
  "M104 70Q82 72 82 92Q84 112 106 112Q117 110 122 101Q106 103 100 91Q97 80 104 70Z";
const hood = (k: Kit, dir: TailorView["dir"]) =>
  k.form(
    CUT[dir],
    clothFill(k, "hood", MOONLIT, [60, 54, 140, 116]),
    FOLDS[dir]
      .map((x, i) =>
        fold(
          k,
          `hf${i}`,
          [
            [100 + (x - 100) * 0.7, 54],
            [x, 84],
            [x + (x - 100) * 0.04, 116],
          ],
          9,
          MOONLIT,
          { depth: 0.6 },
        ),
      )
      .join("") +
      line(HEM[dir], NIGHT.base, 9) +
      goldLine(HEM[dir], 2) +
      (dir === "up"
        ? flat(MOON, NIGHT.base) +
          goldLine(MOON, 1.8) +
          stars([
            [118, 84, 6],
            [70, 92, 4.4],
            [132, 98, 4],
          ])
        : stars(
            dir === "left"
              ? [
                  [116, 78, 5.4],
                  [127, 94, 3.8],
                ]
              : [
                  [57, 80, 3.6],
                  [143, 80, 3.6],
                ],
          )),
  );
const rim = (side: boolean) => {
  const d = roundFace(side ? "side" : "front", 4.4);
  return line(d, INK, 7.6) + goldLine(d, 3.2);
};
/** Its halo, from Stage II: between the ends of the boat, clear of the star. */
const HALO: Record<2 | 3, Halo> = {
  2: { x: 100, y: 16.4, rx: 24, ry: 4, light: WARE.light, ink: INK },
  3: { x: 100, y: 16.6, rx: 32, ry: 4.3, light: WARE.light, ink: INK },
};
const glory = (k: Kit, stage: 2 | 3) => {
  const h = HALO[stage];
  return (
    halo(h, 3.4) +
    (stage < 3 ? [0] : [-0.76, 0, 0.76])
      .map((t, i) => stone(k, `hs${i}`, WARE, onHalo(h, t), 2.4))
      .join("")
  );
};
const ABOARD = {
  down: "translate(100 57)",
  up: "translate(100 57)",
  left: "translate(94 57) rotate(-4) scale(.86 1)",
};
export const headgear = ({ dir, stage }: TailorView): TailoredLayers => ({
  head: {
    keep: keptFace(dir),
    under: (k) => hood(k, dir),
    over: (k) =>
      (dir === "up" ? "" : rim(dir === "left")) +
      group(headboat(k, stage), ABOARD[dir]),
  },
  ...(stage > 1 && { flame: { over: (k) => glory(k, stage as 2 | 3) } }),
});
