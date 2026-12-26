import { mixHex } from "../champion-markings";
import {
  alongSpine,
  definitions,
  dot,
  flat,
  line,
  path,
  smooth,
  tufted,
  type Pt,
} from "./kit";
import { arm, sided, type LimbTones } from "./limbs";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Lumoth, a lampshade of wings with the light inside. One idea: the moth has
 * stopped circling the lamp and become it. Its four wings hang in a bell round
 * a body that glows, and the light falls out below.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
type Spine = readonly (readonly [number, number, number])[];
const BLUSH = "#ff9fb0";

function tonesOf({ palette: p }: RedesignContext) {
  return {
    p,
    white: mixHex(p.light, "#ffffff", 0.6),
    fluffShade: mixHex(p.light, p.mid, 0.55),
    coat: mixHex(p.light, p.mid, 0.6),
    shade: mixHex(p.mid, p.dark, 0.3),
    lamp: mixHex(p.glow, "#fffdf0", 0.35),
    ember: mixHex(p.glow, "#ff9a3a", 0.32),
    limb: {
      top: p.light,
      base: mixHex(p.light, p.mid, 0.6),
      shade: mixHex(p.mid, p.dark, 0.15),
      ink: p.dark,
    } satisfies LimbTones,
  };
}

// ---------------------------------------------------------------------- Wings
/** One wing: lit from the lamp at its root, deepening to its hem. */
function wing(
  k: Kit,
  t: Tones,
  name: string,
  d: string,
  lamp: readonly [number, number, number],
  inner: string,
) {
  return k.form(
    d,
    k.radial(name, lamp, [
      [0, t.lamp],
      [0.28, mixHex(t.p.glow, t.p.mid, 0.45)],
      [0.62, t.p.mid],
      [1, mixHex(t.p.mid, t.p.dark, 0.34)],
    ]),
    inner,
  );
}
/** The spot that looks back at whatever is following. */
const eyespot = (t: Tones, x: number, y: number, r: number) =>
  dot(x, y, r * 1.35, r * 1.35, t.p.glow, 0.45) +
  dot(x, y, r, r, t.white) +
  dot(x, y, r * 0.74, r * 0.74, t.p.dark) +
  dot(x, y + r * 0.12, r * 0.44, r * 0.44, t.p.glow) +
  dot(x - r * 0.26, y - r * 0.3, r * 0.2, r * 0.2, "#ffffff");
const fore = (root: number) =>
  `M${root} 110Q132 98 152 106Q172 117 179 148Q172 143 166 149Q160 144 152 153Q143 149 135 156Q124 152 ${root + 1} 146Z`;
const hind = (root: number) =>
  `M${root} 134Q134 138 149 152Q158 164 157 183Q149 178 144 169Q138 166 132 172Q122 172 ${root} 164Z`;
/**
 * Fore wing over hind wing. `root` is how near the spine they start: from
 * behind they part wide enough for the back of a garment.
 */
const wings = (k: Kit, t: Tones, out: number, root: number) => {
  const at = sided(out),
    X = (x: number) => 100 + out * (x - 100);
  const lamp = [X(104), 146, 78] as const;
  return (
    wing(
      k,
      t,
      `hind${out}`,
      at(hind(root)),
      lamp,
      line(
        at("M114 146Q132 150 142 164M114 156Q124 160 130 168"),
        t.white,
        1.6,
        0.5,
      ) + eyespot(t, X(143), 159, 3.6),
    ) +
    wing(
      k,
      t,
      `fore${out}`,
      at(fore(root)),
      lamp,
      line(
        at(
          "M114 114Q142 112 172 140M114 120Q138 124 158 146M114 128Q130 134 142 149",
        ),
        t.white,
        1.6,
        0.5,
      ) +
        // The leading edge, thick with scales.
        line(at("M112 110Q132 98 152 106Q172 117 179 148"), t.white, 6, 0.75) +
        eyespot(t, X(155), 128, 7.4),
    )
  );
};
/** In profile they fall behind it, one over the other. */
const FORE_SIDE =
  "M100 110Q124 98 146 108Q168 121 175 150Q167 146 160 152Q153 147 146 155Q138 151 130 157Q116 150 104 140Z";
const HIND_SIDE =
  "M106 134Q128 140 142 153Q152 166 151 183Q143 178 138 170Q132 167 126 173Q116 172 108 160Z";
