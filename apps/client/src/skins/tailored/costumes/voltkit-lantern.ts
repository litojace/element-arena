import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import { clothFill, fabric } from "../fabric";
import { drape, sewn, type Drape } from "../drape";
import { fading, fold, headShade, hem, seam, stitches } from "../folds";
import { otherArm, raisedArm, sleeve, type SleeveCut } from "../sleeve";
import {
  maskAt,
  maskBehind,
  ribbonBow,
  RIBBON_RED,
} from "../props/ong-dia-mask";
import {
  bambooRod,
  starLantern,
  type LanternPlace,
} from "../props/star-lantern";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../types";

/**
 * Voltkit "Đèn Ông Sao": a Mekong child on Mid-Autumn night, in an áo bà ba of
 * blue lãnh silk (round neck, no collar, five buttons, two low pockets, slit
 * at both hips), a checked khăn rằn round the neck, a star lantern on a
 * bamboo rod and ông Địa's laughing mask pushed up on its head.
 */
const BLUE = fabric("silk", "#2f6fb8", { light: "#8cc6f2", deep: "#152f6e" }),
  LINING = fabric("cotton", "#1f4a8c"),
  TROUSER = fabric("silk", "#263049", { light: "#7486b0", deep: "#10131f" }),
  CREAM = fabric("cotton", "#fbeccb", { deep: "#b98a5a" });
const GOLD = "#f2c14e",
  GOLD_LIT = "#fff0b0",
  GOLD_DEEP = "#9a6414",
  CHECK = "#d8322b";

// ------------------------------------------------------------- The two panels
const FRONT =
  "M88 108Q79 112 75 120.6Q71.4 131 70.2 142Q69.4 152 66 160Q82 166.8 100 166.8Q118 166.8 134 160Q130.6 152 129.8 142Q128.6 131 125 120.6Q121 112 112 108Z";
const SIDE =
  "M90 108Q81 112 77.4 121.6Q74 132 73.4 143Q72.8 152 69.6 160.2Q84 167 100 167Q117 166.8 132.4 159.8Q129.4 152 128.8 142Q128 130 122.6 120.6Q118.6 112 112 108Z";
const FRONT_DRAPE = drape([
  [112, 80, 120, 4],
  [122, 74.6, 125.4, 5],
  [142, 70.2, 129.8, 6],
  [154, 68.8, 131.2, 6.6],
  [160, 66, 134, 6.8],
]);
const SIDE_DRAPE = drape([
  [112, 82, 117, 4],
  [122, 77.4, 123.2, 5],
  [142, 73.4, 128.8, 6],
  [154, 72, 130, 6.6],
  [160, 69.6, 132.4, 6.8],
]);

/** The back flap, seen past the front one through the slits at the hips. */
const behindFlap = (k: Kit, side: boolean) =>
  k.form(
    side
      ? "M74 146Q71 156 65.4 162.6Q84 168.8 101 168.8Q119 168.6 136 162Q131 154 129 146Z"
      : "M71 145Q68.6 156 62.6 163Q82 169 100 169Q118 169 137.4 163Q131.4 156 129 145Z",
    clothFill(k, "lining", LINING, [64, 150, 136, 168]),
    "",
  );
/** A round gold button and the shade under it. */
const button = (x: number, y: number) =>
  dot(x + 0.7, y + 1, 2.5, 2.5, BLUE.deep, 0.7) +
  dot(x, y, 2.4, 2.4, GOLD_DEEP) +
  dot(x - 0.2, y - 0.3, 1.9, 1.9, GOLD) +
  dot(x - 0.7, y - 0.9, 0.8, 0.7, "#ffffff", 0.9);
