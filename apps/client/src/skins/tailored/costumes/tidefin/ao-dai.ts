import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { TODAY_FIGURE } from "../../../../champion-redesign/plush/soft";
import { drape, sewn, type Drape } from "../../drape";
import { openShoulders, shoulderCloth } from "../../bodice";
import { clothFill, fabric, type Fabric } from "../../fabric";
import { fading, fold, headShade, hem, seam } from "../../folds";
import { lit } from "../../glow";
import { lotusThread } from "../../props/lotus";
import type { Kit, Piece, TailorView } from "../../types";

/**
 * The áo dài: a stand collar, raglan sleeves whose seams run from the collar
 * to the armpit, a row of small buttons along the one on the wearer's right,
 * a fitted waist, and below it two long panels, front and back, slit from the
 * waist so that the wide silk trousers show between them at each side.
 */
/** Tidefin's outline in this skin. */
export const INK = "#4a1430";
export const BLUE = fabric("silk", "#2f7fb8", {
    light: "#9fdcf5",
    deep: "#163a78",
  }),
  /** The same silk with the light off it. */
  FAR = { ...BLUE, light: BLUE.base },
  VIOLET = fabric("silk", "#9a57b8", { light: "#ecc9fa", deep: "#4a1f6e" }),
  PEARL = fabric("silk", "#f6ecd8", { light: "#ffffff", deep: "#a98fae" });
export const GOLD = "#f2c14e",
  GOLD_LIT = "#fff0b0",
  GOLD_DEEP = "#8f5b14";

type Rows = Parameters<typeof drape>[0];
interface PanelCut {
  shape: string;
  /** Where the cloth lies, for what is embroidered on it. */
  on: Drape;
  /** Its foot, from its left corner to its right one. */
  foot: readonly Pt[];
  /** The slit edges, from the waist down. */
  slits: readonly (readonly Pt[])[];
  folds: readonly (readonly [readonly Pt[], number, number])[];
  /** How far round each side the embroidery reaches. */
  reach: readonly [number, number];
}
export interface DressCut {
  front: PanelCut;
  /** In profile the slit parts the two panels: the front one, then the back one. */
  side: readonly [PanelCut, PanelCut];
  back: PanelCut;
  /** The back panel, where it is seen past the front one. */
  behind: PanelCut;
}
const bodice = (rows: Rows) => drape(rows);

