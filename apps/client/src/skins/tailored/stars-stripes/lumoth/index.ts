import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { BLOUSE, downAt, garment, sideOf } from "../../alma-mexicana/garment";
import { onPalm } from "../props/on-palm";
import { skirt } from "../../alma-mexicana/skirt";
import { softBow } from "../../bow";
import { sewn } from "../../drape";
import { frill } from "../../edging";
import { clothFill, fabric } from "../../fabric";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit, TailoredCostume } from "../../types";

const INK = "#255247";
const AQUA = fabric("cotton", "#58d3dc", { light: "#cffbf6", deep: "#1c7c96" }),
  PINK = fabric("cotton", "#ff7eb6", { light: "#ffd3e6", deep: "#b83677" }),
  WHITE = fabric("cotton", "#fffdf8", { light: "#ffffff", deep: "#a9bfc9" });
const CHERRY = "#e8354b",
  STEEL = "#dfe8ee";
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#e6c6ca", mid: "#b5d5cc", deep: "#a6dacc", ink: INK },
};
const LEAF = flat("M2 -6Q6 -9 8 -5.6Q5 -3.6 2 -6Z", "#3fae62");
const pair = (xs: readonly number[]) =>
  xs
    .map(
      (x, i) =>
        dot(x, 3.4 + i * 0.6, 3.3, 3.2, INK) +
        dot(x, 3.4 + i * 0.6, 2.3, 2.2, CHERRY) +
        dot(x - 0.8, 2.6 + i * 0.6, 0.7, 0.7, "#ffffff"),
    )
    .join("");
const cherries =
  line("M-2.6 2Q-2 -4 2 -6M3 2.6Q3.4 -2 2 -6", "#2f8a55", 1.4) +
  LEAF +
  pair([-3, 3.4]);
/** From the side one hangs half behind the other: still round, not flat. */
const cherriesAside =
  line("M1.8 2Q1.8 -3 0.6 -6M-1.4 2.6Q-1.6 -2 0.6 -6", "#2f8a55", 1.4) +
  group(LEAF, "translate(-.6 0) scale(.6 1)") +
  pair([1.8, -1.4]);

const { front, side } = ARM_POSES.lumoth;
/** Short puffed sleeves, each in a white turned-up cuff. */
const SHORT = 0.42;
const sleeves = sleevesPawOut(
  {
    fabric: AQUA,
    ink: INK,
    ease: [3, 4.6, 4],
    crush: 0,
    cuff: { fabric: WHITE, share: 0.26, line: PINK.base },
  },
  {
    front,
    side,
    long: SHORT,
    out: {
      front: {
        spine: [
          [112, 119.6, 6.2],
          [120.2, 121.7, 7.2],
          [127, 127.4, 6.8],
          [131.5, 134.9, 5.8],
        ],
        wrist: 0.5,
      },
      side: {
        spine: [
          [88, 120, 6.2],
          [81.2, 123, 6.8],
          [74.5, 128.2, 6.6],
          [70.8, 135, 5.4],
        ],
        wrist: 0.5,
      },
    },
  },
);
/** A tall soda glass: strawberry shake, whipped cream, a cherry and a straw. */
const milkshake = (k: Kit) => {
  const straw = "M3 -27L9 -45L14 -47";
  return (
    line(straw, INK, 5) +
    line(straw, "#ffffff", 3) +
    `<path d="${straw}" fill="none" stroke="${CHERRY}" stroke-width="3" stroke-dasharray="2.4 2.4"/>` +
    path("M-7 -.6Q0 1.4 7 -.6L5 -4H-5Z", STEEL, ' stroke-width="1.8"') +
    k.form(
      "M-9.6 -28H9.6Q9 -14 5.4 -4Q0 -2.4 -5.4 -4Q-9 -14 -9.6 -28Z",
      k.linear(
        "glass",
        [-9, 0, 9, 0],
        [
          [0, "#ffd9ea"],
          [0.4, "#ff9cc6"],
          [1, "#e0599a"],
        ],
      ),
      line("M-6.4 -25Q-6 -14 -3.4 -7", "#ffffff", 2.2, 0.85) +
        line("M2 -24V-7M6 -24Q5.6 -14 3.6 -7", "#c93f80", 1, 0.55),
    ) +
    k.form(
      "M-11 -28Q-12.6 -33 -7 -34Q-6.4 -39.6 0 -39Q6.4 -39.6 7 -34Q12.6 -33 11 -28Q0 -24.6 -11 -28Z",
      WHITE.base,
      line("M-7 -30Q-2 -28 3 -30.4M-3 -35Q0 -33 4 -35", "#b7cbd8", 1.3, 0.9),
    ) +
    dot(-1.6, -40.6, 3.9, 3.8, INK) +
    dot(-1.6, -40.6, 2.8, 2.7, CHERRY) +
    dot(-2.6, -41.6, 0.8, 0.8, "#ffffff") +
    line("M-1 -44Q0 -48 -3 -50", "#2f8a55", 1.5)
  );
};
const shake = onPalm(
  "milkshake",
  PAW,
  milkshake,
  {
    down: { palm: [58, 143.6], wrist: [77, 123.5] },
    left: { palm: [61.1, 143], wrist: [80.4, 124.2] },
  },
  { lean: 19, size: 0.84 },
);

