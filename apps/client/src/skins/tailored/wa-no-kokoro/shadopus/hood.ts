import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { MANTLE } from "../../../../champion-redesign/plush/shadopus";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit } from "../../types";
import { DUSK, INK, STEEL, VIOLET } from "./cloth";

/**
 * The hood (zukin): one long cloth wound over the head and under the chin until
 * only the face is left, tied behind, with a plate of steel on the brow.
 */
const wider = (d: string, by: number) =>
  d.replace(
    /(-?[\d.]+) (-?[\d.]+)/g,
    (_, x: string, y: string) =>
      `${(100 + (+x - 100) * by).toFixed(1)} ${(84 + (+y - 84) * by).toFixed(1)}`,
  );
export const SHELL: Record<RedesignView, string> = {
  down: wider(MANTLE.front, 1.07),
  left: wider(MANTLE.side, 1.07),
  up: wider(MANTLE.front, 1.07),
};
/** The edge round the face. */
const FACE: Record<"down" | "left", readonly Pt[]> = {
  down: [
    [100, 78],
    [122, 79.6],
    [136, 85],
    [139.4, 97],
    [134, 110],
    [120, 118.4],
    [100, 121],
    [80, 118.4],
    [66, 110],
    [60.6, 97],
    [64, 85],
    [78, 79.6],
  ],
  left: [
    [50, 79],
    [70, 80],
    [92, 82],
    [106, 88],
    [110, 99],
    [104, 111],
    [90, 118.4],
    [76, 121.6],
    [66, 128],
  ],
};
const EDGE = {
  down: smooth(FACE.down),
  left: smooth(FACE.left, false),
};
const AROUND = "M20 20H180V150H20Z";
/** All of the head but the face. */
const COVERED: Record<RedesignView, string> = {
  down: `${smooth([...FACE.down].reverse())}${AROUND}`,
  left: `${smooth([...FACE.left].reverse(), false)}L20 79V128Z${AROUND}`,
  up: AROUND,
};
type Wind = readonly [run: readonly Pt[], width: number];
/** Where the cloth is wound: every turn goes round to the knot. */
const WINDS: Record<RedesignView, readonly Wind[]> = {
  down: [
    [
      [
        [60, 72],
        [86, 62],
        [120, 58],
      ],
      8,
    ],
  ],
  left: [
    [
      [
        [78, 62],
        [108, 60],
        [142, 80],
      ],
      9,
    ],
    [
      [
        [112, 92],
        [126, 92],
        [144, 86],
      ],
      7,
    ],
    [
      [
        [98, 118],
        [122, 108],
        [143, 92],
      ],
      7,
    ],
  ],
  up: [
    [
      [
        [58, 72],
        [78, 80],
        [98, 92],
      ],
      8,
    ],
    [
      [
        [142, 72],
        [122, 80],
        [102, 92],
      ],
      -8,
    ],
    [
      [
        [62, 110],
        [80, 106],
        [98, 96],
      ],
      7,
    ],
    [
      [
        [138, 110],
        [120, 106],
        [102, 96],
      ],
      -7,
    ],
  ],
};
const edged = (d: string) =>
  line(d, INK, 7.2) + line(d, DUSK.base, 4.8) + line(d, DUSK.light, 1.5, 0.75);
/** In profile the edge goes round the head at the brow and under the chin. */
const TURNS = "M44 75.6H62V82.6H44ZM70.2 118H81V130H71Z";
const edgeInProfile = (k: Kit) =>
  k.cut(edged(EDGE.left), SHELL.left) +
  k.cut(line(SHELL.left, INK, 2.1), TURNS);