/** A patch pocket low on a front panel; its mouth stands a little open. */
const pocket = (on: Drape, u0: number, u1: number, y: number) => {
  const top = on.along(y, u0, u1, 4),
    foot = on.along(y + 9.4, u0 + 0.02, u1 - 0.02, 4);
  const edge = `${smooth(top, false)}L${foot[3].map((v) => v.toFixed(1)).join(" ")}${smooth([...foot].reverse(), false).replace(/^M/, "L")}Z`;
  return (
    flat(edge, BLUE.deep, 0.3) +
    `<g transform="translate(-.5 -.8)">${path(edge, "#3c80c8", ` stroke="${BLUE.deep}" stroke-width="1.3"`)}</g>` +
    line(smooth(top, false), BLUE.deep, 2.6, 0.75) +
    line(on.level(y - 0.9, u0, u1), GOLD, 1.5)
  );
};
/** A band of gold stars and dots, woven round the hem. */
const starBand = (on: Drape, y: number, from = -0.86, to = 0.86, count = 9) =>
  Array.from({ length: count }, (_, i) => {
    const spot = on.spot(from + ((to - from) * i) / (count - 1), y);
    return sewn(
      i % 2
        ? dot(0, 0, 0.9, 0.9, GOLD)
        : flat(
            "M0 -2.5L.7 -.8L2.4 -.7L1.1 .4L1.5 2.1L0 1.2L-1.5 2.1L-1.1 .4L-2.4 -.7L-.7 -.8Z",
            GOLD,
          ),
      spot,
    );
  }).join("");

const shirtFront = (k: Kit, side: boolean) => {
  const on = side ? SIDE_DRAPE : FRONT_DRAPE,
    shape = side ? SIDE : FRONT;
  // The panels meet down the middle of the chest, which profile turns away.
  const mid = side ? -0.5 : 0.02;
  const placket = on.down(mid, 112, 161);
  const folds: readonly (readonly [Pt[], number, number])[] = side
    ? [
        [
          [
            [112, 128],
            [113, 144],
            [119, 164],
          ],
          9,
          0.62,
        ],
        [
          [
            [84, 136],
            [82, 150],
            [79, 166],
          ],
          -6,
          0.5,
        ],
        [
          [
            [104, 146],
            [104, 156],
            [106, 168],
          ],
          6,
          0.45,
        ],
      ]
    : [
        [
          [
            [76, 126],
            [81, 141],
            [79, 166],
          ],
          7,
          0.66,
        ],
        [
          [
            [121, 124],
            [117, 143],
            [121, 166],
          ],
          9,
          0.7,
        ],
        [
          [
            [90, 148],
            [88, 157],
            [88, 168],
          ],
          -5,
          0.45,
        ],
        [
          [
            [110, 146],
            [110, 157],
            [111, 168],
          ],
          5,
          0.5,
        ],
      ];
  return (
    behindFlap(k, side) +
    k.form(
      shape,
      clothFill(
        k,
        "silk",
        BLUE,
        side ? [72, 122, 130, 146] : [70, 120, 130, 148],
      ),
      folds
        .map(([points, width, depth], i) =>
          fold(k, `f${i}`, points, width, BLUE, { depth }),
        )
        .join("") +
        fading(
          k,
          "far",
          side
            ? [
                [133, 114],
                [130, 142],
                [134, 166],
              ]
            : [
                [131, 114],
                [131, 142],
                [136, 166],
              ],
          -13,
          BLUE.deep,
          0.6,
          true,
        ) +
        seam(placket, BLUE, 1.5) +
        pocket(on, side ? -0.42 : -0.76, side ? 0.02 : -0.24, 143) +
        (side ? "" : pocket(on, 0.26, 0.76, 143)) +
        hem(on.level(159.6), BLUE, "#24589c", BLUE.light, 2.4) +
        starBand(on, 153.4) +
        [121, 129.4, 137.8, 146.2]
          .map((v) => {
            const { x, y } = on.spot(mid + 0.035, v);
            return button(x, y);
          })
          .join("") +
        headShade(k, BLUE),
    )
  );
};

