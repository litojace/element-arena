import { mixHex } from "../champion-markings";
import {
  definitions,
  dot,
  flat,
  line,
  path,
  ribbon,
  smooth,
  type Pt,
} from "./kit";
import { arm, foot, sided, tailOf, type LimbTones } from "./limbs";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Voltkit, a kite with a storm in it. One idea: the gliding skin of a sugar
 * glider, stretched from wrist to ankle, is the champion. It is square as a
 * kite, thin enough for the light, and lightning runs through it.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
const BLUSH = "#ffab7d";

function tonesOf({ palette: p }: RedesignContext) {
  const shade = mixHex(p.mid, p.dark, 0.34);
  return {
    p,
    lit: mixHex(p.light, "#ffffff", 0.4),
    coat: mixHex(p.light, p.mid, 0.62),
    shade,
    stripe: mixHex(p.dark, p.mid, 0.14),
    skin: mixHex(p.light, p.mid, 0.14),
    skinEdge: mixHex(p.mid, p.light, 0.25),
    limb: {
      top: mixHex(p.light, p.mid, 0.62),
      base: p.mid,
      shade,
      ink: p.dark,
    } satisfies LimbTones,
  };
}
const fur = (k: Kit, t: Tones, name: string, y0: number, y1: number) =>
  k.linear(
    name,
    [90, y0, 108, y1],
    [
      [0, t.lit],
      [0.35, t.coat],
      [0.75, t.p.mid],
      [1, t.shade],
    ],
  );
/** A bolt: the glow it throws on the skin, then its bright core. */
const bolt = (t: Tones, d: string, width = 3) =>
  line(d, t.p.glow, width * 2.4, 0.5) +
  line(d, t.p.accent, width) +
  line(d, "#f2ffff", width * 0.38);

// ----------------------------------------------------------------------- Kite
/** One sail on the viewer's right: taut ribs, the edge drawn in between. */
const SAIL =
  "M122 116Q146 118 170 101Q176 102 175 109Q169 122 174 134Q167 143 166 154Q152 150 141 159Q131 153 122 157Z";
const HEM =
  "M175 107Q169 122 174 134Q167 143 166 154Q152 150 141 159Q131 153 122 157";
/**
 * From behind it hangs from the flank, open along the spine: the back of a
 * garment shows between the two.
 */
const SAIL_BEHIND =
  "M121 117Q148 116 170 101Q176 102 175 109Q169 122 174 134Q167 143 166 154Q152 150 141 159Q133 155 122 157Q125 138 121 117Z";
function sail(k: Kit, t: Tones, out: number, back = false) {
  const at = sided(out);
  const X = (x: number) => (out > 0 ? x : 200 - x);
  return k.form(
    at(back ? SAIL_BEHIND : SAIL),
    k.linear(
      `sail${out}`,
      [X(112), 112, X(172), 162],
      [
        [0, t.skinEdge],
        [0.35, t.skin],
        [0.8, t.lit],
        [1, t.skin],
      ],
    ),
    line(
      at("M118 120Q148 130 174 134M116 124Q136 140 141 159"),
      t.shade,
      1.6,
      0.4,
    ) +
      line(at(HEM), t.p.mid, 9) +
      bolt(t, at("M165 109L148 119L157 126L136 139L145 144L130 154"), 3.4),
  );
}
/** The near sail from the side: both arms flung back, the skin trailing. */
const sideSail = (k: Kit, t: Tones) =>
  k.form(
    "M109 117Q138 120 162 101Q168 103 167 109Q161 123 166 136Q158 145 156 156Q142 152 131 161Q120 155 109 159Z",
    k.linear(
      "sail",
      [100, 116, 164, 160],
      [
        [0, t.skinEdge],
        [0.4, t.skin],
        [1, t.lit],
      ],
    ),
    line(
      "M108 122Q140 132 166 136M108 126Q126 142 131 161",
      t.shade,
      1.6,
      0.4,
    ) +
      line(
        "M167 107Q161 123 166 136Q158 145 156 156Q142 152 131 161Q120 155 109 159",
        t.p.mid,
        9,
      ) +
      bolt(t, "M158 109L141 119L150 126L130 139L139 144L124 155", 3.4),
  );

