import { line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn } from "../../drape";
import type { Kit, Piece, TailoredLayers } from "../../types";
import { trousersOf } from "../../trousers";
import { fleece } from "../fleece";
import { middleJacket } from "../middle-jacket";
import { sash } from "../sash";
import { GILT, INK, JADE, RED, WOOL } from "./cloth";

/** Curls of the lion's coat, sewn on in gold thread. */
const curl = line(
  "M-4 3Q-5.4 -3.4 0.4 -4Q5 -3.4 4 0.6Q2.6 3.4 0 1.8Q-1 0.2 0.8 -0.8",
  RED.base,
  1.5,
);
const CURLS: Record<RedesignView, readonly Pt[]> = {
  down: [
    [-0.6, 133],
    [0.6, 133],
    [-0.3, 126],
    [0.32, 126],
  ],
  left: [
    [0.3, 134],
    [0, 126],
    [0.6, 128],
  ],
  up: [
    [-0.5, 132],
    [0, 127],
    [0.5, 132],
  ],
};
const cloth = middleJacket({
  cloth: GILT,
  collar: RED,
  under: RED,
  ink: INK,
  cord: RED.base,
  buttonsAt: [125, 133],
  worn: (_, on, dir) =>
    CURLS[dir].map(([u, v]) => sewn(curl, on.spot(u, v))).join(""),
  over: (k, on, dir) =>
    fleece(on.along(157, -1, 1, 13), { r: 4.6, count: 17, ink: INK }) +
    sash(k, on, dir, { cloth: RED, from: 139, to: 146, tip: "#ffd860" }),
});
export const tunic = (k: Kit, dir: RedesignView) => cloth(k, dir);
/** Red trousers with a fringe of wool round each leg, as the dancers wear. */
export const trousers = (dir: RedesignView): TailoredLayers => {
  const legs = trousersOf(dir, RED),
    [left, right] = dir === "left" ? [88, 112] : [83, 117];
  const fringed =
    (x: number, leg?: Piece): Piece =>
    (k) =>
      (leg?.(k) ?? "") +
      fringe(x, 163, WOOL) +
      fringe(x, 168, GILT.base) +
      line(`M${x - 11} 160.4Q${x} 163.4 ${x + 11} 160.4`, JADE, 1.8);
  return {
    legL: { over: fringed(left, legs.legL?.over) },
    legR: { over: fringed(right, legs.legR?.over) },
  };
};
const fringe = (x: number, y: number, color: string) => {
  const locks = [-11, -6.6, -2.2, 2.2, 6.6, 11]
    .map((dx) => `M${x + dx} ${y - Math.abs(dx) * 0.12}v4`)
    .join("");
  return line(locks, INK, 5.4) + line(locks, color, 3.4);
};