/** Its back: gathers under a yoke, and the festival's moon in gold thread. */
const moonEmblem = (k: Kit) =>
  dot(0, 0, 10.6, 10.6, BLUE.deep, 0.55) +
  dot(
    0,
    0,
    9.6,
    9.6,
    k.radial(
      "moon",
      [-3, -4, 15],
      [
        [0, "#fff6cf"],
        [0.5, "#ffd76a"],
        [1, "#d8932c"],
      ],
    ),
  ) +
  // Cuội's banyan tree on the moon.
  line(
    "M1.2 6.4Q2.4 2 1 -1M1.2 1.4Q-1.4 0 -3 .8M1.6 0Q4 -2 5.4 -1.2",
    "#8a5a1c",
    1.5,
  ) +
  dot(-1.4, -3, 3.4, 2.3, "#8a5a1c", 0.85) +
  dot(3.4, -3.8, 3, 2.2, "#8a5a1c", 0.85) +
  dot(-4.6, -0.6, 2, 1.4, "#8a5a1c", 0.85) +
  `<circle r="9.6" fill="none" stroke="${GOLD_LIT}" stroke-width="1" stroke-dasharray="1.6 1.3"/>`;
const shirtBack = (k: Kit, moon = true) => {
  const on = FRONT_DRAPE;
  return (
    behindFlap(k, false) +
    k.form(
      FRONT,
      clothFill(k, "silk", BLUE, [70, 120, 130, 148]),
      fold(
        k,
        "f0",
        [
          [80, 130],
          [84, 146],
          [80, 167],
        ],
        8,
        BLUE,
      ) +
        fold(
          k,
          "f1",
          [
            [119, 130],
            [115, 146],
            [119, 167],
          ],
          9,
          BLUE,
        ) +
        fold(
          k,
          "f2",
          [
            [93, 151],
            [91, 159],
            [91, 170],
          ],
          -5,
          BLUE,
          { depth: 0.5 },
        ) +
        fold(
          k,
          "f3",
          [
            [107, 151],
            [108, 159],
            [109, 170],
          ],
          5,
          BLUE,
          { depth: 0.5 },
        ) +
        fading(
          k,
          "far",
          [
            [131, 114],
            [131, 142],
            [136, 166],
          ],
          -13,
          BLUE.deep,
          0.6,
          true,
        ) +
        seam(on.along(125, -0.96, 0.96), BLUE, 1.3) +
        stitches(on.level(127, -0.96, 0.96), GOLD, 0.9) +
        (moon ? sewn(moonEmblem(k), on.spot(0, 135.6), 1.05) : "") +
        hem(on.level(159.6), BLUE, "#24589c", BLUE.light, 2.4) +
        starBand(on, 153.4) +
        headShade(k, BLUE),
    )
  );
};

// --------------------------------------------------------------- The trousers
const trouser = (x: number) => (k: Kit) =>
  k.form(
    `M${x - 14} 150H${x + 14}Q${x + 16.6} 162 ${x + 16.2} 170.4Q${x} 174.4 ${x - 16.2} 170.4Q${x - 16.6} 162 ${x - 14} 150Z`,
    clothFill(k, "leg", TROUSER, [x - 16, 158, x + 16, 166]),
    fold(
      k,
      "crease",
      [
        [x - 3, 152],
        [x - 2, 162],
        [x - 4, 173],
      ],
      5,
      TROUSER,
      { depth: 0.6 },
    ) +
      line(
        `M${x - 16.4} 168.4Q${x} 172.4 ${x + 16.4} 168.4`,
        TROUSER.light,
        1.1,
        0.6,
      ),
  );

// ---------------------------------------------------------------- The scarf
/** Red and white checks that follow the roll of the cloth. */
const checks = (
  rows: readonly (readonly Pt[])[],
  columns: readonly (readonly Pt[])[],
) =>
  [...rows, ...columns]
    .map((points) => line(smooth(points, false), CHECK, 2.3, 0.62))
    .join("");