// ----------------------------------------------------------------------- Tail
/**
 * The kite's tail: long, the stripe of the back running on down it, a dark
 * end, and the spark it carries at the tip.
 */
function tail(
  k: Kit,
  t: Tones,
  spine: readonly (readonly [number, number, number])[],
  dark: string,
  back = false,
) {
  const [x, y] = spine[spine.length - 1];
  return (
    dot(
      x,
      y,
      10,
      10,
      k.radial(
        "spark",
        [x, y, 10],
        [
          [0, t.p.glow, 0.95],
          [1, t.p.glow, 0],
        ],
      ),
    ) +
    tailOf(
      k,
      spine,
      fur(k, t, "brush", 118, 200),
      line(
        smooth(
          spine.map(([a, b]) => [a, b] as const),
          false,
        ),
        t.stripe,
        5,
        0.85,
      ) +
        // At the root the stripe is as wide as on the back it comes from.
        flat(
          ribbon(
            spine
              .slice(0, 4)
              .map(([a, b, half], i) => [a, b, half * (1 - i * 0.24)] as const),
          ),
          t.stripe,
        ) +
        flat(dark, t.stripe),
      back ? t.stripe : undefined,
    ) +
    dot(x, y, 4.6, 4.6, "#f2ffff")
  );
}

// ----------------------------------------------------------------------- Head
const EAR: Pt[] = [
  [117, 70],
  [115, 52],
  [122, 38],
  [138, 30.5],
  [152, 35],
  [158.5, 48],
  [154, 63],
  [140, 74],
];
const EAR_INSIDE: Pt[] = [
  [126, 68],
  [123, 53],
  [130, 42.5],
  [141, 39],
  [150, 44],
  [152, 54],
  [146, 65],
  [136, 73],
];
/**
 * A wide round ear held out to the side, thin enough to glow from in front;
 * from behind it is coat, with the light coming through its rim.
 */
function ear(k: Kit, t: Tones, out: number, { dx = 0, back = false } = {}) {
  const at = sided(out);
  const X = (x: number) => (out > 0 ? x : 200 - x);
  const round = (points: readonly Pt[], closed: boolean) =>
    at(
      smooth(
        points.map(([x, y]) => [x + dx, y] as const),
        closed,
      ),
    );
  const edge = round(EAR, false);
  const inside = round(EAR_INSIDE, true);
  return k.form(
    `${edge}Z`,
    k.linear(
      `ear${out}${dx}`,
      [X(148 + dx), 30, X(126 + dx), 80],
      [
        [0, t.lit],
        [0.5, t.coat],
        [1, t.p.mid],
      ],
    ),
    back
      ? line(edge, mixHex(t.p.glow, "#ffffff", 0.35), 8, 0.9)
      : flat(inside, mixHex(t.p.glow, "#ffffff", 0.35), 0.85) +
          line(
            at(
              `M${131 + dx} 68Q${133 + dx} 56 ${144 + dx} 46M${136 + dx} 58L${147 + dx} 56`,
            ),
            t.p.accent,
            1.6,
            0.55,
          ),
    { outline: edge },
  );
}
const HEAD =
  "M100 54Q123 54 136 67Q146 79 147 91L152 97L146 101L148 107L139 110Q130 119 116 122Q108 125.5 100 125.5Q92 125.5 84 122Q70 119 61 110L52 107L54 101L48 97L53 91Q54 79 64 67Q77 54 100 54Z";
