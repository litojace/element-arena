import { mixHex } from "../champion-markings";
import {
  definitions,
  dot,
  flat,
  line,
  path,
  ribbon,
  stone,
  type Pt,
} from "./kit";
import { arm, foot, sided, tailOf, type LimbTones } from "./limbs";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Cindrake, a banked ember. One idea: a dark crust has cooled over a newt of
 * live magma, and the fire shows wherever the crust is cracked. The one open
 * flame is the crest; the tail ends in cold, blunt crust.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
const BLUSH = "#ff5a4a";

function tonesOf({ palette: p }: RedesignContext) {
  const shade = mixHex(p.mid, p.dark, 0.38);
  return {
    p,
    lit: mixHex(p.light, p.mid, 0.3),
    shade,
    hot: mixHex(p.glow, "#ffffff", 0.35),
    crust: mixHex(p.dark, p.mid, 0.06),
    crustLit: mixHex(p.dark, p.light, 0.26),
    limb: {
      top: mixHex(p.light, p.mid, 0.6),
      base: p.mid,
      shade,
      ink: p.dark,
    } satisfies LimbTones,
  };
}
const hide = (k: Kit, t: Tones, name: string, y0: number, y1: number) =>
  k.linear(
    name,
    [88, y0, 110, y1],
    [
      [0, t.lit],
      [0.4, t.p.mid],
      [1, t.shade],
    ],
  );
/**
 * Plates of crust lying on live magma: the seam is the hot bed the plates
 * leave bare, brightest right beside them.
 */
function plates(t: Tones, list: readonly (readonly Pt[])[]) {
  const shapes = list.map((points) => stone(points, 4));
  return (
    shapes.map((d) => line(d, t.p.glow, 5, 0.9)).join("") +
    shapes.map((d) => flat(d, t.crust)).join("") +
    // The light catches each plate's upper left.
    list
      .map(([a, b, c]) =>
        line(
          `M${a[0] * 0.8 + c[0] * 0.2} ${a[1] * 0.8 + c[1] * 0.2 + 1}L${b[0] * 0.8 + c[0] * 0.2} ${b[1] * 0.8 + c[1] * 0.2 + 1}`,
          t.crustLit,
          3,
          0.7,
        ),
      )
      .join("")
  );
}

// ---------------------------------------------------------------------- Crest
/** One flame leaning back on the crown, its root in a bed of embers. */
function crest(k: Kit, t: Tones, lean: number) {
  const X = (x: number, y: number) =>
    `${(x + (lean * (62 - y)) / 50).toFixed(1)} ${y}`;
  const edge = `M${X(82, 62)}Q${X(72, 48)} ${X(80, 32)}Q${X(84, 40)} ${X(89, 40)}Q${X(86, 18)} ${X(104, 2)}Q${X(104, 18)} ${X(113, 26)}Q${X(117, 24)} ${X(118, 18)}Q${X(130, 40)} ${X(119, 62)}`;
  return k.form(
    `${edge}Q${X(100, 73)} ${X(82, 62)}Z`,
    k.linear(
      "crest",
      [100, 4, 100, 64],
      [
        [0, mixHex(t.p.mid, t.p.glow, 0.25)],
        [0.55, t.p.glow],
        [1, t.hot],
      ],
    ),
    flat(
      `M${X(90, 74)}Q${X(84, 50)} ${X(94, 40)}Q${X(96, 46)} ${X(99, 46)}Q${X(98, 34)} ${X(105, 26)}Q${X(112, 42)} ${X(112, 74)}Z`,
      "#fff6d0",
      0.85,
    ),
    { outline: edge },
  );
}
/**
 * A horn of hard crust, ridged at its root and drawn out to a point, swept
 * back from the temple. One low pair: a fan of three is Tidefin's.
 */