/** The white apron over the skirt, frilled, two cherries on its pocket. */
const apron = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const x = dir === "left" ? 84 : 100,
    half = dir === "left" ? 16 : 24;
  const run: Pt[] = [
    [x - half + 4, 142],
    [x - half - 1, 153],
    [x - half * 0.6, 162],
    [x, 165],
    [x + half * 0.6, 162],
    [x + half + 1, 153],
    [x + half - 4, 142],
  ];
  return (
    frill(k, "frill", [...run].reverse(), {
      cloth: WHITE,
      count: 11,
      deep: 2.6,
    }) +
    k.form(
      `${smooth(run, false)}Z`,
      clothFill(k, "apron", WHITE, [x - half, 144, x + half, 162]),
      "",
      { outline: "" },
    ) +
    line(smooth(run, false), WHITE.deep, 1.4) +
    group(
      cherries,
      `translate(${x} 154) scale(${dir === "left" ? 0.9 : 1.1} 1.1)`,
    )
  );
};
/** A round collar in two halves, and a bow at the throat. */
const collar = (k: Kit, dir: RedesignView) => {
  if (dir === "up")
    return k.form(
      "M74 110Q100 120 126 110L128 118Q114 129 100 124Q86 129 72 118Z",
      clothFill(k, "collar", PINK, [74, 112, 126, 126]),
      "",
    );
  const x = dir === "left" ? 83 : 100;
  const half = (way: 1 | -1) =>
    k.form(
      `M${x} 119Q${x + way * 10} 118 ${x + way * 22} 109L${x + way * 25} 117Q${x + way * 19} 129 ${x + way * 9} 128.6Q${x + way * 1} 127 ${x} 119Z`,
      clothFill(k, way < 0 ? "collarl" : "collarr", PINK, [
        x - 18,
        112,
        x + 20,
        128,
      ]),
      "",
      { extra: ' stroke-width="1.9"' },
    );
  return (
    (dir === "left" ? half(1) : half(-1) + half(1)) +
    softBow(k, {
      cloth: WHITE,
      edge: PINK.base,
      at: [x, 122],
      size: dir === "left" ? 0.5 : 0.58,
      loops: dir === "left" ? [0.7, 0.95] : [1, 1],
    })
  );
};
const dress = (k: Kit, dir: RedesignView) => {
  const on = BLOUSE.on[sideOf(dir)],
    u = dir === "left" ? -0.5 : 0;
  return (
    skirt(k, dir, {
      cloth: AQUA,
      waist: 141,
      hem: 164,
      flare: 10,
      sewnOn: (_, round) =>
        line(round.level(163.4), PINK.deep, 5.4) +
        line(round.level(163.4), PINK.base, 4) +
        line(round.level(159.4), WHITE.base, 1.4),
    }) +
    garment(k, dir, {
      cut: BLOUSE,
      cloth: AQUA,
      ink: INK,
      folds: [],
      woven: (_, round) =>
        line(
          [-0.84, -0.62, -0.4, 0.4, 0.62, 0.84]
            .map((at) => downAt(round, at, 106, 148))
            .join(""),
          WHITE.base,
          1.7,
          0.8,
        ),
      sewnOn: (_, round) =>
        dir === "up"
          ? ""
          : [132]
              .map((v) =>
                sewn(
                  dot(0, 0, 2.4, 2.4, INK) + dot(0, 0, 1.6, 1.6, PINK.base),
                  round.spot(u, v),
                ),
              )
              .join(""),
    }) +
    apron(k, dir) +
    line(on.level(142), PINK.deep, 5.6) +
    line(on.level(142), PINK.base, 4) +
    (dir === "up"
      ? softBow(k, {
          cloth: WHITE,
          edge: PINK.base,
          at: [100, 147],
          size: 1.1,
        })
      : "") +
    collar(k, dir)
  );
};
/** The folded paper cap: a boat open along the top, a pink stripe round it. */
const cap = (k: Kit, dir: RedesignView) => {
  const edge = ringEdges(
    { head: "lumoth", brow: 63, nape: 66, tall: 0, thick: 0 },
    dir,
  )(1);
  const [[ax, ay]] = edge,
    [bx, by] = edge[edge.length - 1],
    mid = (ax + bx) / 2,
    half = (bx - ax) / 2,
    side = dir === "left";
  const at = (s: number, up: number) =>
    `${(mid + half * s * (side ? 1 : 0.92)).toFixed(1)} ${(65 - up).toFixed(1)}`;
  const foot = smooth([...edge].reverse(), false).replace("M", "L");
  const shape = side
    ? `M${ax} ${ay}L${at(-1.06, 15)}Q${at(-0.2, 21)} ${at(0.98, 17)}L${bx} ${by}${foot}Z`
    : `M${ax} ${ay}L${at(-0.76, 18)}Q${at(0, 23)} ${at(0.76, 18)}L${bx} ${by}${foot}Z`;
  const fold = side
    ? `M${at(-1.1, 3)}Q${at(-0.1, 15)} ${at(1.04, 6)}`
    : `M${at(-1.1, 2)}Q${at(0, 20)} ${at(1.1, 2)}`;
  const stripe = smooth(
    edge.map(([x, y]): Pt => [x, y - 3]),
    false,
  );
  return `<g data-hat="worn">${k.form(
    shape,
    clothFill(k, "cap", WHITE, [ax, 48, bx, 66]),
    line(fold, WHITE.deep, 1.6, 0.9) +
      line(stripe, PINK.deep, 5.2) +
      line(stripe, PINK.base, 3.8),
  )}${
    dir === "up"
      ? ""
      : side
        ? group(
            cherriesAside,
            `translate(${(mid - half * 1.03).toFixed(1)} 56) scale(1.1)`,
          )
        : group(cherries, `translate(${mid} 56) scale(1.1 1.1)`)
  }</g>`;
};

/**
 * Lumoth "Neon Diner": a server of the roadside diners, in an aqua dress and a
 * folded paper cap, a strawberry shake on the palm.
 */
export const LUMOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...holding(sleeves(view), shake(view)),
      body: { over: (k) => dress(k, dir) },
      flame: { keep: "", over: (k) => cap(k, dir) },
    };
  },
};