function headFront(k: Kit, t: Tones) {
  return (
    k.form(
      HEAD,
      fur(k, t, "head", 54, 128),
      flat("M52 108Q100 132 148 108V130H52Z", t.shade, 0.35) +
        // The pale mask of a sugar glider, and the stripe that divides it.
        flat(
          "M100 88Q112 74 128 78Q142 86 143 98Q138 112 118 119Q108 124 100 124Q92 124 82 119Q62 112 57 98Q58 86 72 78Q88 74 100 88Z",
          t.lit,
          0.95,
        ) +
        flat("M90 50H110Q109 74 100 90Q91 74 90 50Z", t.stripe) +
        flat("M132 76Q144 84 146 98L139 97Q138 84 128 79Z", t.stripe, 0.7) +
        flat("M68 76Q56 84 54 98L61 97Q62 84 72 79Z", t.stripe, 0.7) +
        dot(66, 108.5, 7, 4.4, BLUSH, 0.6) +
        dot(134, 108.5, 7, 4.4, BLUSH, 0.6),
    ) +
    flat(
      "M95.5 100.5Q100 98.5 104.5 100.5Q103.5 104.8 100 105.6Q96.5 104.8 95.5 100.5Z",
      t.p.dark,
    ) +
    flat(
      "M93 108.5Q100 110.5 107 108.5Q106 117.5 100 117.5Q94 117.5 93 108.5Z",
      t.p.dark,
    ) +
    dot(100, 114.8, 4, 2.3, "#ff7d9c")
  );
}
function headSide(k: Kit, t: Tones) {
  return (
    k.form(
      "M130 88Q130 62 110 55.5Q92 51 76 62Q66 70 63 83L49 97Q46.5 101 50 104Q54 116 70 121Q90 127 110 122Q121 118 126 111L133 109L129 103L134 98Z",
      fur(k, t, "head", 54, 128),
      flat("M50 112Q90 130 134 104V130H50Z", t.shade, 0.35) +
        flat(
          "M68 78Q84 76 98 82Q110 92 108 106Q100 120 74 122Q52 116 46 102L62 86Z",
          t.lit,
          0.95,
        ) +
        flat("M72 50H132V64Q104 56 84 66Q72 74 64 86L60 80Z", t.stripe) +
        flat("M100 82Q114 90 113 108L106 106Q106 92 96 84Z", t.stripe, 0.7) +
        dot(97, 110, 7.5, 4.6, BLUSH, 0.6),
    ) +
    flat(
      "M46.5 98Q49 94 54.5 95.5Q55 100.5 50 103Q46.5 102 46.5 98Z",
      t.p.dark,
    ) +
    flat("M57 107.5Q64 110 71 107Q69 116 63 115Q58 113.5 57 107.5Z", t.p.dark) +
    dot(64, 112.8, 3.4, 1.9, "#ff7d9c")
  );
}
const headBack = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    fur(k, t, "head", 54, 128),
    flat("M48 104Q100 134 152 104V130H48Z", t.shade, 0.35) +
      flat("M90 50H110Q106 90 107 128H93Q94 90 90 50Z", t.stripe) +
      line(
        "M74 72l1 6M126 72l-1 6M68 92l1 6M132 92l-1 6M82 106l.5 5M118 106l-.5 5",
        t.shade,
        1.7,
        0.5,
      ),
  );
