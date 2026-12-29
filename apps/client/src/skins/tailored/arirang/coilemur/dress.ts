import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { softBow } from "../../bow";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { flapOverTail } from "../../over-tail/flap";
import { catBell } from "../../props/cat-bell";
import { seatOf, trousersOf } from "../../trousers";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { goldLeaf } from "../chima";
import { jeogori } from "../jeogori";
import { BRASS, GREEN, INK, RED, SHADE, WHITE, YELLOW } from "./cloth";

/** The jacket of a mask dancer, bound with a red sash, over white trousers. */
const FOOT = 153;
const sash = (k: Kit, on: Drape) =>
  line(on.level(146), GREEN.deep, 3, 0.6) +
  flat(on.band(135.6, 144.6), clothFill(k, "sash", RED, [70, 137, 130, 143])) +
  line(on.level(135.6) + on.level(144.6), RED.deep, 1.4) +
  line(on.level(138.2), RED.light, 1, 0.8) +
  line(on.level(141.6), RED.deep, 0.9, 0.6);
const borders = (on: Drape) =>
  line(on.level(151.4), YELLOW.base, 3) +
  flat(
    [-0.8, -0.48, -0.16, 0.16, 0.48, 0.8]
      .map((u) => goldLeaf(on.spot(u, 148), 1.9))
      .join(""),
    YELLOW.light,
  );
const jacket = jeogori({
  cloth: GREEN,
  collar: RED,
  ties: RED,
  ink: INK,
  shade: SHADE,
  foot: FOOT,
  woven: (_, on) => borders(on),
  over: (k, on) => sash(k, on),
});
/** The sash is tied at the back. */
const BOW = {
  left: { at: [128.6, 140], size: 0.6, loops: [0.4, 1] },
  up: { at: [100, 141], size: 0.92, loops: [1, 1] },
} as const;
const bow = (k: Kit, dir: "up" | "left") => {
  const { at, size, loops } = BOW[dir];
  return softBow(k, {
    cloth: RED,
    edge: RED.light,
    at: [...at],
    size,
    loops: [...loops],
  });
};
/** Behind, on the layer over its tail: the bow, and its ends to the knee. */
export const SASH_FALLS = flapOverTail({
  top: 143,
  foot: 164,
  wide: [8.6, 18.6],
  cloth: RED,
  worn: (_, on) =>
    line("M100 142Q100.8 154 100 172", INK, 2) +
    line(on.level(161), YELLOW.base, 3) +
    flat(
      [-0.7, -0.3, 0.3, 0.7]
        .map((u) => goldLeaf(on.spot(u, 157), 1.7))
        .join(""),
      YELLOW.light,
    ),
  hungBy: (k) => bow(k, "up"),
});
export const dress = (view: TailorView) => (k: Kit) =>
  seatOf(k, view.dir, WHITE, 161) +
  jacket(view)(k) +
  (view.dir === "left" ? bow(k, "left") : "");

/** A red band at each ankle, with its three bells. */
const anklet = (k: Kit, x: number, look: number) => {
  const d = `M${x - 14.6} 161.4Q${x} 165.4 ${x + 14.6} 161.4`;
  return (
    line(d, INK, 6.4) +
    line(d, RED.base, 3.8) +
    line(d, RED.light, 1, 0.7) +
    [-8.6, 0, 8.6]
      .map((by, i) =>
        catBell(
          k,
          `bell${i}`,
          { at: [x + by, 167 - Math.abs(by) * 0.1], r: 3.7, look },
          BRASS,
          INK,
        ),
      )
      .join("")
  );
};
export const legs = (dir: RedesignView): TailoredLayers => {
  const worn = trousersOf(dir, WHITE),
    [left, right] = dir === "left" ? [88, 112] : [83, 117],
    look = dir === "left" ? -0.4 : 0;
  return {
    legL: { over: (k) => (worn.legL?.over?.(k) ?? "") + anklet(k, left, look) },
    legR: {
      over: (k) => (worn.legR?.over?.(k) ?? "") + anklet(k, right, look),
    },
  };
};
