import { mixHex } from "../champion-markings";
import { definitions, dot, flat, line, path, ribbon, ribbonEdge } from "./kit";
import { arm, foot, sided, type LimbTones } from "./limbs";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Astrabun, whose ears are the crescent moon. One idea: the two long ears
 * curve up and in like the horns of a young moon, with the night sky inside
 * them, over a face as soft and heavy-bottomed as a fresh mochi.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
type Spine = readonly (readonly [number, number, number])[];
const BLUSH = "#ff9fc8";
const NOSE = "#ff7fae";
const WOOD = { lit: "#e3b377", base: "#c58a4c", deep: "#8a5529" };

function tonesOf({ palette: p }: RedesignContext) {
  return {
    p,
    lit: mixHex(p.light, p.mid, 0.08),
    white: mixHex(p.light, "#ffffff", 0.6),
    coat: mixHex(p.light, p.mid, 0.58),
    shade: mixHex(p.mid, p.accent, 0.3),
    night: mixHex(p.dark, p.accent, 0.12),
    dusk: mixHex(p.accent, p.dark, 0.15),
    limb: {
      top: mixHex(p.light, "#ffffff", 0.6),
      base: mixHex(p.light, p.mid, 0.55),
      shade: mixHex(p.mid, p.accent, 0.3),
      ink: p.dark,
    } satisfies LimbTones,
  };
}
const fur = (k: Kit, t: Tones, name: string, y0: number, y1: number) =>
  k.linear(
    name,
    [88, y0, 108, y1],
    [
      [0, t.lit],
      [0.45, t.coat],
      [0.8, t.p.mid],
      [1, t.shade],
    ],
  );
/** A four-pointed star. */
const star = (x: number, y: number, r: number, color: string) =>
  flat(
    `M${x} ${y - r}Q${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y}Q${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r}Q${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y}Q${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r}Z`,
    color,
  );

// ----------------------------------------------------------------------- Ears
const EAR: Spine = [
  [118, 70, 7.5],
  [130, 56.1, 12],
  [138, 39.7, 14],
  [137, 23.3, 12],
  [128, 11, 5.5],
];
/** The dark of the ear, inside its curve. */
const EAR_INNER: Spine = [
  [119, 66.7, 2.6],
  [128, 55.2, 6.6],
  [135, 40.5, 8.6],
  [134, 25.7, 6.8],
  [128, 15.9, 2],
];
const EAR_SIDE: Spine = [
  [106, 70, 7.5],
  [117, 55.2, 12],
  [122, 38.8, 13.6],
  [118, 22.4, 11.4],
  [107, 11.8, 5.2],
];
const EAR_SIDE_INNER: Spine = [
  [106, 66.7, 2.4],
  [114, 54.4, 6],
  [118, 39.7, 7.8],
  [114, 25.7, 6],
  [107, 17.5, 1.8],
];
const move = (spine: Spine, dx: number): Spine =>
  spine.map(([x, y, half]) => [x + dx, y, half]);
function ear(
  k: Kit,
  t: Tones,
  name: string,
  at: (d: string) => string,
  [outer, inner]: readonly [Spine, Spine],
  stars: readonly (readonly [number, number, number])[],
) {
  const night = at(ribbon(inner));
  return k.form(
    at(ribbon(outer)),
    k.linear(
      name,
      [100, 4, 100, 74],
      [
        [0, t.white],
        [0.6, t.coat],
        [1, t.p.mid],
      ],
    ),
    stars.length
      ? flat(
          night,
          k.linear(
            `${name}Night`,
            [100, 10, 100, 70],
            [
              [0, t.night],
              [0.55, t.dusk],
              [1, mixHex(t.p.accent, BLUSH, 0.65)],
            ],
          ),
        ) + stars.map(([x, y, r]) => star(x, y, r, t.p.glow)).join("")
      : line(night, t.p.mid, 2, 0.5),
    { outline: at(ribbonEdge(outer, [0, 0])) },
  );
}
const STARS = [
  [133, 24.9, 3.2],
  [138, 36.4, 2.4],
  [131, 43.8, 3.8],
  [130, 56.9, 2.6],
] as const;
const frontEar = (k: Kit, t: Tones, out: number, back: boolean) =>
  ear(
    k,
    t,
    `ear${out}`,
    sided(out),
    [EAR, EAR_INNER],
    back
      ? []
      : STARS.map(([x, y, r]) => [out > 0 ? x : 200 - x, y, r] as const),
  );