/** The flying goggles, up on the brow: a hat takes their place. */
function goggles(k: Kit, t: Tones, view: "down" | "left" | "up") {
  const strap = t.p.accent;
  if (view === "up")
    return path("M57 71Q100 60 143 71L145 79Q100 68 55 79Z", strap);
  const lens = (x: number, y: number, rx: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="8.4" fill="${strap}"/>` +
    dot(x, y, rx - 3, 5.6, mixHex(t.p.glow, "#ffffff", 0.3)) +
    line(
      `M${x - rx + 5} ${y + 1}Q${x - rx + 6} ${y - 3} ${x} ${y - 4}`,
      "#ffffff",
      2,
    );
  return view === "down"
    ? path("M57 72Q100 58 143 72L145 79Q100 66 55 79Z", strap) +
        lens(86, 67, 11) +
        lens(114, 67, 11)
    : path("M68 71Q98 60 128 71L130 79Q98 68 66 79Z", strap) + lens(76, 69, 9);
}

// ----------------------------------------------------------------------- Body
const BODY =
  "M82 116Q100 108 118 116Q126 132 124 150Q122 163 113 166H87Q78 163 76 150Q74 132 82 116Z";
const SCARF = "M74 113Q100 124 126 113L129 122Q100 136 71 122Z";
/** The scarf, with the bolt it is pinned by. */
const pin = (t: Tones, x: number) =>
  path(
    `M${x + 3} 124L${x - 6} 138H${x - 0.5}L${x - 3} 149L${x + 7} 134H${x + 1}Z`,
    mixHex(t.p.glow, "#ffffff", 0.25),
    ' stroke-width="1.6"',
  );

export const voltkitRedesign: Redesign = {
  palette: {
    light: "#fff6cf",
    mid: "#ffd24a",
    dark: "#5f431a",
    glow: "#7ff3ff",
    accent: "#2fb7d6",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: tail(
          k,
          t,
          [
            [110, 152, 6],
            [126, 166, 7.5],
            [146, 173, 8],
            [164, 171, 7.6],
            [176, 160, 6.6],
            [178, 146, 4.4],
          ],
          "M158 140H190V184H160Q165 168 158 160Z",
        ),
        wings: sideSail(k, t),
        legL: foot(k, t.limb, 86, 14),
        legR: foot(k, t.limb, 110, 14),
        body: k.form(
          "M82 116Q100 107 117 115Q127 132 123 151Q119 164 107 166H87Q76 161 74 146Q74 128 82 116Z",
          fur(k, t, "body", 110, 174),
          dot(80, 145, 14, 20, t.lit, 0.95) +
            flat("M70 106H130V124Q100 138 70 124Z", t.shade, 0.35),
        ),
        armR: arm(
          k,
          t.limb,
          "armR",
          "M94 120Q124 120 154 101Q162 96 167 102Q169 109 162 113Q130 131 98 132",
        ),
        scarf:
          path("M78 113Q98 123 120 112L122 121Q98 134 76 122Z", t.p.accent) +
          pin(t, 84),
        earFar: ear(k, t, 1, { dx: -42 }),
        ears: ear(k, t, 1, { dx: -21 }),
        head: headSide(k, t),
        eyes: eye(83, ctx.palette.glow, 9, 11),
        flame: goggles(k, t, "left"),
      };
    } else {
      const back = dir === "up";
      const flung = (out: number) =>
        arm(
          k,
          t.limb,
          `arm${out}`,
          sided(out)(
            "M112 117Q140 117 163 100Q171 95 176 101Q178 108 171 112Q142 129 112 128",
          ),
        );
      layers = {
        tail: tail(
          k,
          t,
          [
            [100, 146, 6],
            [109, 163, 7],
            [128, 173, 7.6],
            [150, 175, 7.6],
            [168, 169, 7],
            [174, 156, 5.6],
            [173.5, 144, 4],
          ],
          "M158 138H190V186H160Q164 170 158 160Z",
          back,
        ),
        wings: sail(k, t, -1, back) + sail(k, t, 1, back),
        legL: foot(k, t.limb, 83, 14),
        legR: foot(k, t.limb, 117, 14),
        body: k.form(
          BODY,
          fur(k, t, "body", 110, 174),
          (back
            ? flat("M93 106H107Q109 140 104 172H96Q91 140 93 106Z", t.stripe)
            : dot(100, 147, 16, 19, t.lit, 0.95)) +
            flat("M70 106H130V124Q100 138 70 124Z", t.shade, 0.35),
        ),
        armL: flung(-1),
        armR: flung(1),
        scarf: path(SCARF, t.p.accent) + (back ? "" : pin(t, 100)),
        earFar: ear(k, t, -1, { back }) + ear(k, t, 1, { back }),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back
          ? ""
          : eye(77, ctx.palette.glow, 9, 11) +
            eye(123, ctx.palette.glow, 9, 11),
        flame: goggles(k, t, dir),
      };
    }
    return { layers, defs: k.take() };
  },
};