const FOLDED = {
  front:
    "M72 114.6Q100 124 128 114.6Q131.6 120 128.4 125.6Q101 137.4 71.6 125.6Q68.4 120 72 114.6Z",
  side: "M75 114.6Q99 124 124 114.6Q127.6 120 124.6 125.4Q100 136.4 74.4 125.6Q71.4 120 75 114.6Z",
};
const scarfTail = (
  k: Kit,
  name: string,
  d: string,
  points: readonly [Pt, Pt, Pt],
  width: number,
) => {
  const [a, b, c] = points;
  const lines = [-0.5, 0, 0.5].map((off) =>
    points.map(([x, y]): Pt => [x + off * width, y]),
  );
  const rungs = [0.2, 0.42, 0.64, 0.86].map((t): Pt[] => {
    const x =
        t < 0.5
          ? a[0] + (b[0] - a[0]) * t * 2
          : b[0] + (c[0] - b[0]) * (t - 0.5) * 2,
      y = a[1] + (c[1] - a[1]) * t;
    return [
      [x - width, y - 1],
      [x, y + 0.6],
      [x + width, y - 1],
    ];
  });
  const [ex, ey] = c;
  return (
    line(
      [-0.75, -0.38, 0, 0.38, 0.75]
        .map(
          (off) => `M${(ex + off * width).toFixed(1)} ${ey - 1}l${off * 1.4} 5`,
        )
        .join(""),
      "#fff3dc",
      1.7,
    ) +
    k.form(
      d,
      clothFill(k, name, CREAM, [a[0] - width, a[1], a[0] + width, a[1] + 4]),
      checks(rungs, lines) +
        fading(
          k,
          `${name}s`,
          [
            [a[0] - width, a[1] + 1],
            [a[0], a[1] + 3],
            [a[0] + width, a[1] + 1],
          ],
          -7,
          CREAM.deep,
          0.8,
          true,
        ),
    )
  );
};
const scarf = (k: Kit, dir: TailorView["dir"]) => {
  const d = dir === "left" ? FOLDED.side : FOLDED.front;
  const on = drape(
    dir === "left"
      ? [
          [112, 74.4, 124.6, 9.4],
          [128, 74, 125, 10.6],
        ]
      : [
          [112, 71.4, 128.6, 9.4],
          [128, 71, 129, 11.4],
        ],
  );
  const roll = k.form(
    d,
    clothFill(k, "roll", CREAM, [96, 114, 100, 138]),
    checks(
      [115.4, 119.6, 123.8].map((v) => on.along(v - 0.6)),
      [-0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8].map((u) =>
        on.down(u, 110, 130),
      ),
    ) +
      fading(k, "under", on.along(125.6), 8, CREAM.deep, 0.85, true) +
      fading(k, "chin", on.along(112.6), -7, CREAM.deep, 0.7, true) +
      flat(
        smooth([
          [79, 121],
          [93, 128],
          [108, 128.4],
          [109, 129.4],
          [93, 129.4],
        ]),
        CREAM.deep,
        0.6,
      ),
  );
  if (dir === "up")
    return (
      roll +
      // The rest of it is thrown back over one shoulder.
      ""
    );
  const x = dir === "left" ? 85 : 83;
  return (
    scarfTail(
      k,
      "t1",
      `M${x - 4} 127Q${x - 7.6} 138 ${x - 9} 148.4Q${x - 4} 151 ${x + 1.6} 149.4Q${x + 3.4} 138 ${x + 3} 128Z`,
      [
        [x - 0.5, 127],
        [x - 2.4, 138],
        [x - 3.6, 149],
      ],
      5,
    ) +
    scarfTail(
      k,
      "t2",
      `M${x - 1} 127Q${x + 4} 135 ${x + 5} 143.6Q${x + 10} 145 ${x + 14.4} 142.4Q${x + 12.6} 133 ${x + 7} 126Z`,
      [
        [x + 3, 127],
        [x + 7.6, 135],
        [x + 9.8, 143],
      ],
      4.6,
    ) +
    roll +
    k.form(
      `M${x - 6} 124.6Q${x} 121 ${x + 6.6} 124.4Q${x + 8.6} 130 ${x + 5.4} 134Q${x} 136.4 ${x - 5} 133.8Q${x - 8} 130 ${x - 6} 124.6Z`,
      clothFill(k, "knot", CREAM, [x - 6, 124, x + 6, 135]),
      checks(
        [
          [
            [x - 8, 129],
            [x, 131],
            [x + 8, 128.4],
          ],
        ],
        [
          [
            [x - 2, 122],
            [x - 2.6, 135],
          ],
          [
            [x + 3, 122],
            [x + 3, 135],
          ],
        ],
      ),
    )
  );
};