function horn(
  k: Kit,
  t: Tones,
  spine: readonly (readonly [number, number, number])[],
  out = 1,
) {
  const at = sided(out);
  const [[ax, ay], [bx, by]] = spine;
  const ridge = (along: number, half: number) => {
    const x = ax + (bx - ax) * along,
      y = ay + (by - ay) * along,
      len = Math.hypot(bx - ax, by - ay);
    const nx = (-(by - ay) / len) * half,
      ny = ((bx - ax) / len) * half;
    return `M${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)}L${(x - nx).toFixed(1)} ${(y - ny).toFixed(1)}`;
  };
  return k.form(
    at(ribbon(spine)),
    t.crust,
    line(at(ridge(0.35, 12)), t.p.glow, 3) +
      line(at(ridge(0.8, 12) + ridge(1.2, 12)), t.crustLit, 2.2, 0.75),
  );
}
const HORN_FRONT = [
  [131, 73, 8.4],
  [142, 69.5, 6.8],
  [151.5, 62, 4.4],
  [156.5, 50, 0.8],
] as const;
/** From the side it runs back over the neck and tips up. */
const HORN_SIDE = [
  [113, 68, 8.6],
  [128, 65, 7.2],
  [142, 60.5, 4.8],
  [154, 50, 0.8],
] as const;
/** The brow: two plates of crust that come down hard toward the nose. */
const brow = (t: Tones, out: number, dx = 0) => {
  const at = sided(out);
  return (
    path(
      at(
        `M${112 + dx} 86.5Q${114 + dx} 80.5 ${122 + dx} 78L${138 + dx} 73.5Q${141.5 + dx} 75 ${139 + dx} 78.5L${124 + dx} 82.5Z`,
      ),
      t.crust,
      ' stroke-width="1.6"',
    ) + line(at(`M${120 + dx} 80.2L${135 + dx} 75.8`), t.crustLit, 1.5, 0.6)
  );
};

// ----------------------------------------------------------------------- Head
/** A newt's head: far wider than tall, flat on top, all mouth. */
const HEAD =
  "M100 55Q124 55 139 65Q155 77 156 95Q155 109 138 116Q120 123 100 123Q80 123 62 116Q45 109 44 95Q45 77 61 65Q76 55 100 55Z";
const headFront = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    hide(k, t, "head", 56, 126),
    flat("M44 104Q100 132 156 104V128H44Z", t.shade, 0.4) +
      flat(
        "M56 104Q100 122 144 104Q136 124 100 124Q64 124 56 104Z",
        t.lit,
        0.9,
      ) +
      plates(t, [
        [
          [84, 48],
          [116, 48],
          [118, 68],
          [109, 78],
          [100, 86],
          [91, 78],
          [82, 68],
        ],
        [
          [124, 48],
          [146, 58],
          [156, 76],
          [148, 80],
          [140, 73],
          [123, 72],
        ],
        [
          [54, 58],
          [76, 48],
          [77, 72],
          [60, 73],
          [52, 80],
          [44, 76],
        ],
      ]) +
      dot(58, 108, 7, 4.4, BLUSH, 0.55) +
      dot(142, 108, 7, 4.4, BLUSH, 0.55),
  ) +
  line("M80 108.5Q90 114.5 101 113.4Q113 112.6 122 106", t.p.dark, 2.2) +
  path("M86 111.8L88.6 117L91.4 113.4Z", "#ffffff", ' stroke-width="1"') +
  line("M95 102.5h.1M105 102.5h.1", t.p.dark, 2.4, 0.8);
