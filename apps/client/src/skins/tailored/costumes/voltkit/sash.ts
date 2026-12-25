import { line, type Pt } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { drape } from "../../drape";
import { fold } from "../../folds";
import { lit } from "../../glow";
import { type Kit, type TailorView } from "../../types";
import { GOLD, GOLD_LIT, SASH } from "./cloth";

/** A silk sash wound twice round the belly, knotted, its ends flying. */
export const sash = (k: Kit, dir: TailorView["dir"]) => {
  const side = dir === "left";
  const wound = side
    ? "M75 141.6Q99 151 128 141Q130 147 128.4 153Q100 163 75.4 153.4Q73.6 147 75 141.6Z"
    : "M71.4 141.6Q100 152 128.6 141.6Q130.8 147 129.4 153Q100 164 70.6 153Q69.2 147 71.4 141.6Z";
  const turns = drape([
    [140, side ? 75 : 71, side ? 128 : 129, 9.6],
    [156, side ? 75 : 70, side ? 128.6 : 130, 10.6],
  ]);
  const band = k.form(
    wound,
    clothFill(k, "sash", SASH, [76, 142, 124, 156]),
    fold(k, "w1", turns.along(145.4), 3.4, SASH, { depth: 0.8 }) +
      fold(k, "w2", turns.along(149.2, -1, 0.5), 3, SASH, { depth: 0.6 }),
  );
  if (dir === "up") return band;
  const x = side ? 84 : 100;
  /** One end; its gold fringe twinkles. */
  const end = (name: string, d: string, crease: readonly Pt[], tip: string) =>
    lit(line(tip, GOLD, 1.7), GOLD_LIT, "twinkle") +
    k.form(
      d,
      clothFill(k, name, SASH, [x - 8, 154, x + 10, 160]),
      fold(k, `${name}f`, crease, 3.4, SASH, { depth: 0.75 }),
    );
  return (
    band +
    end(
      "end1",
      `M${x - 3} 153Q${x - 9} 160 ${x - 11.4} 169.4Q${x - 6.4} 171.6 ${x - 1.6} 170.4Q${x} 161 ${x + 2.6} 154Z`,
      [
        [x - 1, 154],
        [x - 5, 162],
        [x - 7, 171],
      ],
      `M${x - 10} 169l-.8 4.6M${x - 7.4} 170l-.6 4.6M${x - 4.8} 170.4l-.3 4.6M${x - 2.4} 170l0 4.6`,
    ) +
    end(
      "end2",
      `M${x} 153Q${x + 6} 158 ${x + 9} 165.6Q${x + 13.4} 166.4 ${x + 17} 163.4Q${x + 13} 155.6 ${x + 5} 151Z`,
      [
        [x + 3, 153],
        [x + 9, 158],
        [x + 13, 165],
      ],
      `M${x + 10} 165.4l1.8 4.2M${x + 12.6} 165.4l2 4.2M${x + 15.2} 164.4l2.4 3.8`,
    ) +
    k.form(
      `M${x - 6} 149Q${x} 145.6 ${x + 6} 149Q${x + 8} 153.6 ${x + 5} 157Q${x} 159.2 ${x - 5} 157Q${x - 8} 153.6 ${x - 6} 149Z`,
      clothFill(k, "knot", SASH, [x - 6, 148, x + 6, 158]),
      fold(
        k,
        "kf",
        [
          [x + 1, 147],
          [x + 2.6, 152],
          [x + 1, 158],
        ],
        3,
        SASH,
      ),
    )
  );
};