// --------------------------------------------------------------- The sleeves
const SLEEVE: SleeveCut = {
  fabric: BLUE,
  ease: [2.6, 3, 4.6],
  cuff: {
    fabric: fabric("silk", "#24589c", { light: "#7fb7ea" }),
    share: 0.16,
    line: GOLD,
  },
};
const POSE = ARM_POSES.voltkit;
const sleeves = ({ dir, arms }: TailorView): TailoredLayers => {
  if (arms === "raised")
    return dir === "left"
      ? {
          armR: {
            over: (k) => sleeve(k, "up", raisedArm([105, 126], 38), SLEEVE),
          },
        }
      : {
          armR: { over: (k) => sleeve(k, "up", raisedArm([116, 126]), SLEEVE) },
          armL: {
            over: (k) => sleeve(k, "up", raisedArm([84, 126], 0, -1), SLEEVE),
          },
        };
  if (dir === "left")
    return {
      armR: {
        over: (k) =>
          sleeve(k, "near", POSE.side, SLEEVE, { outer: 2, inner: 2 }),
      },
      armL: { over: (k) => sleeve(k, "far", POSE.far, SLEEVE) },
    };
  return {
    armR: { over: (k) => sleeve(k, "r", POSE.front, SLEEVE, { inner: 3 }) },
    armL: {
      over: (k) => sleeve(k, "l", otherArm(POSE.front), SLEEVE, { inner: 3 }),
    },
  };
};

// ------------------------------------------------------------------- Headgear
const mask = (dir: TailorView["dir"]) => (k: Kit) => {
  if (dir === "up")
    return (
      maskBehind(k, [100, 53], 0, 0.86) +
      k.form(
        "M58.6 77Q100 62 141.4 77L142.4 84.4Q100 69.4 57.6 84.4Z",
        k.linear(
          "band",
          [58, 70, 142, 76],
          [
            [0, "#ff6a55"],
            [0.4, RIBBON_RED],
            [1, "#8f1717"],
          ],
        ),
        "",
      ) +
      ribbonBow([100, 74], 1.05)
    );
  if (dir === "left")
    return (
      k.form(
        "M72 58Q104 56 138 82L139 89Q104 64 72 65Z",
        k.linear(
          "band",
          [72, 58, 138, 84],
          [
            [0, "#ff6a55"],
            [0.4, RIBBON_RED],
            [1, "#8f1717"],
          ],
        ),
        "",
      ) + maskAt(k, [76, 56], { turn: -20, narrow: 0.74, size: 0.86 })
    );
  return (
    k.form(
      "M61.6 73.4Q100 55 138.4 73.4L140 80.4Q100 62 60 80.4Z",
      k.linear(
        "band",
        [60, 66, 140, 74],
        [
          [0, "#ff6a55"],
          [0.4, RIBBON_RED],
          [1, "#8f1717"],
        ],
      ),
      "",
    ) + maskAt(k, [100, 55], { size: 0.86 })
  );
};

