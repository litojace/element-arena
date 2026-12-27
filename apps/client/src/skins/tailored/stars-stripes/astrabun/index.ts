import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { stood } from "../../alma-mexicana/held";
import { strawHat, type StrawHat } from "../../alma-mexicana/props/straw-hat";
import { softBow } from "../../bow";
import { sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { seam } from "../../folds";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { inMalletPaw, MALLET } from "../props/mallet-paw";
import { frontOf } from "../props/open-vest";
import { seat } from "../props/seat";
import { star } from "../props/star";

const INK = "#231617";
const BLACK = fabric("silk", "#35304a", { light: "#8f86b4", deep: "#15111f" }),
  WHITE = fabric("cotton", "#fffaf2", { light: "#ffffff", deep: "#b9a9b4" }),
  RED = fabric("silk", "#e0313f", { light: "#ff9a8c", deep: "#7c0f27" });
const GOLD = { lit: "#fff0a8", mid: "#ffc53a", deep: "#b86f12" };
const MITT = { lit: "#fffdff", mid: "#f3e4e0", deep: "#cda9ac", ink: INK };

const { front, hold, holdSide } = ARM_POSES.astrabun;
const sleeves = pairOfSleeves(
  {
    fabric: BLACK,
    ink: INK,
    ease: [2.4, 2.8, 3],
    cuff: { fabric: WHITE, share: 0.18, line: GOLD.mid },
  },
  {
    front: endingAt(hold!, 0.63),
    left: endingAt(front, 0.7),
    near: endingAt(holdSide!, 0.7),
  },
);
/** The white waistcoat between the coat's fronts, and the red silk lapels. */
const fronts = (k: Kit, on: Drape, dir: RedesignView) => {
  const x = dir === "left" ? 84 : 100,
    half = dir === "left" ? 0.72 : 1;
  const lapel = (side: 1 | -1) => {
    const at = (dx: number) => (x + side * half * dx).toFixed(1);
    return path(
      `M${at(17)} 105L${at(25)} 117L${at(18)} 121L${at(21)} 125Q${at(17)} 140 ${at(9)} 150Q${at(10)} 126 ${at(11)} 105Z`,
      clothFill(k, side < 0 ? "lapell" : "lapelr", RED, [
        x - 20,
        108,
        x + 20,
        146,
      ]),
      ' stroke-width="1.8"',
    );
  };
  const u = frontOf(dir);
  const button = (v: number) => {
    const { x: bx, y } = on.spot(u, v);
    return dot(bx, y, 2.2, 2.2, INK) + dot(bx, y - 0.2, 1.4, 1.4, GOLD.mid);
  };
  return (
    flat(
      `M${x - 14 * half} 104L${x - 10 * half} 150L${x - 20 * half} 170H${x + 20 * half}L${x + 10 * half} 150L${x + 14 * half} 104Z`,
      BLACK.deep,
    ) +
    path(
      `M${x - 13 * half} 104L${x - 10.6 * half} 149L${x - 5 * half} 156L${x} 151L${x + 5 * half} 156L${x + 10.6 * half} 149L${x + 13 * half} 104Z`,
      clothFill(k, "waistcoat", WHITE, [x - 12, 112, x + 12, 150]),
      ' stroke-width="1.8"',
    ) +
    seam(
      [
        [x, 124],
        [x, 150],
      ],
      WHITE,
      1.1,
    ) +
    [133, 140, 147].map(button).join("") +
    lapel(-1) +
    lapel(1)
  );
};
const coat = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: BLACK,
    ink: INK,
    backSeam: true,
    sewnOn: (kit, on) =>
      dir === "up"
        ? [-0.2, 0.2]
            .map((u) => {
              const { x, y } = on.spot(u, 136);
              return (
                dot(x, y, 2.6, 2.6, INK) + dot(x, y - 0.2, 1.8, 1.8, GOLD.mid)
              );
            })
            .join("")
        : fronts(kit, on, dir),
  });