/** Closer to today's: a slim dress that falls straight and lifts at one corner. */
export const SLIM: DressCut = {
  front: {
    shape:
      "M82 106Q78 112 75.6 120.6Q72.4 131 74.4 140.6Q75.6 146 74.4 150Q76.6 160 71 170.4Q95 176.6 119.4 171.6Q124.4 160 125.6 150Q124.6 146 125.6 140.6Q127.6 131 124.4 120.6Q122 112 118 106Z",
    on: bodice([
      [112, 80, 120, 4],
      [124, 74.6, 125.4, 5],
      [141, 74.4, 125.6, 5],
      [156, 75, 125, 5],
      [171, 70.6, 119.8, 5],
    ]),
    foot: [
      [70, 170],
      [82, 173.4],
      [100, 174.4],
      [120, 171.2],
    ],
    slits: [
      [
        [74.4, 146],
        [75.6, 158],
        [70.6, 171],
      ],
      [
        [125.6, 146],
        [124.6, 158],
        [119.4, 172],
      ],
    ],
    folds: [
      [
        [
          [78, 128],
          [84, 141],
          [80, 158],
          [79, 173],
        ],
        7,
        0.62,
      ],
      [
        [
          [120, 126],
          [114.6, 141],
          [114, 158],
          [108, 174],
        ],
        8,
        0.7,
      ],
      [
        [
          [97, 145],
          [96, 158],
          [92, 175],
        ],
        -5,
        0.42,
      ],
    ],
    reach: [-0.8, 0.8],
  },
  side: [
    {
      shape:
        "M90 108Q81 112 77.4 121.6Q74.4 131 76 140.6Q76.4 152 66 168.6Q79 174.6 93.6 172.4Q100 160 102.4 146L106 128L104 108Z",
      on: bodice([
        [112, 82, 117, 4],
        [124, 76.4, 124, 5],
        [141, 75.6, 128, 5],
        [156, 72, 108, 4],
        [170, 65.6, 95, 4],
      ]),
      foot: [
        [65, 168.4],
        [78, 172.6],
        [94, 172],
      ],
      slits: [
        [
          [102.4, 145],
          [99.6, 160],
          [93.4, 173],
        ],
      ],
      folds: [
        [
          [
            [84, 130],
            [84.6, 146],
            [79, 172],
          ],
          6,
          0.5,
        ],
        [
          [
            [95, 142],
            [92, 156],
            [86, 174],
          ],
          5,
          0.5,
        ],
      ],
      reach: [-0.74, 0.74],
    },
    {
      shape:
        "M100 108L99 128L102 146Q107 160 114 172.6Q128 174.6 140 168.4Q130.6 154 128 140.6Q128 130 122.6 120.6Q118.6 112 112 108Z",
      on: bodice([
        [112, 82, 117, 4],
        [124, 76.4, 124, 5],
        [141, 75.6, 128, 5],
        [156, 104, 133, 4],
        [170, 112, 140.6, 4],
      ]),
      foot: [
        [113, 172],
        [127, 173],
        [141, 168],
      ],
      slits: [
        [
          [102, 145],
          [106.6, 160],
          [114, 173],
        ],
      ],
      folds: [
        [
          [
            [118, 128],
            [116, 144],
            [126, 173],
          ],
          8,
          0.7,
        ],
        [
          [
            [108, 142],
            [111, 156],
            [119, 174],
          ],
          5,
          0.46,
        ],
      ],
      reach: [-0.72, 0.72],
    },
  ],
  back: {
    shape:
      "M82 106Q78 112 75.6 120.6Q72.4 131 74.4 140.6Q75.6 146 74.4 150Q75 160 74 171Q100 177.4 126.6 171Q125 160 125.6 150Q124.6 146 125.6 140.6Q127.6 131 124.4 120.6Q122 112 118 106Z",
    on: bodice([
      [112, 80, 120, 4],
      [124, 74.6, 125.4, 5],
      [141, 74.4, 125.6, 5],
      [156, 74.6, 125.4, 5],
      [171, 73.4, 126.6, 5.4],
    ]),
    foot: [
      [73, 170.6],
      [87, 174],
      [100, 175],
      [113, 174],
      [127.4, 170.6],
    ],
    slits: [
      [
        [74.4, 146],
        [74.6, 158],
        [73.6, 172],
      ],
      [
        [125.6, 146],
        [125.4, 158],
        [126.6, 172],
      ],
    ],
    folds: [
      [
        [
          [80, 128],
          [86, 141],
          [84, 158],
          [84, 174],
        ],
        7,
        0.6,
      ],
      [
        [
          [120, 128],
          [114, 141],
          [116, 158],
          [117, 174],
        ],
        8,
        0.7,
      ],
      [
        [
          [100, 140],
          [100, 157],
          [99, 175],
        ],
        -4,
        0.4,
      ],
    ],
    reach: [-0.84, 0.84],
  },
  behind: {
    shape:
      "M76 144Q72 158 64.6 167.6Q82 172 100 172Q120 172 133.6 168.6Q127.6 158 124 144Z",
    on: bodice([
      [144, 76, 124, 4],
      [158, 71, 128, 4],
      [168, 64.6, 133.6, 4],
    ]),
    foot: [
      [64, 167.4],
      [82, 170.6],
      [100, 171.4],
      [118, 170.8],
      [134, 168],
    ],
    slits: [],
    folds: [],
    reach: [-0.9, 0.9],
  },
};

