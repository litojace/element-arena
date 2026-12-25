import { CHAMPION_OUTLINE } from "../../../../art-outline";
import {
  flat,
  group,
  line,
  path,
  smooth,
  taper,
  type Pt,
} from "../../../../champion-redesign/kit";
import { spiral } from "../../../../champion-redesign/plush/materials";
import { bodice } from "../../bodice";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fading, fold, headShade, seam } from "../../folds";
import { pleated } from "../../pleats";
import { coin } from "../../props/silver";
import type { Kit, Piece, TailorView } from "../../types";

/**
 * The dress of the Black H'Mông of Sa Pa: hemp dyed over and over in indigo
 * and rubbed with wax and stone until it shines; a jacket whose front edges
 * and collar are faced in cross-stitch over a breast cloth; an embroidered
 * belt; and a skirt in hundreds of pleats, drawn in batik and edged in red.
 */
export const HEMP = fabric("hemp", "#2a3a6e", {
  light: "#7f9be0",
  deep: "#101638",
});
export const STITCH = {
  red: "#e8322a",
  yellow: "#ffd84a",
  green: "#3fa04f",
  white: "#f6f1e4",
} as const;
/** Glacelle's outline in this skin. */
const INK = "#152c26";
const WAX = "#b9d2f2";

// ----------------------------------------------------------- Cross-stitch
/** A stitched band round the cloth: red ground, yellow cords, crosses and diamonds. */
export const stitchedBand = (
  on: Drape,
  v: number,
  height: number,
  { count = 9, from = -0.94, to = 0.94 } = {},
) => {
  const at = Array.from(
    { length: count },
    (_, i) => from + ((to - from) * (i + 0.5)) / count,
  );
  const h = height * 0.3,
    mid = v + height / 2;
  const closed = (points: readonly Pt[]) =>
    `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
  const diamonds = at.map((u) =>
    closed(
      on.onto(
        [
          [0, -h],
          [h * 1.2, 0],
          [0, h],
          [-h * 1.2, 0],
        ],
        u,
        mid,
      ),
    ),
  );
  const crosses = at.slice(0, -1).map((u) => {
    const [a, b, c, d] = on.onto(
      [
        [-h * 0.6, -h * 0.6],
        [h * 0.6, h * 0.6],
        [h * 0.6, -h * 0.6],
        [-h * 0.6, h * 0.6],
      ],
      u + (to - from) / count / 2,
      mid,
    );
    return `M${a.map((n) => n.toFixed(1)).join(" ")}L${b.map((n) => n.toFixed(1)).join(" ")}M${c.map((n) => n.toFixed(1)).join(" ")}L${d.map((n) => n.toFixed(1)).join(" ")}`;
  });
  return (
    flat(on.band(v, v + height, -1, 1), STITCH.red) +
    line(on.level(v + height), HEMP.deep, 2.4, 0.5) +
    line(on.level(v + 0.4) + on.level(v + height - 0.4), STITCH.yellow, 1.3) +
    flat(diamonds.filter((_, i) => i % 2 === 0).join(""), STITCH.white) +
    flat(diamonds.filter((_, i) => i % 2).join(""), STITCH.green) +
    line(crosses.join(""), STITCH.yellow, 0.9)
  );
};
/** The same work along an edge: cords with stitches between them. */
export const facing = (run: readonly Pt[], width = 6) => {
  const d = smooth(run, false);
  const dashes = (color: string, w: number, dash: string, shift = 0) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-dashoffset="${shift}" stroke-linecap="butt"/>`;
  return (
    line(d, HEMP.deep, width + 2.6, 0.6) +
    line(d, STITCH.yellow, width) +
    line(d, STITCH.red, width - 1.8) +
    dashes(STITCH.white, width * 0.42, "2 4") +
    dashes(STITCH.green, width * 0.42, "2 4", 3)
  );
};