const headSide = (k: Kit, t: Tones) =>
  k.form(
    "M131 88Q131 64 110 57Q92 53 76 62Q58 72 48 88Q41 98 47 107Q56 119 80 122Q108 125 122 115Q131 106 131 88Z",
    hide(k, t, "head", 56, 126),
    flat("M44 106Q90 130 132 102V128H44Z", t.shade, 0.4) +
      flat("M44 104Q70 118 104 110Q96 126 70 124Q48 118 44 104Z", t.lit, 0.9) +
      plates(t, [
        [
          [70, 54],
          [96, 48],
          [98, 70],
          [84, 78],
          [68, 78],
          [58, 74],
        ],
        [
          [104, 48],
          [136, 62],
          [138, 84],
          [124, 88],
          [116, 76],
          [105, 71],
        ],
      ]) +
      dot(102, 109, 7.5, 4.6, BLUSH, 0.55),
  ) +
  line("M48 105Q62 113.5 80 111Q86 110 90 106", t.p.dark, 2.2) +
  path("M60 110.4L62.6 115.4L65.2 111.6Z", "#ffffff", ' stroke-width="1"') +
  line("M50 94.5h.1", t.p.dark, 2.6, 0.8);
const headBack = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    hide(k, t, "head", 56, 126),
    plates(t, [
      [
        [84, 48],
        [116, 48],
        [119, 74],
        [100, 84],
        [81, 74],
      ],
      [
        [124, 48],
        [150, 62],
        [160, 90],
        [140, 94],
        [126, 76],
      ],
      [
        [50, 62],
        [76, 48],
        [74, 76],
        [60, 94],
        [40, 90],
      ],
      [
        [78, 82],
        [98, 91],
        [97, 126],
        [66, 118],
        [66, 98],
      ],
      [
        [102, 91],
        [122, 82],
        [134, 98],
        [134, 118],
        [103, 126],
      ],
    ]),
  );

// ----------------------------------------------------------------------- Body
/**
 * A thick swimmer's tail. Its far end has gone cold: one lump of crust, split
 * by cracks that branch. Never bands: a ringed tail is Coilemur's.
 */
const tail = (
  k: Kit,
  t: Tones,
  spine: readonly (readonly [number, number, number])[],
  { back = false } = {},
) =>
  tailOf(
    k,
    spine,
    // From behind it starts as the crust it grows out of, so no seam shows.
    back
      ? k.linear(
          "tail",
          [116, 166, 130, 170],
          [
            [0, t.crust],
            [0.6, t.crust],
            [1, mixHex(t.p.mid, t.shade, 0.8)],
          ],
        )
      : hide(k, t, "tail", 110, 176),
    line(COLD_EDGE, t.p.glow, 5, 0.9) +
      flat(`${COLD_EDGE}L140 104H192V190Z`, t.crust) +
      line("M156 122L162 131L158 140", t.p.glow, 2.6) +
      line("M162 131L172 134M166 157L159 151L164 144", t.p.glow, 2) +
      line("M170 128Q175 136 174 146", t.crustLit, 2.6, 0.6) +
      (back ? plates(t, [TAIL_ROOT]) : ""),
    back ? t.crust : undefined,
  );
/** Where the live hide goes under the crust: a broken edge, not a ring. */
const COLD_EDGE = "M147 186L150 171L143 165L152 158L149 149L158 146L146 138";
/** The plate that lies over the root of the tail, seen from behind. */
const TAIL_ROOT: readonly Pt[] = [
  [88, 142],
  [118, 142],
  [126, 160],
  [120, 188],
  [90, 182],
];
/** The furnace: magma seen through the thin skin of the belly. */
const belly = (k: Kit, t: Tones, x: number, rx: number) =>
  dot(
    x,
    144,
    rx,
    21,
    k.radial(
      "belly",
      [x, 152, 26],
      [
        [0, t.hot],
        [0.5, mixHex(t.p.glow, t.p.light, 0.3)],
        [1, t.lit],
      ],
    ),
  ) +
  line(
    `M${x - rx * 0.8} 142Q${x} 148 ${x + rx * 0.8} 142M${x - rx * 0.8} 156Q${x} 162 ${x + rx * 0.8} 156`,
    t.p.mid,
    2,
    0.7,
  );
const BODY =
  "M74 115Q100 106 126 115Q137 132 134 150Q131 164 118 167H82Q69 164 66 150Q63 132 74 115Z";

