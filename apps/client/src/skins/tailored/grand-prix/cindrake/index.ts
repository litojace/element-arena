import {
  dot,
  flat,
  group,
  line,
  mirrored,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { clothFill, fabric } from "../../fabric";
import { fold, seam } from "../../folds";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { onPalm } from "../../stars-stripes/props/on-palm";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { laurel } from "../props/laurel";
import { softGlow } from "../props/soft-glow";

const INK = "#5a2015";
const RED = fabric("cotton", "#d8262a", { light: "#ff8f78", deep: "#7c1220" }),
  WHITE = fabric("cotton", "#fffaf2", { light: "#ffffff", deep: "#c0a9ac" });
const GOLD = { lit: "#fff3b4", mid: "#ffc53a", deep: "#b06a14" };
const PAW = {
  fur: { lit: "#fece9f", mid: "#f8693c", deep: "#cf5632", ink: INK },
};
const LEAVES = {
  ink: "#1f4a2a",
  leaf: "#4fae4c",
  light: "#c8f08c",
  deep: "#2c7f3f",
};

const { front, side } = ARM_POSES.cindrake;
/** The white top's long sleeves, ribbed at the wrist. */
const sleeves = sleevesPawOut(
  {
    fabric: WHITE,
    ink: INK,
    ease: [2, 2.2, 1.8],
    cuff: { fabric: WHITE, share: 0.12, line: WHITE.deep },
  },
  { front, side, long: 0.7 },
);
/** The suit's top half let down: a thick roll of it round the hips. */
const WAIST = 149;
const letDown = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  const band = on.band(WAIST - 5.4, WAIST + 6.4, -1, 1);
  const creases = [-0.8, -0.45, -0.1, 0.3, 0.66]
    .map((u, i) => {
      const a = on.spot(u, WAIST - 5),
        b = on.spot(u + 0.16, WAIST + 6);
      return fold(
        k,
        `r${i}`,
        [
          [a.x, a.y],
          [(a.x + b.x) / 2 + 1, (a.y + b.y) / 2],
          [b.x, b.y],
        ],
        5,
        RED,
        { depth: 0.6, crease: 1.1 },
      );
    })
    .join("");
  const roll = k.form(
    band,
    clothFill(k, "roll", RED, [68, 144, 132, 156]),
    creases + line(on.level(WAIST - 4), RED.light, 1.4, 0.7),
  );
  if (dir === "up") return roll;
  const { x, y } = on.spot(frontOf(dir), WAIST + 1),
    near = dir === "left" ? 0.8 : 1;
  /** One empty sleeve hanging from the knot, its white cuff at the end. */
  const empty = (name: string, way: 1 | -1, long: number) => {
    const at = (dx: number, dy: number) =>
      `${(x + way * near * dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
    return k.form(
      `M${at(-1, 0)}Q${at(9, 0)} ${at(13, long * 0.5)}L${at(15.4, long)}Q${at(10, long + 3)} ${at(4.6, long + 1.6)}Q${at(3, long * 0.5)} ${at(-1, 5)}Z`,
      clothFill(k, name, RED, [x - 12, y, x + 12, y + long]),
      line(
        `M${at(4.6, long - 1)}Q${at(10, long + 0.8)} ${at(15.6, long - 2.6)}`,
        WHITE.base,
        3.6,
      ) +
        line(
          `M${at(5, 3)}Q${at(8, long * 0.5)} ${at(9, long - 4)}`,
          RED.deep,
          1.2,
          0.7,
        ),
    );
  };
  return (
    roll +
    empty("sl", -1, 16) +
    empty("sr", 1, 14.4) +
    k.form(
      `M${x - 7} ${y - 4}Q${x} ${y - 7.6} ${x + 7} ${y - 4}Q${x + 8.6} ${y + 3} ${x + 5} ${y + 6}Q${x} ${y + 7.6} ${x - 5} ${y + 6}Q${x - 8.6} ${y + 3} ${x - 7} ${y - 4}Z`,
      clothFill(k, "knot", RED, [x - 7, y - 6, x + 7, y + 6]),
      line(
        `M${x - 4} ${y - 3}Q${x} ${y + 1} ${x - 1} ${y + 6}M${x + 4} ${y - 4}Q${x + 2} ${y} ${x + 3} ${y + 5}`,
        RED.deep,
        1.3,
      ),
    )
  );
};
const top = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: WHITE,
    ink: INK,
    sewnOn: (_, on) =>
      dir === "up" ? seam(on.down(0, 118, 146), WHITE, 1.1) : "",
  });
/** Round the shoulders, open at the nape, a ribbon where its two ends meet. */
const RUNS: Record<RedesignView, readonly Pt[]> = {
  down: [
    [126, 109],
    [127, 121],
    [118, 130.6],
    [102, 135.6],
  ],
  left: [
    [118, 109],
    [115, 122],
    [101, 130.6],
    [84, 134],
  ],
  up: [
    [100, 119],
    [111, 118],
    [121, 115],
    [128, 110],
  ],
};
const wreath = (k: Kit, dir: RedesignView) => {
  if (dir === "up") {
    const half = laurel(RUNS.up, 6, 0.86, LEAVES);
    return half + mirrored(half) + ribbon(k, 100, 121, 0.86);
  }
  if (dir === "left")
    return (
      laurel(
        [
          [76, 112],
          [73, 121],
          [75, 130],
          [82, 134],
        ],
        5,
        0.8,
        LEAVES,
      ) +
      laurel(RUNS.left, 7, 0.92, LEAVES) +
      ribbon(k, 83, 134.6, 0.7)
    );
  const half = laurel(RUNS.down, 7, 0.94, LEAVES);
  return mirrored(half) + half + ribbon(k, 100, 135.6, 0.84);
};
const ribbon = (k: Kit, x: number, y: number, size: number) =>
  group(
    path(
      "M-2 1L-7 11L-3.4 10L-1.4 13L1 2ZM2 1L7 11L3.4 10L1.4 13L-1 2Z",
      GOLD.mid,
      ' stroke-width="1.6"',
    ) +
      k.form(
        "M0 0Q-7 -6.6 -9 -1.6Q-9 4 0 1Q9 4 9 -1.6Q7 -6.6 0 0Z",
        k.linear(
          "bow",
          [0, -5, 0, 4],
          [
            [0, GOLD.lit],
            [0.6, GOLD.mid],
            [1, GOLD.deep],
          ],
        ),
        "",
      ) +
      dot(0, 0, 2.8, 2.8, INK) +
      dot(0, -0.2, 1.8, 1.8, GOLD.lit),
    `translate(${x} ${y}) scale(${size})`,
  );
/** The winner's cup, standing on (0, 0). */
const cup = (k: Kit) => {
  const gold = k.linear(
    "cup",
    [-10, 0, 10, 0],
    [
      [0, GOLD.mid],
      [0.28, GOLD.lit],
      [0.55, GOLD.mid],
      [1, GOLD.deep],
    ],
  );
  const handles =
    "M-8 -26Q-17 -28 -15.6 -20Q-14 -13.6 -6 -13.6M8 -26Q17 -28 15.6 -20Q14 -13.6 6 -13.6";
  return (
    line(handles, INK, 5.6) +
    line(handles, GOLD.mid, 2.8) +
    k.form(
      "M-7.4 -5H7.4L8.6 0Q0 2.4 -8.6 0Z",
      "#7a2f1c",
      line("M-6.4 -3.6H5", "#d98a5a", 1.2),
    ) +
    k.form("M-2 -13H2L4.6 -4.4Q0 -3 -4.6 -4.4Z", gold, "") +
    k.form(
      "M-10.4 -29H10.4Q10.4 -14 0 -10.6Q-10.4 -14 -10.4 -29Z",
      gold,
      line("M-6.4 -26Q-6.6 -19 -3 -15.4", "#ffffff", 2, 0.9) +
        softGlow(k, "star", "#fffbe0", [1.6, -21, 11], 1) +
        line(
          "M1.6 -25.6L3 -22.4L6.4 -22L3.8 -19.8L4.6 -16.6L1.6 -18.2L-1.2 -16.6L-.4 -19.8L-3 -22L.4 -22.4Z",
          GOLD.deep,
          2.2,
        ) +
        flat(
          "M1.6 -25.6L3 -22.4L6.4 -22L3.8 -19.8L4.6 -16.6L1.6 -18.2L-1.2 -16.6L-.4 -19.8L-3 -22L.4 -22.4Z",
          "#fffbe0",
        ),
    ) +
    dot(0, -29, 11.4, 3.2, INK) +
    dot(0, -29, 9.8, 2, GOLD.deep)
  );
};
const trophy = onPalm(
  "cup",
  { fur: PAW.fur },
  (k) => group(cup(k), "translate(-1.6 0) scale(.82)"),
  {
    down: { palm: [57.5, 145.2], wrist: [66, 136] },
    left: { palm: [63.2, 143.1], wrist: [70, 136] },
  },
);

/** Cindrake "Turbo Blaze": first past the flag, the suit let down to the waist and the winner's laurels on. */
export const CINDRAKE: TailoredCostume = {
  overTail: { hem: [156.6, 161.2], longer: 4, rides: 3 },
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, RED),
      ...holding(sleeves(view), trophy(view)),
      body: {
        over: (k) =>
          seat(k, dir, RED) + top(k, dir) + letDown(k, dir) + wreath(k, dir),
      },
    };
  },
};