// --------------------------------------------------------------- The jacket
const JACKET = {
  front:
    "M82 106Q74 111 71.6 119Q66.8 134 68 149.6Q100 159 132 149.6Q133.2 134 128.4 119Q126 111 118 106Z",
  side: "M85 106Q78.6 111 76.6 119Q71 134 72.4 149.6Q100 158.6 126.6 149.6Q127.4 134 122.4 119Q120 111 114 106Z",
};
export const TORSO: Record<"front" | "side", Drape> = {
  front: drape([
    [108, 78, 122, 5],
    [119, 71.6, 128.4, 6],
    [134, 68.2, 131.8, 7],
    [152, 68, 132, 8],
  ]),
  side: drape([
    [108, 82, 117, 5],
    [119, 76.6, 122.4, 6],
    [134, 72.6, 126.4, 7],
    [152, 72.4, 126.6, 8],
  ]),
};
/** The breast cloth in the jacket's opening: banded, with coins along it. */
const breastCloth = (on: Drape, u0: number, u1: number) => {
  const band = (v: number, h: number, color: string) =>
    flat(on.band(v, v + h, u0, u1), color);
  return (
    flat(on.band(106, 156, u0, u1), "#1a2350") +
    band(133, 2.6, STITCH.yellow) +
    band(136.4, 2.2, STITCH.green) +
    band(139.4, 2.2, STITCH.red)
  );
};
/** The square of finest stitching at the nape: two snail spirals in a frame. */
const napeSquare = () =>
  path(
    "M-15 -9H15V9.6H-15Z",
    STITCH.red,
    ` stroke="${HEMP.deep}" stroke-width="1.6"`,
  ) +
  line("M-13 -7H13V7.6H-13Z", STITCH.yellow, 1.3) +
  line(
    spiral(-5.6, 0.4, 5, 1.7) + spiral(5.6, 0.4, 5, 1.7),
    STITCH.white,
    1.5,
  ) +
  flat("M0 -4L1.8 0.4L0 4.8L-1.8 0.4Z", STITCH.green) +
  flat(
    "M-12.4 -6.4h3l-3 3ZM12.4 -6.4h-3l3 3ZM-12.4 7h3l-3 -3ZM12.4 7h-3l3 -3Z",
    STITCH.yellow,
  );
export const jacket =
  (dir: TailorView["dir"]): Piece =>
  (k) => {
    const side = dir === "left",
      on = side ? TORSO.side : TORSO.front,
      shape = side ? JACKET.side : JACKET.front;
    const [u0, u1] = side ? [-0.7, 0.02] : [-0.34, 0.34];
    const cloth = clothFill(
      k,
      "hemp",
      HEMP,
      side ? [74, 120, 126, 142] : [70, 118, 130, 142],
    );
    const far = fading(
      k,
      "far",
      side
        ? [
            [124, 106],
            [128, 132],
            [126, 152],
          ]
        : [
            [127, 106],
            [133, 132],
            [132, 152],
          ],
      -14,
      HEMP.deep,
      0.7,
      true,
    );
    if (dir === "up")
      return bodice(
        k,
        shape,
        cloth,
        fold(
          k,
          "f0",
          [
            [77, 126],
            [82, 138],
            [79, 152],
          ],
          7,
          HEMP,
        ) +
          fold(
            k,
            "f1",
            [
              [122, 126],
              [117, 138],
              [121, 152],
            ],
            8,
            HEMP,
          ) +
          far,
        {
          fabric: HEMP,
          ink: INK,
          shade: [110, 128],
          sewnOn:
            seam(on.down(-0.62, 112, 150), HEMP, 1.1) +
            seam(on.down(0.62, 112, 150), HEMP, 1.1) +
            sewn(napeSquare(), on.spot(0, 131)),
        },
      );
    const edge = (u: number, lean: number) => {
      const top = on.spot(u + lean, 112),
        foot = on.spot(u, 152),
        mid = on.spot(u + lean * 0.4, 132);
      return [
        [top.x, top.y],
        [mid.x, mid.y],
        [foot.x, foot.y],
      ] as const satisfies readonly Pt[];
    };
    return k.form(
      shape,
      cloth,
      fold(
        k,
        "f0",
        side
          ? [
              [112, 128],
              [110, 140],
              [114, 154],
            ]
          : [
              [76, 126],
              [80, 138],
              [78, 152],
            ],
        7,
        HEMP,
      ) +
        (side
          ? ""
          : fold(
              k,
              "f1",
              [
                [124, 126],
                [119, 138],
                [122, 152],
              ],
              8,
              HEMP,
            )) +
        far +
        breastCloth(on, u0, u1) +
        facing(edge(u0, side ? 0.1 : -0.12)) +
        facing(edge(u1, side ? 0.06 : 0.12)) +
        headShade(k, HEMP, [110, 126]),
    );
  };
