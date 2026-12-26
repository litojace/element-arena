import { dot, flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { hem } from "../../folds";
import type { Kit } from "../../types";
import { LONG, middleJacket, sideOf, type Side } from "../middle-jacket";
import { GILT, INK, JADE, RED, SHADE, WHITE } from "./cloth";

/**
 * The toy's armor, painted gold on the clay over a red robe: a breastplate of
 * scales with a round mirror on it, a green belt, and a panel over each hip.
 */
const PLATE: Record<Side, string> = {
  front:
    "M86 107Q79 111 76 119.6Q73.4 130 73.2 141Q86 147.6 100 147.6Q114 147.6 126.8 141Q126.6 130 124 119.6Q121 111 114 107Z",
  side: "M89 107Q82 111 79 119.6Q75.8 130 75.6 141Q88 147.6 101 147.6Q115 147.6 127.4 141Q127.2 130 121.6 119.6Q118 111 111 107Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 81, 119, 5],
    [119.6, 75.4, 124.6, 6],
    [160, 71, 129, 6],
  ]),
  side: drape([
    [108, 85, 115, 5],
    [119.6, 78.4, 122, 6],
    [160, 73.4, 129, 6],
  ]),
};
const SCALE = "M-3.6 -3Q0 -4.4 3.6 -3L3.4 1Q2 4 0 4.6Q-2 4 -3.4 1Z";
const scales = (on: Drape, from: number, to: number, u0 = -1, u1 = 1) => {
  let art = "";
  let odd = false;
  for (let v = from; v < to; v += 6, odd = !odd)
    for (let u = -1 + (odd ? 0.1 : 0); u <= 1.02; u += 0.2)
      if (u >= u0 - 0.02 && u <= u1 + 0.02)
        art += sewn(
          line(SCALE, GILT.deep, 1.5) +
            line("M-2 -1.6Q-1.8 1 -0.6 2.6", GILT.light, 1),
          on.spot(u, v),
        );
  return art;
};
/** The polished round over the heart; two on the back in real armor, one here. */
const mirror =
  dot(0, 0, 9, 9, INK) +
  dot(0, 0, 7.6, 7.6, GILT.base) +
  dot(0, 0, 5.8, 5.8, GILT.deep) +
  dot(0, 0, 4.9, 4.9, "#e9fbf4") +
  flat("M-3.6 1Q-3.4 -3.6 1 -4Q-1.6 -2 -1.8 1.6Z", "#ffffff") +
  flat("M1 3.8Q4 3 4 -0.6Q3 2 1 3.8Z", JADE.base, 0.6);
const MIRROR: Record<RedesignView, readonly [number, number]> = {
  down: [0, 125],
  left: [-0.44, 125],
  up: [0, 125],
};
const robe = middleJacket({
  cloth: RED,
  under: WHITE,
  ink: INK,
  cut: LONG,
  foot: 166,
  shade: SHADE,
  cord: GILT.base,
  buttonsAt: [],
  worn: (_, on) => hem(on.level(164.6), RED, GILT.base, GILT.light, 3.4),
});
const HIPS: Record<RedesignView, readonly (readonly [number, number])[]> = {
  down: [
    [-0.94, -0.3],
    [0.3, 0.94],
  ],
  left: [[-0.2, 0.62]],
  up: [
    [-0.94, -0.3],
    [0.3, 0.94],
  ],
};
export const armor = (dir: RedesignView) => (k: Kit) => {
  const side = sideOf(dir),
    on = ROUND[side];
  const hips = HIPS[dir]
    .map(([a, b], i) =>
      k.form(
        on.band(142, 159, a, b),
        clothFill(k, `hip${i}`, GILT, [72, 142, 128, 160]),
        scales(on, 146, 158, a, b) +
          line(on.level(157.4, a, b), RED.base, 2.6) +
          line(on.level(155.4, a, b), GILT.deep, 1),
      ),
    )
    .join("");
  return (
    robe(k, dir) +
    hips +
    k.form(
      PLATE[side],
      clothFill(k, "plate", GILT, [74, 112, 128, 142]),
      scales(on, 113, 141) + flat(on.band(100, 116), GILT.deep, 0.45),
    ) +
    sewn(mirror, on.spot(...MIRROR[dir])) +
    k.form(
      on.band(137, 143.6),
      clothFill(k, "belt", JADE, [72, 138, 128, 144]),
      line(on.level(138.6) + on.level(142.4), GILT.base, 1.1),
      { outline: on.level(137) + on.level(143.6) },
    )
  );
};
