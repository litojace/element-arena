import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { twistedCord } from "../../edging";
import { clothFill } from "../../fabric";
import { fold, seam } from "../../folds";
import type { Kit, TailorView } from "../../types";
import { jeogori, ROUND, sideOf } from "../jeogori";
import { plumBlossom } from "../props/plum";
import { INK, NAVY, SHADE, SKY, WHITE } from "./cloth";

/**
 * A durumagi: the long coat worn over a hanbok on a day that matters, closed
 * all round, widened by gores at the sides, tied by its ribbons alone.
 */
const FOOT = 166;
const FALLS: Record<RedesignView, readonly (readonly [number, number])[]> = {
  down: [
    [0.3, 6],
    [0.7, 7],
    [-0.12, -5],
  ],
  left: [
    [0.2, 6],
    [0.7, 7],
  ],
  up: [
    [-0.5, -6],
    [0.5, 6],
  ],
};
/** Blossoms woven in the silk, a shade lighter than it. */
const WOVEN = { petal: SKY.light, lit: "#ffffff", heart: SKY.deep };
const blossoms = (on: Drape) =>
  (
    [
      [-0.66, 133],
      [0.12, 143],
      [0.56, 128],
      [-0.5, 156],
      [0.62, 157],
      [0.02, 162],
    ] as const
  )
    .map(([u, v], i) => {
      const { x, y } = on.spot(u, v);
      return plumBlossom([x, y], 3.6, WOVEN, i * 25);
    })
    .join("");
/** The red cord the drum hangs by, over one shoulder. */
const CORD: Record<RedesignView, readonly Pt[]> = {
  down: [
    [83, 108],
    [103, 126],
    [128, 141],
  ],
  left: [
    [103, 108],
    [114, 121],
    [130, 133],
  ],
  up: [
    [116, 108],
    [110, 118],
    [105, 128],
  ],
};
const coat = jeogori({
  cloth: SKY,
  collar: NAVY,
  ties: NAVY,
  ink: INK,
  shade: SHADE,
  foot: FOOT,
  woven: (_, on) => blossoms(on),
  over: (k, on, { dir }) =>
    FALLS[dir]
      .map(([u, wide], i) =>
        fold(k, `fall${i}`, on.down(u, 140, FOOT + 6), wide, SKY, {
          depth: 0.55,
        }),
      )
      .join("") +
    seam(on.down(dir === "left" ? 0.44 : 0.84, 124, FOOT + 6), SKY, 1.1) +
    line(on.level(FOOT - 1.6), NAVY.base, 2.4) +
    twistedCord(CORD[dir], 2.6, ["#d8433a", "#ff9c86", "#7c1826"], 16),
});
const trousers = (k: Kit, dir: RedesignView) => {
  const on = ROUND[sideOf(dir)];
  return k.form(
    on.band(160, 169.4),
    clothFill(k, "hem", WHITE, [68, 160, 132, 168]),
    flat(on.band(158, 168), WHITE.deep, 0.5),
  );
};
export const dress = (view: TailorView) => (k: Kit) =>
  trousers(k, view.dir) + coat(view)(k);
