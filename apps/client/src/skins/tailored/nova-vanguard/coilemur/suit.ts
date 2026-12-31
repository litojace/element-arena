import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { seat } from "../../stars-stripes/props/seat";
import { flapOverTail } from "../../over-tail/flap";
import type { Kit } from "../../types";
import { standCollar } from "../kit/collar";
import { FRONT } from "../kit/cuts";
import { corpsStar, lightSeam } from "../kit/light";
import { CARBON, CHANNEL, FLAME, INK, LANE, SILVER, WHITE } from "./cloth";

const run = (on: Drape, spots: readonly Pt[]) =>
  smooth(
    spots.map(([u, v]): Pt => {
      const { x, y } = on.spot(Math.max(-1, Math.min(1, u)), v);
      return [x, y];
    }),
    false,
  );
/** From the left shoulder it sweeps across to the other hip, like a bend taken fast. */
const bend = (c: number, shift: number): Pt[] => [
  [c + 1.1, 127 + shift],
  [c + 0.5, 133 + shift],
  [c - 0.1, 138.6 + shift],
  [c - 0.7, 142 + shift],
  [c - 1.4, 143 + shift],
];
const sash = (k: Kit, on: Drape, c: number) =>
  flat(
    `${run(on, bend(c, 0))}L40 180H160V100Z`,
    clothFill(k, "carbon", CARBON, [76, 124, 128, 158]),
  ) +
  line(run(on, bend(c, -4)), FLAME.deep, 4.6) +
  line(run(on, bend(c, -4)), FLAME.base, 3) +
  lightSeam(run(on, bend(c, 3.4)), LANE, CHANNEL, 2.2) +
  lightSeam(run(on, bend(c, 10.4)), LANE, CHANNEL, 1.5);
/** Arrows down the back, each a shade shorter: which way is forward. */
const arrows = (on: Drape) =>
  [126, 135, 144]
    .map((v, i) =>
      lightSeam(
        run(on, [
          [-0.34 + i * 0.06, v + 4],
          [0, v - 3],
          [0.34 - i * 0.06, v + 4],
        ]),
        LANE,
        CHANNEL,
        2.2 - i * 0.3,
      ),
    )
    .join("");
/** The pad over its tail, held by the two braces; the last arrow is on it. */
export const TAIL_PAD = flapOverTail({
  top: 149,
  out: [84, 151],
  foot: 165.6,
  wide: [16, 18.4],
  cloth: CARBON,
  worn: (_, on, edge) =>
    line(edge, FLAME.deep, 6.4) +
    line(edge, FLAME.base, 4.4) +
    line(edge, FLAME.light, 1, 0.7) +
    lightSeam(
      run(on, [
        [-0.42, 162],
        [0, 156],
        [0.42, 162],
      ]),
      LANE,
      CHANNEL,
      1.8,
    ),
  hungBy: () =>
    [86.4, 113.6]
      .map(
        (x) =>
          dot(x, 151.4, 2.8, 2.8, INK) + dot(x, 151.4, 1.7, 1.7, SILVER.lit),
      )
      .join(""),
});
export const racingSuit = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir];
  return (
    seat(k, dir, CARBON) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: WHITE,
      ink: INK,
      woven: (kit, on) =>
        dir === "up"
          ? flat(
              on.band(146, 170),
              clothFill(kit, "carbon", CARBON, [76, 146, 128, 160]),
            )
          : sash(kit, on, c),
      sewnOn: (_, on) =>
        dir === "up"
          ? [-0.72, 0.72]
              .map(
                (u) =>
                  line(
                    run(on, [
                      [u, 110],
                      [u * 0.94, 130],
                      [u, 160],
                    ]),
                    FLAME.deep,
                    4.4,
                  ) +
                  line(
                    run(on, [
                      [u, 110],
                      [u * 0.94, 130],
                      [u, 160],
                    ]),
                    FLAME.base,
                    2.8,
                  ),
              )
              .join("") + arrows(on)
          : // The zip, with a ring to pull it by.
            line(
              run(on, [
                [c, 118],
                [c, 130],
              ]),
              SILVER.deep,
              2.4,
            ) +
            sewn(
              dot(0, 0, 3, 3, INK) + dot(0, 0, 1.8, 1.8, SILVER.lit),
              on.spot(c, 131),
            ) +
            (dir === "down"
              ? sewn(corpsStar(5.4, LANE, CHANNEL), on.spot(-0.5, 126))
              : ""),
    }) +
    standCollar(k, dir, {
      cloth: CARBON,
      lining: FLAME.base,
      edge: FLAME.base,
      tall: 11,
      gap: 5,
    })
  );
};