// ---------------------------------------------------------------- Direction A
const POLE: Record<TailorView["dir"], { lantern: LanternPlace; foot: Pt }> = {
  down: { lantern: { x: 14, y: 76, r: 21, lean: -10 }, foot: [90, 156] },
  left: {
    lantern: { x: 180, y: 50, r: 21, facing: 0.9, lean: 12 },
    foot: [100, 150],
  },
  up: { lantern: { x: 186, y: 76, r: 21, lean: 10 }, foot: [100, 164] },
};
/** The lantern on its rod, slung over the shoulder that the tail leaves free. */
const slung = (dir: TailorView["dir"]) => (k: Kit) => {
  const { lantern, foot } = POLE[dir];
  return (
    bambooRod(foot, [lantern.x, lantern.y], 3.6) +
    starLantern(k, "star", lantern)
  );
};
const legsAt = (side: boolean) => (side ? [88, 112] : [83, 117]);
const trousers = (side: boolean): TailoredLayers => {
  const [left, right] = legsAt(side);
  return { legL: { over: trouser(left) }, legR: { over: trouser(right) } };
};
/** Closer to today's: buttoned shirt, checked scarf, the lantern slung behind. */
export const VOLTKIT_A: TailoredCostume = {
  dress(view) {
    const { dir } = view;
    return {
      ...sleeves(view),
      ...trousers(dir === "left"),
      body:
        dir === "up"
          ? { over: (k) => shirtBack(k) + slung(dir)(k) }
          : { under: slung(dir), over: (k) => shirtFront(k, dir === "left") },
      scarf: { over: (k) => scarf(k, dir) },
      flame: { over: mask(dir) },
    };
  },
};

// ---------------------------------------------------------------- Direction B
const SASH = fabric("silk", "#e0342b", { light: "#ff9d7c", deep: "#7d1226" });
/** The shirt worn open over the belly, its panels swinging out as it dances. */
const OPEN = {
  front: [
    {
      shape:
        "M92 107Q80 111 75 120.6Q70.6 132 68.6 143Q66 154 58.6 162Q68 168.4 80 167.6Q84.6 156 84 144Q84 130 95 116Z",
      span: [66, 122, 90, 134],
      folds: [
        [
          [
            [78, 124],
            [76.6, 142],
            [71, 166],
          ],
          5.4,
          0.6,
        ],
      ],
      rim: [
        [95, 114],
        [85.4, 129],
        [84.2, 146],
        [79.6, 168],
      ],
      foot: [
        [58, 160.4],
        [68, 166.2],
        [81, 165.6],
      ],
    },
    {
      shape:
        "M108 107Q120 111 125 120.6Q129.4 132 131.4 143Q134 154 141.4 162Q132 168.4 120 167.6Q115.4 156 116 144Q116 130 105 116Z",
      span: [112, 122, 138, 134],
      folds: [
        [
          [
            [121, 124],
            [122.6, 142],
            [129, 166],
          ],
          6,
          0.75,
        ],
      ],
      rim: [
        [105, 114],
        [114.6, 129],
        [115.8, 146],
        [120.4, 168],
      ],
      foot: [
        [142, 160.4],
        [132, 166.2],
        [119, 165.6],
      ],
    },
  ],
  side: [
    {
      shape:
        "M88 108Q80 113 77.4 121.6Q73 134 71.6 144Q69.6 154 62 161.4Q68 165.8 74.6 166Q80 154 79.6 142Q80 128 90 117Z",
      span: [70, 122, 86, 132],
      folds: [],
      rim: [
        [90, 115],
        [81.2, 128],
        [80, 144],
        [74, 167],
      ],
      foot: [
        [61, 160],
        [68, 164.4],
        [75, 164.4],
      ],
    },
    {
      shape:
        "M96 107Q92 116 95.6 128Q98 146 94 166.6Q118 170.6 139 161.6Q131 152 128.8 142Q128 130 122.6 120.6Q118.6 112 112 107Z",
      span: [92, 120, 134, 140],
      folds: [
        [
          [
            [112, 126],
            [114, 144],
            [122, 168],
          ],
          8,
          0.66,
        ],
        [
          [
            [103, 136],
            [104, 150],
            [103, 169],
          ],
          5,
          0.5,
        ],
      ],
      rim: [
        [94.4, 112],
        [95.4, 128],
        [97, 146],
        [93.4, 168],
      ],
      foot: [
        [93, 164.4],
        [117, 168],
        [140, 159.6],
      ],
    },
  ],
} as const satisfies Record<string, readonly OpenPanel[]>;
interface OpenPanel {
  shape: string;
  span: readonly [number, number, number, number];
  folds: readonly (readonly [readonly Pt[], number, number])[];
  /** The open edge, faced in gold; and the hem. */
  rim: readonly Pt[];
  foot: readonly Pt[];
}
const openPanel =
  (k: Kit) =>
  ({ shape, span, folds, rim, foot }: OpenPanel, i: number) =>
    k.form(
      shape,
      clothFill(k, `panel${i}`, BLUE, span),
      folds
        .map(([points, width, depth], j) =>
          fold(k, `p${i}${j}`, points, width, BLUE, { depth }),
        )
        .join("") +
        hem(smooth(foot, false), BLUE, GOLD, GOLD_LIT, 1.5) +
        hem(smooth(rim, false), BLUE, GOLD, GOLD_LIT, 1.7) +
        headShade(k, BLUE),
    );
