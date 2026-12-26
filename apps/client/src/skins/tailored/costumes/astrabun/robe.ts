import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bodice } from "../../bodice";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { fading, fold, headShade } from "../../folds";
import { pleated } from "../../pleats";
import type { Kit } from "../../types";
import { GOLD, INK, JADE, MOON, PALE, SHADE, THREAD } from "./cloth";

/**
 * The áo giao lĩnh of the Lê court: a wide white robe whose collar bands cross
 * at the breast, the left over the right, with a gold sash wound high and tied
 * in front, over a pleated skirt (thường) in pale jade.
 */
const span = (left: number, right: number) => [left, 122, right, 146] as const;
const CUT = {
  whole:
    "M84 106Q77 112 74 121Q71 131 71.4 139Q68 151 65 162.4Q82 167.6 100 167.6Q118 167.6 134.4 162.4Q132 151 128.6 139Q129.6 131 126 121Q123 112 116 106Z",
  side: "M88 106Q80 112 76.6 121.6Q74 131 74.6 139Q71 151 68 162.4Q85 167.6 101 167.6Q119 167.6 134.6 162.4Q132 151 128.6 139Q129 131 123 120.6Q119 112 112 106Z",
} as const;
export const ROUND: Record<"front" | "side", Drape> = {
  front: drape([
    [108, 80, 120, 4],
    [121, 74, 126, 5],
    [139, 71.4, 128.6, 5],
    [162.4, 65, 134.6, 5.2],
    [172, 65.4, 134.6, 4],
  ]),
  side: drape([
    [108, 83, 116, 4],
    [121, 76.6, 123, 5],
    [139, 74.6, 128.6, 5],
    [162.4, 68.6, 134.6, 5.2],
    [172, 68.4, 134.6, 4],
  ]),
};
const FOLDS: readonly (readonly [readonly Pt[], number, number])[] = [
  [
    [
      [80, 146],
      [77, 154],
      [75, 165],
    ],
    6,
    0.7,
  ],
  [
    [
      [90, 148],
      [89, 156],
      [88, 166],
    ],
    -4,
    0.5,
  ],
  [
    [
      [112, 148],
      [113, 156],
      [114, 166],
    ],
    5,
    0.55,
  ],
  [
    [
      [121, 146],
      [124, 154],
      [126.6, 165],
    ],
    6,
    0.75,
  ],
];
const folds = (k: Kit) =>
  FOLDS.map(([points, width, depth], i) =>
    fold(k, `robe${i}`, points, width, MOON, { depth }),
  ).join("");
/** A cloud of the old carvings: three round heads on a trailing foot. */
const CLOUD =
  "M-7.6 2.6Q-5.6 0.6 -4.8 0.8Q-5.4 -2.6 -2.4 -2.8Q-1.4 -5.6 1.4 -4.8Q4 -4 3.4 -1.6Q6.4 -2 6 0.6Q7.4 1.4 8 2.6Z";
const cloud = (thread: string) =>
  flat(CLOUD, PALE) +
  line(CLOUD, thread, 1.1) +
  line(
    "M-2.2 0.6Q-2.4 -1.2 -0.8 -1Q0.4 -0.6 -0.4 0.4M2.2 0.8Q2 -0.4 3.2 -0.2",
    thread,
    0.9,
  );
const clouds = (on: Drape, places: readonly (readonly [number, number])[]) =>
  places
    .map(([u, v], i) =>
      sewn(cloud(i % 2 ? GOLD.deep : "#6f92c8"), on.spot(u, v), 0.86),
    )
    .join("");
/** Its hem: a gold edge and a line of thread above it. */
const border = (on: Drape) =>
  line(on.level(161.6), GOLD.deep, 6.4) +
  line(on.level(161.6), GOLD.base, 5.2) +
  line(on.level(157.6), PALE, 1.2);

// -------------------------------------------------------------------- Skirt
const skirt = (k: Kit, side: boolean) => {
  const on = side ? ROUND.side : ROUND.front,
    pleats = pleated(on, 13, 0.9);
  return k.form(
    pleats.band(152, 169),
    clothFill(k, "skirt", JADE, span(68, 132)),
    pleats.relief(152, 172, JADE.deep, JADE.light) +
      line(pleats.level(166.8), GOLD.deep, 3) +
      line(pleats.level(166.8), GOLD.base, 2.2),
  );
};

// ------------------------------------------------------------------- Collar
/** One band of the collar along a run, piped in gold thread. */
const bandAlong = (k: Kit, name: string, run: readonly Pt[], cloth: Fabric) => {
  const d = smooth(run, false);
  return (
    fading(k, `${name}shade`, run, -8, MOON.deep, 0.6, true) +
    line(d, cloth.deep, 7.4) +
    line(d, cloth.base, 6) +
    line(d, THREAD, 1, 0.95)
  );
};
/** Where the bands lie: the inner one, then the one that crosses over it. */
const CROSS: Record<"front" | "side", readonly [inner: Pt[], outer: Pt[]]> = {
  front: [
    [
      [84, 106],
      [90, 121],
      [100, 134],
      [114, 148],
    ],
    [
      [117, 106],
      [111, 121],
      [100, 134],
      [81, 148.6],
    ],
  ],
  side: [
    [
      [78, 112],
      [78, 122],
      [77, 130],
    ],
    [
      [100, 104],
      [96, 120],
      [87, 134],
      [76, 143],
    ],
  ],
};
/** The breast between them: the plain white shirt. */
const shirt = (k: Kit, side: boolean) => {
  const [inner, outer] = CROSS[side ? "side" : "front"];
  return (
    flat(
      `${smooth(inner.slice(0, 3), false)}${smooth(outer.slice(0, 3).reverse(), false).replace("M", "L")}Z`,
      "#ffffff",
    ) +
    bandAlong(k, "inner", inner, JADE) +
    bandAlong(k, "outer", outer, GOLD)
  );
};