const sideEar = (k: Kit, t: Tones, name: string, dx: number) =>
  ear(
    k,
    t,
    name,
    (d) => d,
    [move(EAR_SIDE, dx), move(EAR_SIDE_INNER, dx)],
    [
      [114 + dx, 26, 2.8],
      [120 + dx, 36, 2.4],
      [115 + dx, 46, 3.6],
    ],
  );

// ----------------------------------------------------------------------- Head
/** Mochi: it settles, wider at the cheeks than at the brow. */
const HEAD =
  "M100 57Q123 57 136 72Q149 88 150 104Q148 122 126 125.5Q114 127 100 127Q86 127 74 125.5Q52 122 50 104Q51 88 64 72Q77 57 100 57Z";
const headFront = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    fur(k, t, "head", 54, 132),
    flat("M44 112Q100 138 156 112V134H44Z", t.shade, 0.35) +
      dot(100, 112, 19, 12, "#ffffff", 0.75) +
      dot(66, 110, 9, 5.4, BLUSH, 0.6) +
      dot(134, 110, 9, 5.4, BLUSH, 0.6) +
      line("M70 73Q78 65 88 63", "#ffffff", 3.4, 0.7),
  ) +
  flat(
    "M95.6 103.4Q100 101.4 104.4 103.4Q104 107 100 108.4Q96 107 95.6 103.4Z",
    NOSE,
  ) +
  path(
    "M96.8 112H103.2V117.4Q100 118.6 96.8 117.4Z",
    "#ffffff",
    ' stroke-width="1.2"',
  ) +
  line("M100 112.4V117", t.p.dark, 1) +
  line(
    "M100 108.4V111.6M91 110.4Q95 114.2 100 111.6Q105 114.2 109 110.4",
    t.p.dark,
    2,
  );
const headSide = (k: Kit, t: Tones) =>
  k.form(
    "M132 92Q131 68 112 60Q92 53 76 63Q63 72 58 88Q50 95 49 104Q50 118 66 123Q84 128 106 126Q133 123 132 104Z",
    fur(k, t, "head", 54, 132),
    flat("M44 112Q92 138 136 106V134H44Z", t.shade, 0.35) +
      dot(58, 109, 14, 11, "#ffffff", 0.75) +
      dot(99, 111, 9, 5.4, BLUSH, 0.6) +
      line("M84 66Q94 61 105 64", "#ffffff", 3.4, 0.7),
  ) +
  flat(
    "M48.6 101Q52 97.6 56.6 99.4Q56.4 103.6 52.4 105Q49 104.4 48.6 101Z",
    NOSE,
  ) +
  path(
    "M54.6 111.4L60.4 112.4L59.6 117.4Q56.4 117.8 54.4 116.4Z",
    "#ffffff",
    ' stroke-width="1.2"',
  ) +
  line("M52.4 105L54 110Q61 114.6 68 110.4", t.p.dark, 2);
const headBack = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    fur(k, t, "head", 54, 132),
    flat("M44 106Q100 138 156 106V134H44Z", t.shade, 0.4) +
      line("M70 73Q78 65 88 63", "#ffffff", 3.4, 0.7),
  );

// --------------------------------------------------------------------- Mallet
/**
 * The mochi mallet, stood on its head like a cane: a block of wood bound in
 * gold, a crescent burnt into its face. `(x, y)` is where the paw holds it.
 * No groups inside: a skin with its own prop cuts the held piece out up to the
 * first closing group (SkinArt.heldOff).
 */