export const cindrakeRedesign: Redesign = {
  palette: {
    light: "#ffd7a8",
    mid: "#ff6f42",
    dark: "#4d2017",
    glow: "#ffcb3d",
    accent: "#4a231d",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: tail(k, t, [
          [108, 150, 14],
          [126, 166, 12],
          [146, 170, 10],
          [163, 160, 9],
          [170, 142, 9],
          [166, 126, 8],
        ]),
        armL: arm(
          k,
          t.limb,
          "armL",
          "M88 120Q80 136 68 142Q62 147 66 153Q73 157 80 151Q90 144 96 132",
        ),
        legL: foot(k, t.limb, 86, 16, 3),
        legR: foot(k, t.limb, 115, 16, 3),
        body: k.form(
          "M80 116Q102 106 122 115Q137 129 135 149Q131 164 116 167H86Q71 162 69 146Q69 128 80 116Z",
          hide(k, t, "body", 110, 176),
          belly(k, t, 78, 17) +
            plates(t, [
              [
                [112, 104],
                [136, 108],
                [142, 132],
                [124, 134],
                [114, 122],
              ],
              [
                [125, 140],
                [142, 138],
                [142, 170],
                [128, 164],
              ],
            ]) +
            flat("M66 106H124V120Q96 134 66 122Z", t.shade, 0.4),
        ),
        armR: arm(
          k,
          t.limb,
          "armR",
          "M98 122Q96 138 84 146Q78 152 83 158Q91 162 99 155Q110 146 113 130",
        ),
        flame: crest(k, t, 16),
        earFar: horn(
          k,
          t,
          HORN_SIDE.map(([x, y, half]) => [x - 7, y - 3, half * 0.9]),
        ),
        ears: horn(k, t, HORN_SIDE),
        head: headSide(k, t),
        eyes: eye(82, ctx.palette.glow, 9, 10.4) + brow(t, 1, -43),
      };
    } else {
      const back = dir === "up";
      const stub = (out: number) =>
        arm(
          k,
          t.limb,
          `arm${out}`,
          sided(out)(
            back
              ? "M126 118Q146 124 148 142Q147 154 138 155Q129 153 128 142"
              : "M126 117Q146 124 145 142Q141 155 128 155Q118 153 120 146Q126 142 126 134",
          ),
        );
      layers = {
        tail: tail(
          k,
          t,
          [
            [107, 161, 9],
            [128, 170, 10.5],
            [150, 168, 9.5],
            [165, 156, 9],
            [169, 139, 8.6],
            [164, 124, 7.6],
          ],
          { back },
        ),
        legL: foot(k, t.limb, 81, 17, 3),
        legR: foot(k, t.limb, 119, 17, 3),
        armL: stub(-1),
        armR: stub(1),
        body: k.form(
          BODY,
          hide(k, t, "body", 110, 176),
          back
            ? plates(t, [
                [
                  [84, 104],
                  [116, 104],
                  [120, 128],
                  [100, 138],
                  [80, 128],
                ],
                [
                  [76, 134],
                  [97, 144],
                  [97, 168],
                  [78, 172],
                  [68, 154],
                ],
                [
                  [103, 144],
                  [124, 134],
                  [132, 154],
                  [122, 172],
                  [103, 168],
                ],
              ])
            : belly(k, t, 100, 22) +
                flat("M66 106H134V121Q100 136 66 121Z", t.shade, 0.4),
        ),
        flame: crest(k, t, 6),
        earFar: horn(k, t, HORN_FRONT, -1) + horn(k, t, HORN_FRONT, 1),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back
          ? ""
          : eye(74, ctx.palette.glow, 9, 10.4) +
            eye(126, ctx.palette.glow, 9, 10.4) +
            brow(t, -1) +
            brow(t, 1),
      };
    }
    return { layers, defs: k.take() };
  },
};