// --------------------------------------------------------------------- Sash
const SASH = [141.6, 149.6] as const;
const sash = (k: Kit, on: Drape) => {
  const d = on.band(SASH[0], SASH[1]);
  return (
    line(on.level(SASH[1] + 0.8), MOON.deep, 3, 0.7) +
    k.form(
      d,
      clothFill(k, "sash", GOLD, span(74, 128)),
      line(on.level(SASH[0] + 3), GOLD.deep, 0.9, 0.7) +
        line(on.level(SASH[0] + 6), GOLD.deep, 0.9, 0.7) +
        line(on.level(SASH[0] + 1.4), THREAD, 0.9, 0.8),
      { kind: "seam" },
    )
  );
};
/** One end of it let down, cut straight, a fringe at its foot. */
const end = (k: Kit, name: string, [x, y]: Pt, lean: number, long: number) => {
  const foot = y + long,
    fx = x + lean;
  const cloth = `M${x - 1.6} ${y}Q${fx - 3} ${y + long * 0.5} ${fx - 3.4} ${foot}L${fx + 3.4} ${foot + 0.8}Q${fx + 3} ${y + long * 0.5} ${x + 1.6} ${y}Z`;
  const fringe = [-2.6, -0.9, 0.9, 2.6]
    .map((by) => `M${fx + by} ${foot}V${foot + 3.6}`)
    .join("");
  return (
    line(fringe, INK, 2.6) +
    k.form(
      cloth,
      clothFill(k, name, GOLD, [fx - 3.4, y, fx + 3.4, y + 2]),
      "",
      {
        kind: "seam",
      },
    ) +
    line(fringe, THREAD, 1.1)
  );
};
/** Tied in front through a jade ring, its two ends let down. */
const knot = (k: Kit, x: number, y: number, narrow = 1) =>
  end(k, "endA", [x, y], 4.6 * narrow, 13) +
  end(k, "endB", [x, y], -3.8 * narrow, 16) +
  dot(x, y, 4.2 * narrow + 0.4, 4.4, INK) +
  dot(x, y, 3 * narrow + 0.4, 3.2, "#58c897") +
  dot(x, y, 1.2, 1.2, INK) +
  dot(x - 1.3 * narrow, y - 1.5, 0.8, 0.8, "#ffffff");

// -------------------------------------------------------------------- Views
const middle = ([a, b]: readonly [number, number]) => (a + b) / 2;
const front = (k: Kit) => {
  const on = ROUND.front,
    tie = on.spot(-0.16, middle(SASH));
  return (
    skirt(k, false) +
    bodice(k, CUT.whole, clothFill(k, "robe", MOON, span(70, 130)), folds(k), {
      fabric: MOON,
      ink: INK,
      shade: SHADE,
      sewnOn:
        clouds(on, [
          [-0.5, 154],
          [0.44, 153.8],
        ]) +
        fading(k, "far", on.down(0.99, 122, 160), 12, MOON.deep, 0.55, true) +
        border(on) +
        shirt(k, false) +
        sash(k, on),
    }) +
    knot(k, tie.x, tie.y)
  );
};
const profile = (k: Kit) => {
  const on = ROUND.side,
    tie = on.spot(-0.7, middle(SASH));
  return (
    skirt(k, true) +
    k.form(
      CUT.side,
      clothFill(k, "robe", MOON, span(72, 130)),
      folds(k) +
        clouds(on, [
          [-0.3, 154],
          [0.5, 153.8],
        ]) +
        fading(k, "far", on.down(0.99, 116, 160), 12, MOON.deep, 0.55, true) +
        border(on) +
        shirt(k, true) +
        sash(k, on) +
        headShade(k, MOON, SHADE),
    ) +
    knot(k, tie.x, tie.y, 0.7)
  );
};
const back = (k: Kit) => {
  const on = ROUND.front;
  return (
    skirt(k, false) +
    bodice(k, CUT.whole, clothFill(k, "robe", MOON, span(70, 130)), folds(k), {
      fabric: MOON,
      ink: INK,
      shade: SHADE,
      sewnOn:
        clouds(on, [
          [-0.56, 154],
          [0.56, 153.8],
        ]) +
        fading(k, "far", on.down(0.99, 122, 160), 12, MOON.deep, 0.55, true) +
        border(on) +
        sash(k, on),
    })
  );
};
export const robe: Record<RedesignView, (k: Kit) => string> = {
  down: front,
  left: profile,
  up: back,
};
