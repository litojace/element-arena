import {
  flat,
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, sewn, type Drape } from "../../drape";
import { frill, twistedCord } from "../../edging";
import { clothFill } from "../../fabric";
import { fading, headShade, stitches } from "../../folds";
import { catBell } from "../../props/cat-bell";
import { softBow } from "../../bow";
import type { Kit } from "../../types";
import { BRASS, CORD, CREPE, FRILL, GOLD, INK } from "./cloth";

/**
 * The bib of a lucky cat: red crepe, padded and quilted, cut round the neck in
 * one piece with a gathered frill along its edge. It hangs long in front and
 * short behind, where the cord that carries the bell is tied.
 */
interface Cut {
  /** Its lower edge, from the viewer's right to the left. */
  edge: readonly Pt[];
  on: Drape;
  waves: number;
  cord: readonly Pt[];
}
const CUTS: Record<RedesignView, Cut> = {
  down: {
    edge: [
      [128.6, 116],
      [131, 130],
      [122, 147.6],
      [100, 156],
      [78, 147.6],
      [69, 130],
      [71.4, 116],
    ],
    on: drape([
      [112, 74, 126, 5],
      [130, 69, 131, 7],
      [150, 74, 126, 7],
    ]),
    waves: 15,
    cord: [
      [73, 113],
      [84, 121],
      [100, 123.6],
      [116, 121],
      [127, 113],
    ],
  },
  left: {
    edge: [
      [126, 113],
      [128.6, 125],
      [120, 138],
      [105, 142],
      [95, 152.6],
      [80, 154],
      [71.4, 141],
      [71.4, 115],
    ],
    on: drape([
      [112, 76, 120, 5],
      [130, 70, 127, 6],
      [150, 70, 124, 6],
    ]),
    waves: 15,
    cord: [
      [71.4, 115],
      [84, 121],
      [99, 122.6],
      [114, 120],
      [126, 113],
    ],
  },
  up: {
    edge: [
      [128.6, 114],
      [131, 121],
      [119, 129.6],
      [100, 132.4],
      [81, 129.6],
      [69, 121],
      [71.4, 114],
    ],
    on: drape([
      [112, 74, 126, 5],
      [124, 69, 131, 6],
      [138, 70, 130, 6],
    ]),
    waves: 13,
    cord: [
      [73, 112],
      [84, 118.6],
      [100, 121],
      [116, 118.6],
      [127, 112],
    ],
  },
};
/** The edge drawn in toward the neck, for a row of quilting beside it. */
const inside = (edge: readonly Pt[], by: number) =>
  edge.map(([x, y]): Pt => [
    100 + (x - 100) * (1 - by),
    112 + (y - 112) * (1 - by),
  ]);

/** A plum blossom, five round petals, in gold thread. */
const PLUM =
  Array.from({ length: 5 }, (_, i) => {
    const a = (i * 72 - 90) * (Math.PI / 180),
      x = +(Math.cos(a) * 2.5).toFixed(2),
      y = +(Math.sin(a) * 2.5).toFixed(2);
    return `<circle cx="${x}" cy="${y}" r="1.75" fill="${GOLD}"/>`;
  }).join("") + `<circle r="1.1" fill="${CREPE.deep}"/>`;
const PLUMS: Record<
  RedesignView,
  readonly (readonly [number, number, number])[]
> = {
  down: [
    [-0.62, 127, 1],
    [0.6, 124, 0.86],
    [-0.36, 142, 0.86],
    [0.42, 139, 1.05],
  ],
  left: [
    [-0.7, 141, 0.9],
    [0.02, 129, 1],
    [0.56, 122, 0.86],
  ],
  up: [
    [-0.58, 121, 0.95],
    [0.58, 121, 0.95],
  ],
};

export const bib = (k: Kit, dir: RedesignView) => {
  const { edge, on, waves, cord } = CUTS[dir],
    cut = `${smooth(edge, false)}${smooth(cord, false).replace("M", "L")}Z`;
  const quilted = [0.1, 0.36].map((by) => smooth(inside(edge, by), false));
  return (
    // Its shade on the fur below it.
    line(smooth(inside(edge, -0.12), false), INK, 5, 0.2) +
    frill(k, "frill", edge, { cloth: FRILL, count: waves, deep: 3.6 }) +
    k.form(
      cut,
      clothFill(k, "bib", CREPE, [74, 116, 124, 150]),
      // The padding rises between the rows and sinks along them.
      quilted.map((d) => line(d, CREPE.deep, 3.4, 0.35)).join("") +
        quilted.map((d) => stitches(d, GOLD, 0.9, 2)).join("") +
        PLUMS[dir]
          .map(([u, v, size]) => sewn(PLUM, on.spot(u, v), size))
          .join("") +
        fading(k, "far", on.down(0.99, 112, 150), 12, CREPE.deep, 0.5, true) +
        headShade(k, CREPE, [110, 130]),
    ) +
    line(smooth(edge, false), GOLD, 1.3) +
    twistedCord(cord, 4.2, CORD, 17)
  );
};

/** The bell under its chin, as big as a paw. */
const BELL = {
  down: { at: [100, 133], look: 0 },
  left: { at: [84, 133], look: -0.5 },
} as const;
export const bell = (k: Kit, dir: "down" | "left") => {
  const { at, look } = BELL[dir];
  return (
    flat(
      `M${at[0] - 10} ${at[1] + 6}q11 9 21 0q-2 9 -10 9q-8 0 -11 -9Z`,
      CREPE.deep,
      0.5,
    ) + catBell(k, "bell", { at, r: 9.4, look }, BRASS, INK)
  );
};
/** The cord's own bow at the nape, its two ends knotted. */
export const napeBow = (k: Kit) =>
  group(
    twistedCord(
      [
        [-1, 0],
        [-5, 9],
        [-4, 19],
      ],
      3,
      CORD,
      8,
    ) +
      twistedCord(
        [
          [1, 0],
          [6, 8],
          [6.6, 16],
        ],
        3,
        CORD,
        7,
      ),
    "translate(100 122)",
  ) + softBow(k, { cloth: CREPE, edge: GOLD, at: [100, 122], size: 0.86 });