const wingsSide = (k: Kit, t: Tones) =>
  wing(
    k,
    t,
    "hind",
    HIND_SIDE,
    [98, 148, 78],
    line("M110 148Q126 152 136 166", t.white, 1.6, 0.5) +
      eyespot(t, 137, 160, 3.6),
  ) +
  wing(
    k,
    t,
    "fore",
    FORE_SIDE,
    [98, 148, 78],
    line(
      "M106 116Q136 114 166 144M106 122Q132 126 152 149M108 130Q124 136 136 151",
      t.white,
      1.6,
      0.5,
    ) +
      line("M100 110Q124 98 146 108Q168 121 175 150", t.white, 6, 0.75) +
      eyespot(t, 148, 130, 7.4),
  );

// ----------------------------------------------------------------------- Head
/** A feathered antenna: a plume, its barbs combed toward the tip. */
function antenna(k: Kit, t: Tones, name: string, spine: Spine) {
  const { shape } = tufted(spine, 8, 0.5);
  const mid = alongSpine(spine, 9)
    .map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join("");
  const [root] = spine;
  return (
    line(`M${root[0]} ${root[1]}V${root[1] + 12}`, t.p.dark, 5) +
    k.form(
      shape,
      k.linear(
        name,
        [root[0], root[1], root[0], 6],
        [
          [0, t.p.mid],
          [1, t.p.glow],
        ],
      ),
      line(mid, t.shade, 2, 0.8),
    )
  );
}
const PLUME: Spine = [
  [113, 62, 3],
  [117, 45, 8],
  [127, 30, 9.4],
  [142, 22, 8],
  [153, 27, 5.2],
  [155.5, 39, 1.2],
];
const flip = (spine: Spine): Spine =>
  spine.map(([x, y, half]) => [200 - x, y, half]);
/** A round head in down: every edge of it is soft. */
const fluffy = (points: readonly Pt[]) => smooth(points, true, 1.25);
const HEAD = fluffy([
  [100, 55],
  [120, 58],
  [136, 70],
  [144, 86],
  [144, 102],
  [134, 116],
  [118, 124],
  [100, 126],
  [82, 124],
  [66, 116],
  [56, 102],
  [56, 86],
  [64, 70],
  [80, 58],
]);
const HEAD_SIDE = fluffy([
  [98, 55],
  [117, 60],
  [130, 74],
  [134, 92],
  [128, 110],
  [112, 122],
  [90, 125],
  [68, 121],
  [54, 110],
  [54, 97],
  [60, 80],
  [76, 62],
]);
const coat = (k: Kit, t: Tones) =>
  k.linear(
    "head",
    [86, 54, 110, 130],
    [
      [0, t.p.light],
      [0.42, t.coat],
      [0.8, t.p.mid],
      [1, mixHex(t.p.mid, t.p.dark, 0.16)],
    ],
  );
/** Light from below: the lamp under its chin. */
const uplight = (k: Kit, t: Tones, x: number) =>
  flat(
    `M${x - 60} 78H${x + 60}V132H${x - 60}Z`,
    k.radial(
      "uplight",
      [x, 130, 46],
      [
        [0, t.p.glow, 0.85],
        [1, t.p.glow, 0],
      ],
    ),
  );
const forelock =
  "M80 62Q86 70 92 66Q96 78 102 69Q108 76 112 66Q118 68 121 60Q112 52 100 52Q88 52 80 62Z";
const headFront = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    coat(k, t),
    flat(forelock, t.white) +
      uplight(k, t, 100) +
      dot(66, 110, 8.6, 5, BLUSH, 0.6) +
      dot(134, 110, 8.6, 5, BLUSH, 0.6),
  ) +
  path(
    "M95.6 109.6Q100 107 104.4 109.6Q104.4 116.4 100 116.8Q95.6 116.4 95.6 109.6Z",
    t.p.dark,
    ' stroke="none"',
  ) +
  dot(100, 114.6, 2.4, 1.6, "#ff8fa8");
const headSide = (k: Kit, t: Tones) =>
  k.form(
    HEAD_SIDE,
    coat(k, t),
    flat(
      "M74 64Q80 73 87 68Q92 80 98 70Q105 76 109 65Q100 51 88 55Z",
      t.white,
    ) +
      uplight(k, t, 90) +
      dot(98, 111, 8.6, 5, BLUSH, 0.6),
  ) + dot(60, 112.6, 2.8, 3.4, t.p.dark);