function mallet(k: Kit, t: Tones, x: number, y: number, tilt: number) {
  const place = ` transform="translate(${x} ${y}) rotate(${tilt})"`;
  const piece = (d: string, fill: string) => path(d, fill, place);
  const mark = (d: string, fill: string, alpha: number) =>
    path(d, fill, `${place} stroke="none" opacity="${alpha}"`);
  const wood = (name: string, x0: number, x1: number) =>
    k.linear(
      name,
      [x0, 0, x1, 10],
      [
        [0, WOOD.lit],
        [0.5, WOOD.base],
        [1, WOOD.deep],
      ],
    );
  const cap = (side: 1 | -1) =>
    `M${side * 12} 24H${side * 17}Q${side * 22} 24 ${side * 22} 29V43Q${side * 22} 48 ${side * 17} 48H${side * 12}Z`;
  return `<g data-held="1">${
    piece("M-4 -22Q0 -25 4 -22L4.6 26H-4.6Z", wood("handle", -5, 6)) +
    piece("M-13 24H13V48H-13Z", wood("block", -20, 24)) +
    piece(cap(-1), t.p.glow) +
    piece(cap(1), t.p.glow) +
    mark("M-21 42H21Q21 47 17 47H-17Q-21 47 -21 42Z", WOOD.deep, 0.35) +
    mark(
      "M3 29.4Q-6.6 30 -6.4 36.6Q-5.6 43 3.4 42.6Q-1.6 40.6 -1.4 36Q-1.2 31.6 3 29.4Z",
      WOOD.deep,
      0.85,
    ) +
    mark("M-18 26.6H-2V28.6H-18Z", "#ffffff", 0.45)
  }</g>`;
}
const puff = (k: Kit, t: Tones, x: number, y: number, r: number) =>
  k.form(
    `M${x - r} ${y}Q${x - r * 1.05} ${y - r * 0.8} ${x - r * 0.4} ${y - r * 0.86}Q${x} ${y - r * 1.3} ${x + r * 0.5} ${y - r * 0.82}Q${x + r * 1.15} ${y - r * 0.7} ${x + r} ${y}Q${x + r * 1.1} ${y + r * 0.8} ${x + r * 0.4} ${y + r * 0.84}Q${x} ${y + r * 1.2} ${x - r * 0.5} ${y + r * 0.8}Q${x - r * 1.1} ${y + r * 0.7} ${x - r} ${y}Z`,
    t.white,
    dot(x + r * 0.2, y + r * 0.75, r, r * 0.6, t.p.mid, 0.6),
  );

export const astrabunRedesign: Redesign = {
  palette: {
    light: "#fdf8ff",
    mid: "#d3b2f7",
    dark: "#3b2163",
    glow: "#ffdf86",
    accent: "#7a4df0",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: puff(k, t, 132, 156, 11),
        armL: arm(
          k,
          t.limb,
          "armL",
          "M94 118Q80 124 73 138Q71 149 80 151Q88 149 93 140Q101 131 101 123Q99 116 94 118",
        ),
        legL: foot(k, t.limb, 88, 15),
        legR: foot(k, t.limb, 111, 15),
        body: k.form(
          "M85 116Q102 107 116 115Q129 132 127 150Q123 165 109 168H91Q79 163 77 147Q76 129 85 116Z",
          fur(k, t, "body", 110, 178),
          dot(82, 146, 13, 19, "#ffffff", 0.75) +
            flat("M68 104H132V121Q98 137 68 123Z", t.shade, 0.4),
        ),
        armR:
          mallet(k, t, 80, 128, 9) +
          arm(
            k,
            t.limb,
            "armR",
            "M106 117Q92 120 79 122Q71 127 75 135Q82 140 92 137Q110 138 115 126Q113 116 106 117",
          ),
        earFar: sideEar(k, t, "earFar", -20),
        ears: sideEar(k, t, "earNear", 2),
        head: headSide(k, t),
        eyes: eye(82, ctx.palette.accent, 9.4, 11.4),
      };
    } else {
      const back = dir === "up";
      layers = {
        tail: back ? mirroredPuff(k, t) : puff(k, t, 128, 158, 10),
        legL: foot(k, t.limb, 85, 15),
        legR: foot(k, t.limb, 115, 15),
        body: k.form(
          "M82 115Q100 107 118 115Q130 132 127 150Q122 165 110 168H90Q78 165 73 150Q70 132 82 115Z",
          fur(k, t, "body", 110, 178),
          (back ? "" : dot(100, 146, 17, 18, "#ffffff", 0.75)) +
            flat("M66 104H134V121Q100 138 66 121Z", t.shade, 0.4),
        ),
        armL: arm(
          k,
          t.limb,
          "armL",
          "M83 117Q68 124 65 142Q64 155 73 157Q82 156 82 145L85 132",
        ),
        armR:
          mallet(k, t, 154, 128, -5) +
          arm(
            k,
            t.limb,
            "armR",
            "M116 118Q132 116 148 119Q160 121 160 129Q158 138 147 136Q130 136 116 134",
          ),
        earFar: frontEar(k, t, -1, back) + frontEar(k, t, 1, back),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back
          ? ""
          : eye(78, ctx.palette.accent, 9.4, 11.4) +
            eye(122, ctx.palette.accent, 9.4, 11.4),
      };
    }
    return { layers, defs: k.take() };
  },
};
/** From behind it sits in the middle of the seat. */
const mirroredPuff = (k: Kit, t: Tones) => puff(k, t, 100, 156, 11);