/** The coat's two tails, hanging behind the legs. */
const TAILS: Record<RedesignView, readonly string[]> = {
  down: ["M70 146L64 168L76 171L86 152Z", "M130 146L136 168L124 171L114 152Z"],
  left: ["M104 146L112 170L126 171L137 165L132 146Z"],
  up: [
    "M70 146Q66 158 66 167L80 172Q92 168 99 158V146Z",
    "M130 146Q134 158 134 167L120 172Q108 168 101 158V146Z",
  ],
};
const tails = (k: Kit, dir: RedesignView) =>
  TAILS[dir]
    .map((d, i) =>
      path(d, clothFill(k, `tail${i}`, BLACK, [70, 146, 132, 172])),
    )
    .join("");
/** A magician's wand, black with white tips, a gold star at its end. */
const wand = (dir: RedesignView) =>
  stood(MALLET[dir], (long) => {
    const pole = `M0 0V${-long + 8}`,
      tip = `M0 0V-11`,
      neck = `M0 ${-long + 21}V${-long + 9}`;
    const glints = [-52, 52, 128, -128]
      .map((turn) =>
        group(line("M0 -17V-21", GOLD.mid, 2.4), `rotate(${turn})`),
      )
      .join("");
    return (
      line(pole, INK, 9) +
      line(pole, "#3b3450", 6.2) +
      line(tip + neck, "#ffffff", 6.2) +
      line(`M-1.4 -2V${-long + 10}`, "#ffffff", 1.4, 0.5) +
      group(
        glints +
          path(star(15.4, 0.52), GOLD.mid, ' stroke-linejoin="round"') +
          flat("M0 -11L-3 -3.6L-10.6 -3.2L-4.6 .6Z", GOLD.lit) +
          dot(3.4, 3, 1.4, 1.4, "#ffffff", 0.9),
        `translate(0 ${-long})`,
      )
    );
  });
const HAT: StrawHat = {
  head: "astrabun",
  straw: BLACK,
  // Small, so both ears stand up beside it.
  y: 57,
  brim: 8,
  crown: 25,
  cut: [1.06, 0.95],
  dome: 4,
  plaited: false,
  band: { cloth: RED, wide: 6.4 },
  // One card of the trick, kept in the band.
  worn: (_, on, dir) =>
    line(on.level(35.4), BLACK.light, 1.2, 0.8) +
    line(`M${on.spot(-0.66, 38).x} 38V47`, "#ffffff", 2.4, 0.45) +
    (dir === "up"
      ? ""
      : sewn(
          group(
            path("M-6.4 -9H6.4V9H-6.4Z", "#ffffff", ' stroke-width="1.7"') +
              flat(star(5), RED.base),
            "rotate(14)",
          ),
          on.spot(dir === "left" ? 0.06 : 0.44, 47),
          0.8,
        )),
};

/**
 * Astrabun "Stage Magician": a conjurer in tails and a top hat, the wand ready
 * for the next trick.
 */
export const ASTRABUN: TailoredCostume = {
  heldOff: true,
  earThrough: false,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view);
    return {
      ...trousersOf(dir, BLACK),
      ...worn,
      armR: inMalletPaw(view, worn.armR, MITT, wand),
      body: {
        ...(dir !== "up" && { under: (k: Kit) => tails(k, dir) }),
        over: (k) =>
          seat(k, dir, BLACK) +
          (dir === "up" ? tails(k, dir) : "") +
          coat(k, dir) +
          (dir === "up"
            ? ""
            : softBow(k, {
                cloth: RED,
                edge: RED.light,
                at: dir === "left" ? [84, 121] : [100, 121],
                size: dir === "left" ? 0.64 : 0.8,
                loops: dir === "left" ? [0.7, 0.95] : [1, 1],
              })),
      },
      flame: { keep: "", over: (k) => strawHat(k, dir, HAT) },
    };
  },
};