/** The plate: bent to the brow, riveted to a band of the sash's cloth. */
const BAND: Record<RedesignView, readonly Pt[]> = {
  down: [
    [54, 76],
    [76, 68],
    [100, 66],
    [124, 68],
    [146, 76],
  ],
  left: [
    [52, 72],
    [72, 68],
    [100, 68],
    [126, 74],
    [146, 84],
  ],
  up: [
    [54, 76],
    [76, 87],
    [100, 91],
    [124, 87],
    [146, 76],
  ],
};
const plate = (k: Kit, [x, y]: Pt, half: number, turn: number) =>
  group(
    k.form(
      `M${-half} -6.6Q0 -9 ${half} -6.6Q${half + 1.6} 0 ${half} 6.6Q0 4.4 ${-half} 6.6Q${-half - 1.6} 0 ${-half} -6.6Z`,
      k.linear(
        "plate",
        [-half, -7, half, 7],
        [
          [0, STEEL.base],
          [0.35, STEEL.lit],
          [0.6, STEEL.base],
          [1, STEEL.deep],
        ],
      ),
      flat(
        `M${-half * 0.5} -9L${-half * 0.1} -9L${-half * 0.4} 8L${-half * 0.8} 8Z`,
        "#ffffff",
        0.75,
      ),
    ) +
      [-1, 1]
        .map(
          (way) =>
            dot((half - 3.4) * way, -0.8, 1.7, 1.7, INK) +
            dot((half - 3.4) * way, -1, 0.9, 0.9, STEEL.lit),
        )
        .join(""),
    `translate(${x} ${y}) rotate(${turn})`,
  );
const PLATE: Record<"down" | "left", readonly [Pt, number, number]> = {
  down: [[100, 66.6], 16, 0],
  left: [[72, 68.4], 11, -3],
};

/** The two ends past the knot, blown out behind. */
const TAILS = {
  a: "M0 -2Q12 -9 25 -6Q32 -3 40 -8Q38 1 30 5Q18 5 0 5Z",
  b: "M0 0Q10 4 18 13Q22 20 31 22Q24 28 15 24Q6 16 -3 6Z",
};
const tails = (k: Kit, [x, y]: Pt, way: 1 | -1, size = 1) =>
  group(
    k.form(
      TAILS.b,
      clothFill(k, "tailb", DUSK, [0, 0, 24, 24]),
      flat(TAILS.b, DUSK.deep, 0.35),
    ) +
      k.form(
        TAILS.a,
        clothFill(k, "taila", DUSK, [0, -8, 30, 6]),
        line("M4 1Q16 -3 26 -1.4Q32 -1 36 -4", DUSK.deep, 1.3, 0.8),
      ),
    `translate(${x} ${y}) scale(${way * size} ${size})`,
  );
const knot = ([x, y]: Pt) =>
  group(
    path(
      "M-6 -5.4Q0 -8.4 6 -5.4Q8.4 0 6 5.4Q0 8.4 -6 5.4Q-8.4 0 -6 -5.4Z",
      DUSK.base,
      ` stroke="${INK}" stroke-width="2"`,
    ) + line("M-3 -4.6Q-0.6 0 -3 4.6M2 -4.8Q4 0 2 4.8", DUSK.light, 1.3, 0.8),
    `translate(${x} ${y})`,
  );
/** From the front its ends show past the wearer's left. */
export const behind = (dir: RedesignView) => (k: Kit) =>
  dir === "down"
    ? tails(k, [138, 86], 1)
    : dir === "left"
      ? // Inside its picture's frame.
        tails(k, [140, 88], 1, 0.92)
      : "";
export const hood = (dir: RedesignView) => (k: Kit) => {
  const band = smooth(BAND[dir], false);
  const shell = k.form(
    SHELL[dir],
    clothFill(k, "hood", DUSK, [60, 44, 140, 116]),
    WINDS[dir]
      .map(([run, width], i) => fold(k, `w${i}`, run, width, DUSK))
      .join("") +
      line(band, INK, 11.4) +
      line(band, VIOLET.base, 8.4) +
      line(band, VIOLET.light, 1.4, 0.8),
  );
  if (dir === "up") return shell + tails(k, [96, 95], -1) + knot([100, 94]);
  const [at, half, turn] = PLATE[dir];
  return (
    k.cut(shell, COVERED[dir]) +
    (dir === "left" ? edgeInProfile(k) : edged(EDGE.down)) +
    plate(k, at, half, turn) +
    (dir === "left" ? knot([143, 88]) : "")
  );
};