/** A silk sash wound twice round the belly, knotted, its ends flying. */
const sash = (k: Kit, dir: TailorView["dir"]) => {
  const side = dir === "left";
  const wound = side
    ? "M75 141.6Q99 151 128 141Q130 147 128.4 153Q100 163 75.4 153.4Q73.6 147 75 141.6Z"
    : "M71.4 141.6Q100 152 128.6 141.6Q130.8 147 129.4 153Q100 164 70.6 153Q69.2 147 71.4 141.6Z";
  const turns = drape([
    [140, side ? 75 : 71, side ? 128 : 129, 9.6],
    [156, side ? 75 : 70, side ? 128.6 : 130, 10.6],
  ]);
  const band = k.form(
    wound,
    clothFill(k, "sash", SASH, [76, 142, 124, 156]),
    fold(k, "w1", turns.along(145.4), 3.4, SASH, { depth: 0.8 }) +
      fold(k, "w2", turns.along(149.2, -1, 0.5), 3, SASH, { depth: 0.6 }),
  );
  if (dir === "up") return band;
  const x = side ? 84 : 100;
  const end = (name: string, d: string, crease: readonly Pt[], tip: string) =>
    line(tip, GOLD, 1.7) +
    k.form(
      d,
      clothFill(k, name, SASH, [x - 8, 154, x + 10, 160]),
      fold(k, `${name}f`, crease, 3.4, SASH, { depth: 0.75 }),
    );
  return (
    band +
    end(
      "end1",
      `M${x - 3} 153Q${x - 9} 160 ${x - 11.4} 169.4Q${x - 6.4} 171.6 ${x - 1.6} 170.4Q${x} 161 ${x + 2.6} 154Z`,
      [
        [x - 1, 154],
        [x - 5, 162],
        [x - 7, 171],
      ],
      `M${x - 10} 169l-.8 4.6M${x - 7.4} 170l-.6 4.6M${x - 4.8} 170.4l-.3 4.6M${x - 2.4} 170l0 4.6`,
    ) +
    end(
      "end2",
      `M${x} 153Q${x + 6} 158 ${x + 9} 165.6Q${x + 13.4} 166.4 ${x + 17} 163.4Q${x + 13} 155.6 ${x + 5} 151Z`,
      [
        [x + 3, 153],
        [x + 9, 158],
        [x + 13, 165],
      ],
      `M${x + 10} 165.4l1.8 4.2M${x + 12.6} 165.4l2 4.2M${x + 15.2} 164.4l2.4 3.8`,
    ) +
    k.form(
      `M${x - 6} 149Q${x} 145.6 ${x + 6} 149Q${x + 8} 153.6 ${x + 5} 157Q${x} 159.2 ${x - 5} 157Q${x - 8} 153.6 ${x - 6} 149Z`,
      clothFill(k, "knot", SASH, [x - 6, 148, x + 6, 158]),
      fold(
        k,
        "kf",
        [
          [x + 1, 147],
          [x + 2.6, 152],
          [x + 1, 158],
        ],
        3,
        SASH,
      ),
    )
  );
};
/** The fan he cools the lion with: a dried areca sheath, laced round its rim. */
const palmFan = (k: Kit) => {
  const leaf =
    "M0 6Q-19 2 -20.6 -15Q-20 -31 -5 -35Q12 -37 19 -24Q24 -8 12 1Q6 5 0 6Z";
  return (
    line("M0 0L1 14", "#5f3a17", 7) +
    line("M0 0L1 14", "#c98f45", 4) +
    k.form(
      leaf,
      k.linear(
        "fan",
        [-16, -32, 16, 4],
        [
          [0, "#f7dfa6"],
          [0.45, "#e2b566"],
          [1, "#a56c2c"],
        ],
      ),
      line(
        "M0 4Q-12 -10 -14 -26M0 4Q-5 -14 -4 -34M0 4Q4 -14 8 -33M0 4Q10 -8 18 -22",
        "#a56c2c",
        1.2,
        0.6,
      ) +
        line(leaf, "#c23a2a", 5.4) +
        stitches(leaf, "#ffe3a4", 1.5, 2.6),
    )
  );
};
const fanAt = (x: number, y: number, turn: number) => (k: Kit) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})">${palmFan(k)}</g>`;