/** Bolder: long, full panels that a river wind carries like a tail fin. */
export const FLOWING: DressCut = {
  front: {
    shape:
      "M82 106Q78 112 75.6 120.6Q72.4 131 74.4 140.6Q73 152 64 160Q58 165 50.6 166.6Q62 176.4 78 173.6Q94 178.4 111.6 172.8Q121.4 160 125.6 146Q124.6 144 125.6 140.6Q127.6 131 124.4 120.6Q122 112 118 106Z",
    on: bodice([
      [112, 80, 120, 4],
      [124, 74.6, 125.4, 5],
      [141, 74.4, 125.6, 5],
      [152, 71, 123.6, 5],
      [162, 61, 118.6, 5],
      [170, 52, 113, 5],
    ]),
    foot: [
      [49, 166],
      [62, 172.6],
      [78, 172.2],
      [94, 175],
      [112.4, 171.6],
    ],
    slits: [
      [
        [74.4, 146],
        [66, 158.6],
        [51, 167],
      ],
      [
        [125.6, 146],
        [120.4, 160],
        [111, 174],
      ],
    ],
    folds: [
      [
        [
          [79, 128],
          [82, 144],
          [72, 160],
          [60, 171],
        ],
        7,
        0.62,
      ],
      [
        [
          [90, 146],
          [85, 160],
          [78, 174],
        ],
        6,
        0.6,
      ],
      [
        [
          [118, 128],
          [113, 144],
          [107, 160],
          [98, 176],
        ],
        8,
        0.7,
      ],
    ],
    reach: [-0.8, 0.84],
  },
  side: [
    {
      shape:
        "M88 106Q81 112 77.4 121.6Q74.4 131 76 140.6Q74 152 63 158.6Q55 163 45.6 162.4Q55 174.6 70.6 172.6Q80 176 90 171.6Q99 160 102.4 146L106 128L104 106Z",
      on: bodice([
        [112, 82, 117, 4],
        [124, 76.4, 124, 5],
        [141, 75.6, 128, 5],
        [152, 70, 104, 4],
        [160, 60, 99, 5],
        [169, 47, 92, 6],
      ]),
      foot: [
        [44, 162],
        [56, 170.4],
        [70.6, 171],
        [80, 173.4],
        [91, 170.6],
      ],
      slits: [
        [
          [102.4, 145],
          [98.4, 160],
          [89.6, 173],
        ],
      ],
      folds: [
        [
          [
            [83, 130],
            [82, 148],
            [69, 162],
            [56, 170],
          ],
          6,
          0.6,
        ],
        [
          [
            [94, 142],
            [89, 158],
            [78, 174],
          ],
          6,
          0.6,
        ],
      ],
      reach: [-0.74, 0.8],
    },
    {
      shape:
        "M100 106L99 128L102 146Q108 160 119 172Q129 176 139 171.4Q152 171.6 161 160Q147 160.6 138.6 153Q130.6 147 128 140.6Q128 130 122.6 120.6Q119.6 112 114 106Z",
      on: bodice([
        [112, 82, 117, 4],
        [124, 76.4, 124, 5],
        [141, 75.6, 128, 5],
        [152, 105, 137, 4],
        [160, 109, 150, 5],
        [169, 117, 158, 5],
      ]),
      foot: [
        [118, 171],
        [129, 173.6],
        [139, 170],
        [151, 168.6],
        [162, 160],
      ],
      slits: [
        [
          [102, 145],
          [108.4, 160],
          [119, 173],
        ],
      ],
      folds: [
        [
          [
            [119, 128],
            [119, 146],
            [132, 160],
            [148, 169],
          ],
          8,
          0.7,
        ],
        [
          [
            [108, 142],
            [113, 158],
            [128, 174],
          ],
          5,
          0.5,
        ],
      ],
      reach: [-0.72, 0.72],
    },
  ],
  back: {
    shape:
      "M82 106Q78 112 75.6 120.6Q72.4 131 74.4 140.6Q74 154 77 172Q92 179 109 173.6Q124 177.6 136 171.6Q146 170.6 151 162.6Q138 162 131.6 154Q126.6 148 125.6 140.6Q127.6 131 124.4 120.6Q122 112 118 106Z",
    on: bodice([
      [112, 80, 120, 4],
      [124, 74.6, 125.4, 5],
      [141, 74.4, 125.6, 5],
      [152, 75, 130, 5],
      [162, 75.6, 142, 5],
      [170, 76, 149, 4],
    ]),
    foot: [
      [76, 171],
      [92, 176],
      [109, 172],
      [124, 174.6],
      [137, 169.4],
      [152, 162.4],
    ],
    slits: [
      [
        [74.4, 146],
        [74.6, 158],
        [76.6, 173],
      ],
      [
        [125.6, 142],
        [133, 156],
        [152, 163],
      ],
    ],
    folds: [
      [
        [
          [80, 128],
          [86, 143],
          [86, 158],
          [92, 176],
        ],
        7,
        0.6,
      ],
      [
        [
          [100, 142],
          [102, 158],
          [109, 174],
        ],
        6,
        0.5,
      ],
      [
        [
          [119, 128],
          [114, 143],
          [122, 158],
          [137, 172],
        ],
        8,
        0.72,
      ],
    ],
    reach: [-0.84, 0.84],
  },
  behind: {
    shape:
      "M100 142Q118 146 126 144Q131 156 140 160.6Q146 164 153 163Q146 172.6 134 170.8Q122 175 108 172Z",
    on: bodice([
      [144, 98, 126, 2],
      [156, 100, 135, 3],
      [163, 100, 153, 5],
      [170, 100, 147, 4],
    ]),
    foot: [
      [154, 162.6],
      [145, 169.4],
      [134, 169.6],
      [122, 172.4],
      [107, 171],
    ],
    slits: [
      [
        [126, 142],
        [131, 154],
        [140, 160.4],
        [154, 163],
      ],
    ],
    folds: [
      [
        [
          [124, 146],
          [129, 159],
          [138, 171],
        ],
        6,
        0.6,
      ],
    ],
    reach: [-0.5, 0.86],
  },
};

