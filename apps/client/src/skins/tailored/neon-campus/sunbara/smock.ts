import { flat, line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { loafShoulders } from "../../bag-sleeves";
import { openShoulders } from "../../bodice";
import { softBow } from "../../bow";
import { drape, sewn } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade } from "../../folds";
import type { Kit } from "../../types";
import { INK, PAINTS, RED, SHADE, SMOCK } from "./cloth";

type Side = "front" | "side";
/** Round the loaf of its body, as CUT is. */
const ROUND = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.4, 146.6, 5],
    [165, 47.4, 152.6, 6],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 150, 5],
    [165, 61.8, 156, 6],
  ]),
};
/** Where the yoke ends and the gathered cloth begins. */
const YOKE = 127;
/** A dab wiped off the brush. */
const DAB = "M-3 -1.4Q-1 -4 2 -2.6Q5 -1.6 3.4 1.2Q1 3.6 -2 2.4Q-4.4 1 -3 -1.4Z";
const DABS: Record<
  RedesignView,
  readonly (readonly [u: number, v: number, paint: number])[]
> = {
  down: [
    [-0.6, 160, 4],
    [-0.3, 159, 1],
    [0.6, 158, 3],
  ],
  left: [
    [-0.4, 158, 1],
    [0.04, 160, 3],
    [0.5, 159, 4],
  ],
  up: [
    [-0.5, 156, 3],
    [0.62, 151, 5],
  ],
};
/** A painter's smock, gathered full below its yoke. */
export const smock = (k: Kit, dir: RedesignView) => {
  const side: Side = dir === "left" ? "side" : "front",
    cut = CUT[side],
    on = ROUND[side];
  const { outline, ends } =
    side === "front"
      ? openShoulders(cut, INK)
      : { outline: cut.replace(/Z$/, ""), ends: "" };
  const gathers = [-0.78, -0.56, -0.34, -0.12, 0.12, 0.34, 0.56, 0.78];
  return (
    k.form(
      cut,
      clothFill(k, "smock", SMOCK, [48, 128, 152, 152]),
      [-0.66, -0.22, 0.24, 0.68]
        .map((u, i) =>
          fold(k, `s${i}`, on.down(u, YOKE + 2, 172), 9, SMOCK, {
            depth: 0.7,
          }),
        )
        .join("") +
        line(
          gathers
            .map((u, i) =>
              smooth(on.down(u, YOKE + 1, YOKE + (i % 2 ? 9 : 14), 3), false),
            )
            .join(""),
          SMOCK.deep,
          1.3,
          0.8,
        ) +
        // From the front the folded arms lie over the yoke's seam.
        (dir === "down"
          ? loafShoulders(k, SMOCK)
          : line(on.level(YOKE), SMOCK.deep, 1.8) +
            line(on.level(YOKE - 2), "#ffffff", 1.2)) +
        fading(k, "far", on.down(0.99, 120, 170), 14, SMOCK.deep, 0.6, true) +
        DABS[dir]
          .map(([u, v, paint]) =>
            sewn(flat(DAB, PAINTS[paint]), on.spot(u, v), 1.1),
          )
          .join("") +
        line(on.level(162), SMOCK.deep, 1.2, 0.8) +
        headShade(k, SMOCK, SHADE),
      { outline },
    ) +
    ends +
    (dir === "up"
      ? ""
      : softBow(k, {
          cloth: RED,
          edge: RED.light,
          at: dir === "left" ? [82, 123] : [100, 124],
          size: dir === "left" ? 0.66 : 0.8,
          loops: dir === "left" ? [0.7, 0.95] : [1, 1],
        }))
  );
};