/**
 * The lantern carried out in front in the arm the tail and the casts leave
 * free: where the paw is, where the star hangs from there, and how far the
 * drawing is turned back on an arm drawn to be raised.
 */
interface Carried {
  paw: Pt;
  star: Pt;
  r: number;
  turn?: number;
  facing?: number;
}
const carried =
  ({ paw, star, r, turn = 0, facing = 1 }: Carried) =>
  (k: Kit) => {
    const [x, y] = star,
      long = Math.hypot(x, y);
    const grip: Pt = [(-x / long) * 12, (-y / long) * 12];
    return `<g transform="translate(${paw[0]} ${paw[1]})${turn ? ` rotate(${turn})` : ""}">${
      bambooRod(grip, star, 4) + starLantern(k, "star", { x, y, r, facing })
    }</g>`;
  };
/** How far a raised arm is turned back (IN_PAWS, raised-arm.ts). */
const RAISED_TURN = 95;
const lanternArm = ({ dir, arms }: TailorView): TailoredLayers => {
  if (dir === "left")
    return {
      armL: {
        under: carried({
          paw: [71, 151],
          star: [-54, -20],
          r: 24,
          facing: 0.92,
        }),
      },
    };
  const way = dir === "up" ? 1 : -1,
    name = dir === "up" ? "armR" : "armL";
  const raised = arms === "raised";
  const paw: Pt = raised ? [100 + way * 16, 151] : [100 + way * 32, 151];
  return {
    [name]: {
      under: carried({
        paw,
        star: [way * 48, -50],
        r: 25,
        turn: raised ? way * RAISED_TURN : 0,
      }),
    },
  };
};
/** Two sets of pieces on the same parts, the first behind. */
const together = (a: TailoredLayers, b: TailoredLayers): TailoredLayers => {
  const both = { ...a };
  for (const [name, layer] of Object.entries(b)) {
    const part = name as keyof TailoredLayers;
    both[part] = { ...a[part], ...layer };
  }
  return both;
};
/** Bolder: ông Địa himself, shirt open, sash flying, the lantern held high. */
export const VOLTKIT_B: TailoredCostume = {
  dress(view) {
    const { dir } = view,
      side = dir === "left";
    return {
      ...together(sleeves(view), lanternArm(view)),
      ...trousers(side),
      body:
        dir === "up"
          ? {
              over: (k) => shirtBack(k, false) + fanAt(107, 146, 14)(k) + sash(k, dir),
            }
          : {
              under: (k) =>
                (side ? fanAt(128, 140, 46)(k) : "") + behindFlap(k, side),
              over: (k) =>
                sash(k, dir) +
                (side ? OPEN.side : OPEN.front).map(openPanel(k)).join(""),
            },
      flame: { over: mask(dir) },
    };
  },
};
