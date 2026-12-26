import { dot, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { seam } from "../../folds";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { standCollar } from "../kit/collar";
import { cutTo, FRONT } from "../kit/cuts";
import { lightSeam } from "../kit/light";
import { CHANNEL, HEAL, INK, TEAL, WHITE } from "./cloth";
import { flameHeart } from "./heart";

const WRAP = cutTo({ hem: 159, wide: [35, 34.6], sag: 6 });
const run = (on: Drape, spots: readonly Pt[]) =>
  smooth(
    spots.map(([u, v]): Pt => {
      const { x, y } = on.spot(Math.max(-1, u), v);
      return [x, y];
    }),
    false,
  );
const trimmed = (d: string) =>
  line(d, INK, 7) + line(d, TEAL.base, 4.4) + line(d, TEAL.light, 1, 0.8);
/** One front laid across the other, from the neck round to the hip. */
const crossing = (on: Drape, c: number) =>
  trimmed(
    run(on, [
      [c + 0.34, 112],
      [c + 0.1, 124],
      [c - 0.36, 137],
      [c - 0.5, 148],
      [c - 0.52, 168],
    ]),
  );
export const wrapCoat = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir];
  return (
    seat(k, dir, TEAL) +
    garment(k, dir, {
      cut: WRAP,
      cloth: WHITE,
      ink: INK,
      folds: [
        [-0.8, 148, 5],
        [0.36, 150, 5],
        [0.78, 146, 6],
      ],
      sewnOn: (_, on) =>
        line(on.level(157.4), TEAL.deep, 5) +
        line(on.level(157.4), TEAL.base, 3.4) +
        (dir === "up"
          ? seam(on.down(0, 118, 156), WHITE, 1.5)
          : crossing(on, c)) +
        // Its sash, tied at the hip.
        line(on.level(145), INK, 9.6) +
        line(on.level(145), TEAL.base, 7) +
        line(on.level(142.8), TEAL.light, 1, 0.8) +
        lightSeam(on.level(146), HEAL, CHANNEL, 1.5) +
        (dir === "down"
          ? sewn(
              dot(0, 0, 6.6, 6.6, INK) +
                dot(0, 0, 5.3, 5.3, "#ffffff") +
                `<g transform="translate(0 .6)">${flameHeart(3.5)}</g>`,
              on.spot(0.62, 131),
            )
          : ""),
    }) +
    standCollar(k, dir, {
      cloth: WHITE,
      lining: TEAL.base,
      edge: TEAL.base,
      tall: 10,
      gap: 5,
    })
  );
};