// -------------------------------------------------------------- Embroidery
/**
 * Rows of fish scales in gold thread, climbing from the foot and thinning out.
 * In the light every other row, in the paler thread, shimmers like a river.
 */
export const scales = (
  { on, reach: [from, to] }: PanelCut,
  foot: number,
  { rows = 5, wide = 7.4, shaded = false } = {},
) =>
  Array.from({ length: rows }, (_, row) => {
    const v = foot - row * 3.9;
    const { x: left } = on.spot(-0.98, v),
      { x: right } = on.spot(0.98, v),
      step = (wide * 4) / (Math.PI * (right - left));
    const count = Math.floor((to - from) / step);
    const arcs = Array.from({ length: count }, (_, i) => {
      const u = from + (i + (row % 2 ? 1 : 0.5)) * step;
      if (u > to) return "";
      const w = wide / 2;
      return smooth(
        on.onto(
          [
            [-w, -2.6],
            [-w * 0.72, 1],
            [0, 2.4],
            [w * 0.72, 1],
            [w, -2.6],
          ],
          u,
          v,
        ),
        false,
      );
    }).join("");
    const strength = +(1 - row * 0.17).toFixed(2);
    const thread = line(arcs, row % 2 ? GOLD : GOLD_LIT, 1.2, strength);
    return (
      line(arcs, GOLD_DEEP, 2.2, +(strength * 0.4).toFixed(2)) +
      (shaded || row % 2 ? thread : lit(thread, GOLD_LIT, "chase"))
    );
  }).join("");
/** Small pearl buttons down the seam that closes the dress. */
const buttons = (places: readonly Pt[]) =>
  places
    .map(
      ([x, y]) =>
        dot(x + 0.5, y + 0.8, 1.7, 1.7, BLUE.deep, 0.8) +
        dot(x, y, 1.6, 1.6, GOLD) +
        dot(x - 0.4, y - 0.5, 0.6, 0.6, "#ffffff", 0.95),
    )
    .join("");
/** The collar: a stiff band that stands round the neck, piped in gold. */
export const standCollar = (k: Kit, side: boolean, cloth: Fabric) => {
  const [l, r] = side ? [83, 113] : [86, 114];
  const d = `M${l} 111Q${(l + r) / 2} 119 ${r} 111L${r + 1.4} 118Q${(l + r) / 2} 127 ${l - 1.4} 118Z`;
  return k.form(
    d,
    clothFill(k, "collar", cloth, [l, 114, r, 120]),
    line(`M${l - 1.4} 117.6Q${(l + r) / 2} 126.4 ${r + 1.4} 117.6`, GOLD, 3),
  );
};

export const panel = (
  k: Kit,
  name: string,
  { shape, foot, slits, folds }: PanelCut,
  cloth: Fabric,
  span: readonly [number, number, number, number],
  worn: string,
  /** The rest of its outline, where one edge runs on under another piece. */
  outline = shape,
) =>
  k.form(
    shape,
    clothFill(k, `${name}silk`, cloth, span),
    folds
      .map(([points, width, depth], i) =>
        fold(k, `${name}${i}`, points, width, cloth, { depth }),
      )
      .join("") +
      worn +
      slits
        .map((slit) => hem(smooth(slit, false), cloth, GOLD, GOLD_LIT, 1.1))
        .join("") +
      hem(smooth(foot, false), cloth, GOLD, GOLD_LIT, 1.6),
    { outline },
  );

/** The seam from the collar to the wearer's right armpit, and its buttons. */
const closing = () => {
  const run: Pt[] = [
    [97.6, 120],
    [90, 130],
    [81, 142],
  ];
  return (
    seam(run, BLUE, 1.4) +
    buttons([
      [94.6, 124.6],
      [90, 130.6],
      [85.4, 136.6],
    ])
  );
};