/** The belt, wound twice, stitched; from behind its fringed ends hang down. */
export const belt =
  (dir: TailorView["dir"], ends: boolean): Piece =>
  (k) => {
    const side = dir === "left",
      on = side ? TORSO.side : TORSO.front;
    const sash = (x: number, lean: number, long: number, name: string) =>
      group(
        line(
          "M-3.4 0v5M-1.2 0v5.6M1.2 0v5.6M3.4 0v5",
          STITCH.yellow,
          1.4,
        ).replace("<path", `<path transform="translate(0 ${long - 1})"`) +
          k.form(
            `M-3.6 0H3.6L4.8 ${long}H-4.8Z`,
            k.linear(
              name,
              [-5, 0, 5, 3],
              [
                [0, "#ff7a5c"],
                [0.4, STITCH.red],
                [1, "#8d1620"],
              ],
            ),
            line(
              `M-4.4 ${long - 4}H4.4M-4.2 ${long - 8}H4.2`,
              STITCH.yellow,
              1.2,
            ) + line(`M0 2V${long - 10}`, STITCH.white, 1.4, 0.8),
          ),
        `translate(${x} 157) rotate(${lean})`,
      );
    return (
      (ends ? sash(95, 9, 17, "s1") + sash(105, -8, 20, "s2") : "") +
      k.form(
        on.band(144.4, 151.6),
        STITCH.red,
        stitchedBand(on, 144.6, 6.8, { count: side ? 9 : 11 }) +
          fading(
            k,
            "bfar",
            side
              ? [
                  [127, 140],
                  [127, 160],
                ]
              : [
                  [133, 140],
                  [133, 160],
                ],
            -16,
            HEMP.deep,
            0.55,
            true,
          ),
      ) +
      (ends
        ? path(
            "M93 153Q100 149.6 107 153Q108.6 158 106 161Q100 163.6 94 161Q91.4 158 93 153Z",
            STITCH.red,
          ) +
          line(
            "M97 153.4Q95.6 157 97 161M103 153.4Q104.4 157 103 161",
            "#8d1620",
            1.1,
            0.8,
          )
        : "")
    );
  };

