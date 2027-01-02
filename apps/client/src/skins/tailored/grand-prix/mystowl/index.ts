import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { onTheWing } from "../../../carry-strap";
import { slungProp } from "../../../modern-designs";
import { garment, GOWN } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { quilting } from "../props/panel";
import { standCollar } from "../props/race-suit";
import { roundGoggles, type RoundGoggles } from "../props/round-goggles";

const INK = "#54205f";
const PLUM = fabric("cotton", "#6a3aa4", { light: "#c79bf0", deep: "#351a5e" }),
  GOLD = fabric("silk", "#ffd23f", { light: "#fff3a8", deep: "#c07f14" });

const button =
  dot(0, 0, 3, 3, INK) +
  dot(0, 0, 2.1, 2.1, GOLD.base) +
  dot(-0.6, -0.7, 0.8, 0.8, "#fffbe0");
const pocket = (on: Drape, u: number) =>
  sewn(
    path("M-7 -4H7V6Q0 8 -7 6Z", PLUM.base, ' stroke-width="1.5"') +
      line("M-7 -3.6H7", GOLD.base, 2.4),
    on.spot(u, 150),
  );
/** A long quilted car coat, piped in gold down the front and round the hem. */
const coat = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: PLUM,
    ink: INK,
    folds: [
      [-0.62, 146, 6],
      [0.64, 146, 6],
    ],
    woven: (_, on) => {
      const quilt = quilting(on, [104, 172], 6, 15);
      return (
        group(line(quilt, PLUM.light, 1.2, 0.5), "translate(-.7 1)") +
        line(quilt, PLUM.deep, 1.3, 0.9)
      );
    },
    sewnOn: (_, on) => {
      const c = frontOf(dir),
        edge = smooth(on.down(c + 0.12, 116, 170), false);
      return (
        line(on.level(163.4), PLUM.deep, 4.6, 0.6) +
        line(on.level(163.4), GOLD.base, 2.6) +
        (dir === "up"
          ? ""
          : line(edge, PLUM.deep, 4.4, 0.7) +
            line(edge, GOLD.base, 2.2) +
            [128, 138, 148, 158]
              .map((v) => sewn(button, on.spot(c - 0.1, v)))
              .join("") +
            (dir === "down"
              ? pocket(on, -0.62) + pocket(on, 0.62)
              : pocket(on, 0.24)))
      );
    },
  }) + standCollar(k, dir, GOLD, false);

/** A road map, folded back on itself; held at its lower right corner, (0, 0). */
const PAPER = "#fff6dc";
/** Where the way ends: a tiny checkered flag. */
const finish =
  line("M0 -5V-18", INK, 2.4) +
  flat("M-.8 -19H10.8V-9.4H-.8Z", INK) +
  flat("M.4 -17.8H9.6V-10.6H.4Z", "#ffffff") +
  flat(
    "M.4 -17.8H3.5V-14.2H.4ZM6.5 -17.8H9.6V-14.2H6.5ZM3.5 -14.2H6.5V-10.6H3.5Z",
    INK,
  );
const map = (k: Kit) =>
  k.form(
    "M8 5L-6 9L-17 4L-29 8L-31 -23L-19 -28L-8 -23L5 -28Z",
    PAPER,
    // Woods, a lake, the roads and the way to go.
    flat("M-31 -12Q-22 -17 -20 -28L-32 -26Z", "#a7dc86") +
      flat("M8 6V-8Q-2 -9 -5 0Q-6 6 -8 10Z", "#a7dc86") +
      flat("M-7 -24Q0 -16 6 -19V-30Z", "#8fd6f2") +
      line("M-30 1Q-16 -4 -10 -12T6 -14", "#c9b48a", 2.2) +
      `<path d="M-26 3Q-22 -8 -17 -9T-9 -6" fill="none" stroke="#e8354b" stroke-width="2.2" stroke-dasharray="3.4 2" stroke-linecap="round"/>` +
      dot(-26, 3, 2.2, 2.2, "#e8354b") +
      group(finish, "translate(-9 -1)") +
      // The creases: every other leaf turned from the light.
      flat("M-19 -28L-17 4L-29 8L-31 -23Z", INK, 0.13) +
      flat("M5 -28L8 5L-6 9L-8 -23Z", INK, 0.13) +
      line("M-19 -28L-17 4M-8 -23L-6 9", INK, 0.9, 0.55),
  );
/** A feather of the wing, folded over the paper. */
const feather =
  path("M13 9Q10 -4 -3 -7Q-9 -5 -6 0Q0 8 7 11Q11 12 13 9Z", "#9a63cf") +
  line("M10 7Q4 0 -3 -4", "#e2c2ff", 1.3) +
  line("M4 -3L3 0M8 2L6 5", INK, 1.1, 0.7);
const held = (k: Kit, dir: RedesignView) =>
  onTheWing(
    group(
      slungProp("map", map(k) + feather),
      dir === "down"
        ? "translate(46 150) rotate(-4)"
        : dir === "up"
          ? "translate(154 150) rotate(4) scale(-1 1)"
          : "translate(64 150) rotate(-6)",
    ),
  );
const CAPS = {
  cloth: PLUM,
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) => line(hem, PLUM.deep, 5.4) + line(hem, GOLD.base, 3),
} as const;

/** A slim headband with small round goggles, pushed up under the feathers. */
const GOGGLES: RoundGoggles = {
  ring: { head: "mystowl", brow: 66, nape: 76, tall: 5.6, thick: 0.6 },
  keeps: { front: [100, 0.97], side: [100, 0.97] },
  strap: PLUM,
  rim: { lit: "#fff3a8", mid: GOLD.base, deep: GOLD.deep },
  glass: ["#5a6ad8", "#c8fbff"],
  ink: INK,
  y: 59,
  apart: 12,
  size: 0.88,
  side: {
    near: { at: [77, 61], size: [6.8, 9], out: [-5, -2.2], lean: 22 },
    far: { at: [66.4, 62.4], size: [4.8, 8], out: [-4.2, -2], lean: 24 },
  },
};

/** Mystowl "Rally Navigator": it knows every road, and the way is drawn on the map in its wing. */
export const MYSTOWL: TailoredCostume = {
  heldOff: true,
  dress: ({ dir }) => {
    const caps = wingCaps(dir, CAPS);
    return {
      wings:
        dir === "down"
          ? { over: (k) => caps(k) + held(k, dir) }
          : dir === "up"
            ? { under: (k) => held(k, dir), over: caps }
            : { over: caps },
      body: {
        ...(dir === "left" && { under: (k: Kit) => held(k, dir) }),
        over: (k) => coat(k, dir),
      },
      head: { over: (k) => roundGoggles(k, dir, GOGGLES) },
    };
  },
};