export interface DressStyle {
  cut: DressCut;
  /** What is worn over a panel, inside its edge (in profile the back one is 1). */
  worn?: (panel: number) => string;
  rows?: number;
  /** How far down the back the embroidered lotus sits; null for none. */
  flowerAt?: number | null;
}
/** The dress in one view: on the body, over the trousers. */
export const dress =
  (
    dir: TailorView["dir"],
    { cut, worn, rows = 5, flowerAt = 131 }: DressStyle,
  ): Piece =>
  (k) => {
    if (dir === "left") {
      const [front, back] = cut.side;
      return (
        panel(
          k,
          "b",
          back,
          BLUE,
          [98, 120, 136, 146],
          scales(back, 166, { rows }) +
            (worn?.(1) ?? "") +
            fading(
              k,
              "far",
              [
                [126, 112],
                [131, 142],
                [142, 170],
              ],
              -9,
              BLUE.deep,
              0.55,
              true,
            ) +
            headShade(k, BLUE),
        ) +
        panel(
          k,
          "f",
          front,
          BLUE,
          [70, 122, 108, 140],
          scales(front, 166, { rows }) + (worn?.(0) ?? "") + headShade(k, BLUE),
          front.shape.replace(/L106 128L104 108Z$/, ""),
        ) +
        standCollar(k, true, BLUE)
      );
    }
    const back = dir === "up",
      cloth = back ? cut.back : cut.front,
      { outline, ends } = openShoulders(cloth.shape, INK);
    return (
      panel(
        k,
        "f",
        cloth,
        BLUE,
        [72, 120, 128, 146],
        fading(
          k,
          "far",
          [
            [128, 112],
            [127, 142],
            [128, 172],
          ],
          -11,
          BLUE.deep,
          0.5,
          true,
        ) +
          shoulderCloth(k, BLUE) +
          scales(cloth, 166.6, { rows }) +
          (back
            ? seam(cloth.on.down(0, 118, 141), BLUE, 1.2) +
              (flowerAt === null
                ? ""
                : sewn(lotusThread(), cloth.on.spot(0, flowerAt), 1.15))
            : closing()) +
          (worn?.(0) ?? "") +
          headShade(k, BLUE),
        outline,
      ) +
      ends +
      standCollar(k, false, BLUE)
    );
  };
/** The back panel, seen past the front one: as richly sewn, and in its shade. */
export const panelBehind =
  (cut: PanelCut): Piece =>
  (k) =>
    panel(
      k,
      "far",
      cut,
      FAR,
      [64, 150, 134, 166],
      scales(cut, 163.4, { rows: 4, shaded: true }) +
        flat(cut.shape, BLUE.deep, 0.2),
    );
/**
 * What the slits and the fitted waist leave of the body, on the body's own
 * shape: the dress's sides, turned away, and the trousers' seat below them.
 */
export const underDress =
  (side: boolean): Piece =>
  (k) =>
    k.form(
      TODAY_FIGURE.body[side ? "side" : "front"],
      BLUE.deep,
      path(
        "M60 147H140V172H60Z",
        clothFill(k, "seat", PEARL, [68, 150, 132, 162]),
        ' stroke="none"',
      ) +
        fading(
          k,
          "seatshade",
          [
            [60, 146],
            [100, 146],
            [140, 146],
          ],
          -14,
          PEARL.deep,
          0.75,
          true,
        ),
      { outline: "" },
    );
/** One leg of the wide silk trousers. */
export const trouser =
  (x: number, half = 17.4): Piece =>
  (k) =>
    k.form(
      `M${x - half + 3} 142H${x + half - 3}Q${x + half} 158 ${x + half} 171.4Q${x} 175.6 ${x - half} 171.4Q${x - half} 158 ${x - half + 3} 142Z`,
      clothFill(k, "leg", PEARL, [x - half, 158, x + half, 166]),
      fold(
        k,
        "c1",
        [
          [x - half * 0.55, 144],
          [x - half * 0.5, 158],
          [x - half * 0.7, 174],
        ],
        4,
        PEARL,
        { depth: 0.55 },
      ) +
        fold(
          k,
          "c2",
          [
            [x + half * 0.5, 144],
            [x + half * 0.45, 158],
            [x + half * 0.62, 174],
          ],
          5,
          PEARL,
          { depth: 0.6 },
        ) +
        line(`M${x - half} 169Q${x} 173.4 ${x + half} 169`, PEARL.deep, 1, 0.6),
    );