// ---------------------------------------------------------------- The skirt
export interface SkirtCut {
  /** The hem's ends, from the front and from the side, and how low it hangs. */
  front: readonly [number, number];
  side: readonly [number, number];
  hem: number;
  pleats: number;
  /** An apron over it, in front. */
  apron?: boolean;
}
const WAIST = 147;
export const skirt =
  (dir: TailorView["dir"], cut: SkirtCut): Piece =>
  (k) => {
    const side = dir === "left",
      [left, right] = side ? cut.side : cut.front,
      [waistL, waistR] = side ? [73, 126] : [69, 131],
      long = cut.hem - WAIST;
    const on = drape([
      [WAIST, waistL, waistR, 8],
      [
        WAIST + long * 0.4,
        waistL + (left - waistL) * 0.52,
        waistR + (right - waistR) * 0.52,
        8,
      ],
      [cut.hem, left, right, 8.6],
    ]);
    const folds = pleated(on, cut.pleats, 1.9);
    const v = (t: number) => WAIST + long * t;
    const cross = ([x, y]: Pt) =>
      `M${(x - 1.2).toFixed(1)} ${(y - 1.2).toFixed(1)}l2.4 2.4m0 -2.4l-2.4 2.4`;
    const outline = `${on.level(WAIST)}${folds
      .points(cut.hem)
      .reverse()
      .map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`)
      .join("")}Z`;
    return k.form(
      outline,
      clothFill(k, "skirt", HEMP, [left, v(0.4), right, v(0.7)]),
      // Batik: fine lines drawn in wax, that the indigo left pale.
      line(folds.level(v(0.24)) + folds.level(v(0.46)), WAX, 0.9, 0.85) +
        line(folds.row(v(0.35), cross), WAX, 0.95, 0.9) +
        flat(folds.band(v(0.56), v(0.72)), STITCH.red) +
        line(folds.level(v(0.56)) + folds.level(v(0.72)), STITCH.yellow, 1.1) +
        flat(folds.band(v(0.78), v(0.86)), STITCH.green) +
        line(folds.level(v(0.92)), WAX, 1, 0.9) +
        folds.relief(WAIST, cut.hem, HEMP.deep, HEMP.light) +
        fading(k, "waist", on.along(WAIST), -9, HEMP.deep, 0.8, true) +
        fading(
          k,
          "skirtfar",
          [
            [right + 1, WAIST - 4],
            [right + 2, v(0.6)],
            [right + 2, cut.hem + 6],
          ],
          -26,
          HEMP.deep,
          0.62,
          true,
        ) +
        (cut.apron && dir !== "up" ? apron(k, on, side, cut.hem) : ""),
    );
  };
/** The long front cloth, bordered in stitching, with coins along its foot. */
const apron = (k: Kit, on: Drape, side: boolean, hem: number) => {
  const [u0, u1] = side ? [-0.86, -0.2] : [-0.34, 0.34];
  const foot = hem - 1.6;
  const edge = [
    ...on.down(u0, WAIST, foot, 3),
    ...on.along(foot, u0, u1, 5).slice(1, -1),
    ...on.down(u1, WAIST, foot, 3).reverse(),
  ];
  return (
    flat(
      `M${edge.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`,
      "#1a2350",
    ) +
    fold(k, "ap", on.down((u0 + u1) / 2, WAIST, foot, 3), 5, HEMP, {
      depth: 0.6,
    }) +
    facing(edge, 5) +
    [0.2, 0.5, 0.8]
      .map((t) => {
        const { x, y } = on.spot(u0 + (u1 - u0) * t, foot - 6.4);
        return coin([x, y], 1.9);
      })
      .join("")
  );
};

// ------------------------------------------------------------- Sleeve caps
/**
 * A short full sleeve round the root of a fin, on the viewer's right: gathered
 * at the shoulder, held by a stitched cuff the fin comes out of. It moves with
 * the fin. `full` is how much further it puffs.
 */
const ARMPIT: Pt = [121, 138.6];
/** What a sleeve leaves of its fin: all of it past the cuff. */
export const PAST_CUFF = "M127 60L260 60L260 210L127 210Z";
export const sleeveCap =
  (full = 0): Piece =>
  (k) => {
    const out = 135 + full;
    const cuff: Pt[] = [
      [out - 4, 109 - full * 0.5],
      [out + 1.6, 117],
      [out + 3.4, 130],
      [out + 1, 142],
      [out - 5, 150 + full * 0.4],
    ];
    // Where the cloth is gathered, from the shoulder to the cuff.
    const gathers: Pt[][] = [
      [
        [115, 118],
        [123, 114.6],
        [out - 2, 115],
      ],
      [
        [115, 127],
        [124, 126.6],
        [out - 1, 128],
      ],
      [
        [115, 137],
        [124, 139.4],
        [out - 3, 141],
      ],
    ];
    const edge = smooth(cuff, false).replace(/^M\S+ [^C]+/, "");
    const upper = `Q124 ${105.6 - full} ${out - 4} ${109 - full * 0.5}${edge}`;
    // Up to the armpit, clear of the belt: the bodice goes on from there.
    const lower = `Q${out - 10} 149 ${ARMPIT[0]} ${ARMPIT[1]}`;
    return (
      k.form(
        `M112 110${upper}${lower}Q115 124 112 110Z`,
        clothFill(k, "cap", HEMP, [120, 108, 140, 148]),
        gathers
          .map((run, i) =>
            fold(k, `c${i}`, run, 5, HEMP, { depth: 0.8, crease: 1.4 }),
          )
          .join("") +
          fading(
            k,
            "root",
            [
              [114, 108],
              [113, 130],
              [116, 150],
            ],
            -11,
            HEMP.deep,
            0.8,
            true,
          ) +
          facing(
            cuff.map(([x, y]): Pt => [x - 1.6, y]),
            6,
          ),
        { outline: `M112 110${upper}${lower}` },
      ) +
      flat(taper([ARMPIT, [119.4, 133], [118.2, 128]], CHAMPION_OUTLINE), INK)
    );
  };
