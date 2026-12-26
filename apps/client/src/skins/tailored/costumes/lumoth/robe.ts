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
import { clothFill } from "../../fabric";
import { fading, fold, headShade, seam } from "../../folds";
import type { Kit } from "../../types";
import { standingWater } from "../../props/standing-water";
import { GOLD, INK, JADE, SHADE, THREAD, WATER, WHITE } from "./cloth";
import { phoenix } from "./phoenix";

/**
 * The áo nhật bình, the robe of the Nguyễn court's ladies. It opens down the
 * middle; its broad collar comes down both edges and is cut off square, so
 * that closed it makes the upright rectangle that names the robe. A cord ties
 * it there and two strips hang below. Phoenix medallions lie all over it, and
 * three peaks stand in striped water round its hem.
 */
const span = (left: number, right: number) => [left, 122, right, 148] as const;
const CUT = {
  whole:
    "M84 106Q77 112 74 121Q70 132 69.6 142Q67.6 154 65 165Q82 170.4 100 170.4Q118 170.4 135 165Q132.4 154 130.4 142Q130 132 126 121Q123 112 116 106Z",
  side: "M88 106Q80 112 76.6 121.6Q73 132 72.6 142Q70 154 67.6 165Q84 170.4 101 170.4Q119 170.4 135 165Q132.4 154 130.4 142Q129.6 131 123 120.6Q119 112 112 106Z",
} as const;
/** The cloth round the body, for what lies along it. */
const ROUND: Record<"front" | "side", Drape> = {
  front: drape([
    [108, 80, 120, 4],
    [121, 74, 126, 5],
    [142, 69.6, 130.4, 6],
    [165, 65, 135, 5.4],
  ]),
  side: drape([
    [108, 83, 116, 4],
    [121, 76.6, 123, 5],
    [142, 72.6, 130.4, 6],
    [165, 67.6, 135, 5.4],
  ]),
};
const FOLDS: readonly (readonly [readonly Pt[], number, number])[] = [
  [
    [
      [78, 140],
      [75.6, 154],
      [73, 171],
    ],
    7,
    0.65,
  ],
  [
    [
      [87, 146],
      [85.6, 158],
      [85, 172],
    ],
    -4,
    0.45,
  ],
  [
    [
      [115, 146],
      [116, 158],
      [116.4, 172],
    ],
    5,
    0.5,
  ],
  [
    [
      [122, 134],
      [124, 152],
      [127, 171],
    ],
    7,
    0.7,
  ],
];
const folds = (k: Kit) =>
  FOLDS.map(([points, width, depth], i) =>
    fold(k, `robe${i}`, points, width, GOLD, { depth }),
  ).join("");
type Place = readonly [round: number, down: number, size: number];
const medallions = (on: Drape, places: readonly Place[]) =>
  places.map(([u, v, size]) => sewn(phoenix(), on.spot(u, v), size)).join("");
const HEM_TOP = 154.6;

