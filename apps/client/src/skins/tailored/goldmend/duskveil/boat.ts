import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { fromBehindToo } from "../../pair";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { beads, gloss, goldLine, tile } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { crook } from "./lantern";
import { INK, stars, WARE, waves } from "./ware";

/**
 * The moon is a boat: a crescent lying on its back, its hull planked and
 * glazed the blue of the night, a lamp hung from each end. It is worn on the
 * head; from Stage II a larger one cradles its bearer.
 */
const HULL = "M-88 -62Q-74 60 0 62Q74 60 88 -62Q62 18 0 20Q-62 18 -88 -62Z";
const PLANKS =
  "M-84 -38Q-64 40 0 41Q64 40 84 -38M-78 -10Q-56 52 0 53Q56 52 78 -10";
const crescent = (k: Kit) =>
  tile(k, "hull", HULL, WARE, {
    span: [-60, -30, 60, 60],
    rim: 2.2,
    colored: true,
    inner:
      line(PLANKS, WARE.pool, 3, 0.8) +
      group(line(PLANKS, WARE.light, 1, 0.6), "translate(0 1.8)") +
      gloss("M-79 -26Q-68 10 -46 26", 3, 0.7) +
      stars([
        [-72, 0, 6],
        [72, 0, 6],
        [-52, 32, 5],
        [52, 32, 5],
        [-26, 47, 5],
        [26, 47, 5],
        [0, 50, 6.6],
      ]),
  });
/** A lamp like a star, on a gold thread from the end of the boat. */
const lamp = (k: Kit, name: string, x: number, y: number, long: number) => {
  const d = `M${x} ${y}V${y + long}`;
  return (
    line(d, INK, 3.6) +
    goldLine(d, 1.4) +
    stone(k, name, WARE, [x, y + long + 6], 6) +
    beads([[x, y + long + 17]], 2)
  );
};
const CRADLE = {
  2: {
    at: "translate(100 118) scale(.82)",
    side: "translate(128 122) scale(.34 .78)",
  },
  3: {
    at: "translate(100 106) scale(1.08)",
    side: "translate(134 110) scale(.44 1.02)",
  },
} as const;
/**
 * The cradle behind it. At Stage III it has its lamps, and the lantern hangs in
 * front of it, which it would hide.
 */
export const cradle = (view: TailorView): TailoredLayer => {
  const { dir, stage } = view;
  if (stage < 2) return {};
  const { at, side } = CRADLE[stage as 2 | 3],
    great = stage > 2;
  return {
    over: (k) => {
      if (dir === "left")
        return (
          group(crescent(k), side) +
          (great ? lamp(k, "ln", 172, 49, 16) + crook(k, view) : "")
        );
      const boat =
        group(crescent(k), at) +
        (great
          ? lamp(k, "lr", 194, 42, 17) + mirrored(lamp(k, "ll", 194, 42, 17))
          : "");
      if (!great) return fromBehindToo(dir, boat);
      return boat + (dir === "down" ? crook(k, view) : "");
    },
  };
};

/** The same boat on its brow, with a mast and the evening star for a sail. */
const SMALL = "M-55 -27Q-41 12 0 14Q41 12 55 -27Q38 -5 0 -4Q-38 -5 -55 -27Z";
export const headboat = (k: Kit, stage: number) =>
  goldLine("M0 -4V-16", 3) +
  stone(k, "star", WARE, [0, -18], 4.6 + stage * 0.6) +
  tile(k, "boat", SMALL, WARE, {
    span: [-44, -18, 44, 14],
    rim: 1.8,
    colored: true,
    inner:
      gloss("M-47 -16Q-38 -2 -24 2", 2.2, 0.75) +
      waves("M-28 5.6q5 -4.6 9 0t9 0t9 0t9 0t9 0t9 0") +
      stars([
        [-36, -3, 4.4],
        [36, -3, 4.4],
      ]),
  }) +
  beads(
    [
      [-55, -28],
      [55, -28],
    ],
    2.6,
  );