const headBack = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    coat(k, t),
    flat("M44 106Q100 138 156 106V134H44Z", t.shade, 0.35) +
      line(
        "M80 78q4 5 8 0M112 78q4 5 8 0M96 92q4 5 8 0M72 96q4 5 8 0M120 96q4 5 8 0",
        t.shade,
        1.9,
        0.45,
      ),
  );

// ----------------------------------------------------------------------- Body
/** The lamp: an abdomen that is brightest at its foot. */
const lampBody = (k: Kit, t: Tones, d: string, x: number, bands: string) =>
  dot(
    x,
    164,
    44,
    26,
    k.radial(
      "halo",
      [x, 164, 44],
      [
        [0, t.p.glow, 0.75],
        [1, t.p.glow, 0],
      ],
    ),
  ) +
  k.form(
    d,
    k.linear(
      "body",
      [x, 112, x, 180],
      [
        [0, t.coat],
        [0.32, t.p.glow],
        [0.68, t.lamp],
        [1, t.ember],
      ],
    ),
    line(bands, t.ember, 2.2, 0.85),
  );
/** A cloud of a ruff, with a flat underside. */
const ruff = (k: Kit, t: Tones, x: number, half: number) => {
  const X = (v: number) => (x + v * half).toFixed(1);
  return k.form(
    `M${X(-1)} 114Q${X(-1.22)} 126 ${X(-0.86)} 132Q${X(-0.7)} 141 ${X(-0.42)} 137Q${X(-0.2)} 146 ${X(0.06)} 140Q${X(0.36)} 145 ${X(0.52)} 136Q${X(0.86)} 139 ${X(0.94)} 129Q${X(1.22)} 124 ${X(1)} 112Q${x} 104 ${X(-1)} 114Z`,
    t.white,
    flat(
      `M${X(-1.3)} 129Q${x} 137 ${X(1.3)} 127V150H${X(-1.3)}Z`,
      t.fluffShade,
      0.7,
    ),
  );
};
const toes = (t: Tones, x: number) =>
  line(`M${x - 5} 168q-2 5 -5 6M${x + 5} 168q2 5 5 6`, t.p.dark, 3.4);

export const lumothRedesign: Redesign = {
  palette: {
    light: "#f1fff6",
    mid: "#74dcb0",
    dark: "#174c42",
    glow: "#ffe27a",
    accent: "#ffffff",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        wings: wingsSide(k, t),
        armL: "",
        legL: toes(t, 98),
        body:
          lampBody(
            k,
            t,
            "M84 114Q100 106 112 114Q123 132 121 150Q117 168 103 173Q88 170 81 152Q77 132 84 114Z",
            101,
            "M80 146Q100 154 122 145M84 157Q102 165 119 156",
          ) + ruff(k, t, 97, 25),
        armR: arm(
          k,
          t.limb,
          "armR",
          "M98 126Q86 130 80 140Q79 148 86 149Q95 148 100 140Q105 133 104 128Q101 125 98 126",
        ),
        earFar: antenna(
          k,
          t,
          "plumeFar",
          PLUME.map(([x, y, half]) => [x - 34, y + 1, half * 0.9] as const),
        ),
        ears: antenna(
          k,
          t,
          "plume",
          PLUME.map(([x, y, half]) => [x - 9, y, half] as const),
        ),
        head: headSide(k, t),
        eyes: eye(82, ctx.palette.glow, 9.2, 11),
      };
    } else {
      const back = dir === "up";
      const hand = (out: number) =>
        arm(
          k,
          t.limb,
          `arm${out}`,
          sided(out)(
            "M117 126Q130 134 129 147Q126 155 118 153Q111 150 111 143L111 136",
          ),
        );
      layers = {
        wings:
          wings(k, t, -1, back ? 120 : 112) + wings(k, t, 1, back ? 120 : 112),
        legL: toes(t, 100),
        body:
          lampBody(
            k,
            t,
            "M82 114Q100 106 118 114Q126 132 123 150Q117 168 100 174Q83 168 77 150Q74 132 82 114Z",
            100,
            "M76 146Q100 155 124 146M80 157Q100 166 120 157",
          ) + ruff(k, t, 100, 29),
        armL: hand(-1),
        armR: hand(1),
        earFar:
          antenna(k, t, "plumeL", flip(PLUME)) + antenna(k, t, "plumeR", PLUME),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back
          ? ""
          : eye(78, ctx.palette.glow, 9.4, 11.4) +
            eye(122, ctx.palette.glow, 9.4, 11.4),
      };
    }
    return { layers, defs: k.take() };
  },
};