// ------------------------------------------------------------------- Collar
/** Where the collar is cut off square, and how far round it reaches. */
const SQUARE = 141.6;
const BAND = 0.36;
/** One half of the collar, between two places round the body. */
const band = (k: Kit, on: Drape, from: number, to: number, name: string) => {
  const side = (u: number) => on.down(u, 100, SQUARE, 6);
  const shape = `${smooth(side(from), false)}${smooth(on.along(SQUARE, from, to, 5), false).replace("M", "L")}${smooth(side(to).reverse(), false).replace("M", "L")}Z`;
  const [a, b] = [on.spot(from, 126), on.spot(to, 126)];
  const inset = (to - from) * 0.2;
  const frame = `${smooth(on.down(from + inset, 100, SQUARE - 2.4, 6), false)}${smooth(on.along(SQUARE - 2.4, from + inset, to - inset, 5), false).replace("M", "L")}${smooth(on.down(to - inset, 100, SQUARE - 2.4, 6).reverse(), false).replace("M", "L")}`;
  return (
    // The shade it throws on the robe.
    line(shape, GOLD.deep, 3.4, 0.45) +
    k.form(
      shape,
      clothFill(k, name, JADE, [a.x, 118, b.x + 0.1, 134]),
      line(frame, THREAD, 1.1, 0.95) +
        // Clouds up its middle, in gold thread.
        [122, 129, 136]
          .map((v) => {
            const { x, y } = on.spot((from + to) / 2, v);
            return line(
              `M${x - 1.8} ${y + 1}Q${x - 1.6} ${y - 1.8} ${x + 0.4} ${y - 1.4}Q${x + 2.4} ${y - 0.6} ${x + 0.6} ${y + 0.6}`,
              THREAD,
              1,
              0.9,
            );
          })
          .join(""),
      { kind: "seam" },
    )
  );
};
/** A strip that hangs from the collar's foot (thùy lưu), its end a point. */
const strip = (k: Kit, name: string, on: Drape, u: number) => {
  const half = 0.075,
    foot = 158;
  const { x, y } = on.spot(u, foot + 3.4);
  const shape = `${smooth(on.down(u - half, SQUARE - 1, foot), false)}L${x.toFixed(1)} ${y.toFixed(1)}${smooth(on.down(u + half, SQUARE - 1, foot).reverse(), false).replace("M", "L")}Z`;
  const a = on.spot(u - half, 150),
    b = on.spot(u + half, 150);
  return (
    line(shape, GOLD.deep, 2.6, 0.45) +
    k.form(
      shape,
      clothFill(k, name, JADE, [a.x, 146, b.x + 0.1, 152]),
      line(shape, THREAD, 1.9),
      { kind: "seam" },
    )
  );
};
/** The cord that ties the two halves: a bow of two loops, ends let down. */
const bow = (x: number, y: number, narrow = 1) => {
  const at = (dx: number, dy: number) => `${x + dx * narrow} ${y + dy}`;
  const loops = `M${at(0, 0)}Q${at(-7, -5)} ${at(-7.4, 0)}Q${at(-6.4, 3)} ${at(0, 0)}Q${at(7, -5)} ${at(7.4, 0)}Q${at(6.4, 3)} ${at(0, 0)}`,
    ends = `M${at(0, 0)}Q${at(-2.6, 4)} ${at(-2.4, 8.6)}M${at(0, 0)}Q${at(2.6, 4)} ${at(2.8, 9.4)}`;
  return (
    line(loops + ends, INK, 3.8) +
    line(loops + ends, "#dc3b2a", 2.2) +
    line(loops, "#ff9a7c", 0.7, 0.9) +
    dot(x, y, 2.4 * narrow + 0.2, 2.3, INK) +
    dot(x, y, 1.5 * narrow + 0.1, 1.5, "#f0593f")
  );
};
/** The white collar of what is worn under it, crossed at the throat. */
const underNeck = (k: Kit, side: boolean) => {
  const [l, m, r] = side ? [76, 82, 92] : [88, 100, 112];
  return (
    flat(
      `M${l} 104H${r}L${m} 129Z`,
      clothFill(k, "underneck", WHITE, [l, 112, r, 120]),
    ) +
    line(`M${l} 110L${m} 129M${r} 110L${m} 129`, WHITE.deep, 1.4) +
    line(`M${m} 129V${SQUARE}`, INK, 1.5)
  );
};

// -------------------------------------------------------------------- Views
const front = (k: Kit) => {
  const on = ROUND.front;
  return bodice(
    k,
    CUT.whole,
    clothFill(k, "robe", GOLD, span(68, 132)),
    folds(k),
    {
      fabric: GOLD,
      ink: INK,
      shade: SHADE,
      sewnOn:
        medallions(on, [
          [-0.58, 145.4, 0.92],
          [0.58, 145.4, 0.92],
        ]) +
        standingWater(k, on, WATER, HEM_TOP) +
        fading(k, "far", on.down(0.99, 134, 167), 12, GOLD.deep, 0.5, true) +
        seam(on.down(0, SQUARE, 172), GOLD, 1.5) +
        strip(k, "stripL", on, -0.17) +
        strip(k, "stripR", on, 0.17) +
        band(k, on, -BAND, 0, "bandL") +
        band(k, on, 0, BAND, "bandR") +
        underNeck(k, false) +
        bow(100, on.spot(0, SQUARE).y),
    },
  );
};
const profile = (k: Kit) => {
  const on = ROUND.side;
  return k.form(
    CUT.side,
    clothFill(k, "robe", GOLD, span(70, 132)),
    folds(k) +
      medallions(on, [
        [0.46, 145, 0.9],
        [-0.36, 151, 0.72],
      ]) +
      standingWater(k, on, WATER, HEM_TOP) +
      fading(k, "far", on.down(0.99, 116, 167), 12, GOLD.deep, 0.5, true) +
      strip(k, "strip", on, -0.66) +
      band(k, on, -1, -0.86, "bandL") +
      band(k, on, -0.86, -0.38, "bandR") +
      underNeck(k, true) +
      headShade(k, GOLD, SHADE) +
      bow(on.spot(-0.86, SQUARE).x, on.spot(-0.86, SQUARE).y, 0.6),
    { outline: CUT.side.replace(/Z$/, "") },
  );
};
const back = (k: Kit) => {
  const on = ROUND.front;
  return bodice(
    k,
    CUT.whole,
    clothFill(k, "robe", GOLD, span(68, 132)),
    folds(k),
    {
      fabric: GOLD,
      ink: INK,
      shade: SHADE,
      sewnOn:
        seam(on.down(0, 112, 172), GOLD, 1.3) +
        medallions(on, [
          [0, 139, 1.16],
          [-0.66, 143, 0.8],
          [0.66, 143, 0.8],
        ]) +
        standingWater(k, on, WATER, HEM_TOP) +
        // The collar goes round the nape.
        line(on.level(114, -0.9, 0.9), JADE.deep, 9) +
        line(on.level(114, -0.9, 0.9), JADE.base, 7.6) +
        line(on.level(116.6, -0.9, 0.9), THREAD, 1),
    },
  );
};
export const robe: Record<RedesignView, (k: Kit) => string> = {
  down: front,
  left: profile,
  up: back,
};
