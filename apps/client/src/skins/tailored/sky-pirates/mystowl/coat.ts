import { flat, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { cutTo, FRONT } from "../../nova-vanguard/kit/cuts";
import type { Kit } from "../../types";
import { braid, buttonOn, GOLD } from "../kit/gold";
import { openFront } from "../kit/open-front";
import { INK, LACE, PLUM, WINE } from "./cloth";
import { tubeStrap } from "./map-tube";

const COAT = cutTo({ hem: 163, wide: [40, 39], sag: 6 });
/** A fall of lace at the throat, three folds deep. */
const jabot = (k: Kit) =>
  [
    [13, 9],
    [6.6, 8],
    [0, 7],
  ]
    .map(([y, wide], i) =>
      k.form(
        `M${-wide * 0.5} ${y - 3}Q0 ${y - 5} ${wide * 0.5} ${y - 3}L${wide} ${y + 5}Q${wide * 0.75} ${y + 8} ${wide * 0.5} ${y + 5.4}Q${wide * 0.25} ${y + 9} 0 ${y + 6}Q${-wide * 0.25} ${y + 9} ${-wide * 0.5} ${y + 5.4}Q${-wide * 0.75} ${y + 8} ${-wide} ${y + 5}Z`,
        clothFill(k, `lace${i}`, LACE, [-8, y - 3, 8, y + 8]),
        line(
          `M-2.4 ${y - 1}Q-3.4 ${y + 3} -3.6 ${y + 5}M2.4 ${y - 1}Q3.4 ${y + 3} 3.6 ${y + 5}`,
          LACE.deep,
          1.1,
          0.7,
        ),
      ),
    )
    .join("") +
  path("M0 -8.6L5 -3.6L0 1.4L-5 -3.6Z", GOLD.mid, ' stroke-width="1.8"') +
  flat("M0 -6L2.6 -3.6L0 -1.2L-2.6 -3.6Z", "#ff6f7c");
export const quartermastersCoat = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir];
  return (
    garment(k, dir, {
      cut: COAT,
      cloth: PLUM,
      ink: INK,
      folds: [
        [-0.86, 144, 7],
        [0.86, 144, 7],
        ...(dir === "up"
          ? ([
              [-0.4, 140, 7],
              [0.4, 140, 7],
            ] as const)
          : []),
      ],
      sewnOn: (kit, on) =>
        braid(on.level(161)) +
        (dir === "up"
          ? seam(on.down(0, 142, 170), PLUM, 2.2) +
            buttonOn(on, INK, -0.16, 144, 2.6) +
            buttonOn(on, INK, 0.16, 144, 2.6)
          : openFront(kit, on, c, {
              edge: [
                [0.42, 108],
                [0.46, 128],
                [0.44, 146],
                [0.58, 166],
              ],
              under: WINE,
              inner:
                seam(on.down(c, 118, 156), WINE, 1.6) +
                [142, 149, 156]
                  .map(
                    (v) =>
                      buttonOn(on, INK, c - 0.13, v, 1.9) +
                      buttonOn(on, INK, c + 0.13, v, 1.9),
                  )
                  .join("") +
                // The waistcoat's points, and the breeches under them.
                braid(on.level(161, c - 0.6, c + 0.6), 1.8),
              trim: (d) => braid(d, 2.6),
            }) +
            tubeStrap(dir) +
            sewn(jabot(kit), on.spot(c, 122))) +
        (dir === "up" ? tubeStrap(dir) : ""),
    }) +
    standCollar(k, dir, {
      cloth: PLUM,
      lining: LACE.base,
      edge: GOLD.mid,
      tall: 13,
      gap: 8,
    })
  );
};
