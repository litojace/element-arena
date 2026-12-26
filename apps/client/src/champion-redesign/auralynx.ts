import { mixHex } from "../champion-markings";
import {
  definitions,
  dot,
  flat,
  line,
  mirroredPath,
  path,
  ribbon,
  stone,
  type Pt,
} from "./kit";
import { arm, sided, type LimbTones } from "./limbs";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Auralynx, a monk at rest. It floats, so it sits on nothing, legs folded,
 * its two fists of crystal laid on its knees. Everything about it is still
 * but the ears.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
const BLUSH = "#ff9ccf";

function tonesOf({ palette: p }: RedesignContext) {
  const shade = mixHex(p.mid, p.dark, 0.36);
  return {
    p,
    lit: mixHex(p.light, p.mid, 0.12),
    coat: mixHex(p.light, p.mid, 0.6),
    shade,
    tuft: mixHex(p.dark, p.mid, 0.1),
    crystal: p.glow,
    crystalLit: mixHex(p.glow, "#ffffff", 0.75),
    crystalDeep: mixHex(p.glow, p.mid, 0.72),
    limb: {
      top: mixHex(p.light, p.mid, 0.66),
      base: p.mid,
      shade,
      ink: p.dark,
    } satisfies LimbTones,
  };
}
const fur = (k: Kit, t: Tones, name: string, y0: number, y1: number) =>
  k.linear(
    name,
    [88, y0, 110, y1],
    [
      [0, t.lit],
      [0.35, t.coat],
      [0.75, t.p.mid],
      [1, t.shade],
    ],
  );

// ----------------------------------------------------------------------- Fist
/** A fist grown over with crystal: five flat faces, the top one in the light. */
function fist(k: Kit, t: Tones, x: number, y: number, name: string, size = 1) {
  const at = (points: readonly Pt[]) =>
    points.map(([a, b]) => [x + a * size, y + b * size] as const);
  const face = (points: readonly Pt[], fill: string, alpha: number) =>
    flat(
      `M${at(points)
        .map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`)
        .join("L")}Z`,
      fill,
      alpha,
    );
  return k.form(
    stone(
      at([
        [-9, -18],
        [9, -19],
        [19, -6],
        [17, 11],
        [5, 18],
        [-12, 16],
        [-19, 3],
      ]),
      3.4,
    ),
    k.linear(
      name,
      [x - 12, y - 18, x + 10, y + 18],
      [
        [0, t.crystalLit],
        [0.5, t.crystal],
        [1, t.crystalDeep],
      ],
    ),
    face(
      [
        [-9, -19],
        [9, -20],
        [5, -7],
        [-8, -6],
      ],
      "#ffffff",
      0.75,
    ) +
      face(
        [
          [9, -20],
          [21, -6],
          [18, 12],
          [8, 4],
          [5, -7],
        ],
        t.p.mid,
        0.45,
      ) +
      face(
        [
          [8, 4],
          [18, 12],
          [5, 19],
          [-13, 17],
          [-6, 6],
        ],
        t.p.mid,
        0.7,
      ) +
      face(
        [
          [-9, -19],
          [-8, -6],
          [-6, 6],
          [-13, 17],
          [-20, 3],
        ],
        t.crystal,
        0.5,
      ),
  );
}

// ----------------------------------------------------------------------- Head
/**
 * A tall ear, set wide so a hat sits between the two, and the long black tuft
 * it listens with.
 */
function ear(k: Kit, t: Tones, out: number, { dx = 0, back = false } = {}) {
  const at = sided(out);
  const edge = `M${117 + dx} 66Q${121 + dx} 42 ${139 + dx} 25Q${151 + dx} 45 ${147 + dx} 78`;
  const tuft = ribbon([
    [138 + dx, 32, 4.4],
    [142 + dx, 20, 3.6],
    [148 + dx, 9, 2.4],
    [156 + dx, 2, 0.6],
  ]);
  return (
    path(at(tuft), t.tuft, ' stroke-width="1.4"') +
    k.form(
      at(`${edge}Z`),
      k.linear(
        `ear${out}${dx}`,
        [100, 26, 100, 76],
        [
          [0, t.p.mid],
          [1, t.coat],
        ],
      ),
      back
        ? dot(out > 0 ? 138 + dx : 62 - dx, 55, 5.4, 8, t.lit, 0.9) +
            flat(
              at(
                `M${127 + dx} 40L${139 + dx} 22L${149 + dx} 42Q${138 + dx} 34 ${127 + dx} 40Z`,
              ),
              t.tuft,
            )
        : flat(
            at(
              `M${125 + dx} 66Q${127 + dx} 49 ${138.5 + dx} 37Q${145 + dx} 52 ${142 + dx} 76Z`,
            ),
            t.lit,
          ) +
            line(
              at(
                `M${131 + dx} 68Q${131 + dx} 58 ${136 + dx} 50M${137 + dx} 71Q${138 + dx} 62 ${139 + dx} 56`,
              ),
              t.p.mid,
              1.7,
              0.6,
            ) +
            flat(
              at(
                `M${127 + dx} 40L${139 + dx} 22L${149 + dx} 42Q${138 + dx} 32 ${127 + dx} 40Z`,
              ),
              t.tuft,
            ),
      { outline: at(edge) },
    )
  );
}
/** The ruff is the head's own fur, hanging in two points beside the jaw. */
const HALF_HEAD =
  "Q126 55 138 68Q147 80 148 93L159 106L150 107L156 119L145 117L147 128L131 121Q117 125.5 100 125.5";
const HEAD = `M100 55${HALF_HEAD}${"Q83 125.5 69 121L53 128L55 117L44 119L50 107L41 106L52 93Q53 80 62 68Q74 55 100 55"}Z`;
const ruffRight =
  "M150 90L162 106L150 107L158 120L145 117L148 131L130 121Q142 108 138 94Z";
const ruffBars = "M147 104L141 106M147 115L139 114M140 122L134 117";
const diamond = (t: Tones, x: number, y: number) =>
  path(
    `M${x} ${y - 9}L${x + 5.6} ${y}L${x} ${y + 9}L${x - 5.6} ${y}Z`,
    t.crystal,
    ' stroke-width="1.7"',
  ) +
  flat(
    `M${x} ${y - 7}L${x - 4} ${y}L${x} ${y + 1.5}L${x + 1.6} ${y - 1}Z`,
    "#ffffff",
    0.85,
  );
const headFront = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    fur(k, t, "head", 54, 128),
    flat("M44 108Q100 134 156 108V132H44Z", t.shade, 0.3) +
      flat(ruffRight, t.lit) +
      flat(mirroredPath(ruffRight), t.lit) +
      line(ruffBars, t.tuft, 2.6, 0.85) +
      line(mirroredPath(ruffBars), t.tuft, 2.6, 0.85) +
      // The muzzle, short and broad.
      flat(
        "M100 96Q108 97 114 102Q124 108 118 116Q109 124 100 124Q91 124 82 116Q76 108 86 102Q92 97 100 96Z",
        t.lit,
        0.95,
      ) +
      line("M120 74Q126 71 132 74M80 74Q74 71 68 74", t.tuft, 2.6, 0.5) +
      dot(63, 109, 7, 4.4, BLUSH, 0.6) +
      dot(137, 109, 7, 4.4, BLUSH, 0.6),
  ) +
  flat(
    "M95 100.6Q100 99 105 100.6Q104 105 100 106.6Q96 105 95 100.6Z",
    t.tuft,
  ) +
  line(
    "M100 106.6V110M92 112Q96.5 113.6 100 110Q103.5 113.6 108 112",
    t.p.dark,
    2,
  ) +
  line("M87 108h.1M88.5 112.5h.1M113 108h.1M111.5 112.5h.1", t.p.dark, 2, 0.6) +
  diamond(t, 100, 69);
const headSide = (k: Kit, t: Tones) =>
  k.form(
    "M132 90Q132 64 110 56.5Q90 52 74 62Q62 70 58 84L52 92Q48 98 50.5 104Q51 114 62 118Q80 125 98 123L104 131L112 122L122 126L123 115L134 114L130 104L139 101Z",
    fur(k, t, "head", 54, 128),
    flat("M48 110Q94 134 138 104V134H48Z", t.shade, 0.3) +
      flat(
        "M112 84L142 101L130 104L136 115L123 115L123 128L112 122L104 133L96 122Q110 108 112 84Z",
        t.lit,
      ) +
      line(
        "M130 101L122 102M126 110L117 109M116 119L111 114",
        t.tuft,
        2.6,
        0.85,
      ) +
      flat(
        "M50 97Q62 94 72 100Q80 108 73 116Q62 120 54 115Q48 106 50 97Z",
        t.lit,
        0.95,
      ) +
      line("M76 74Q82 71 89 74", t.tuft, 2.6, 0.5) +
      dot(98, 109, 7.5, 4.6, BLUSH, 0.6),
  ) +
  flat("M49 96Q53 92.6 58.6 95Q58 100.4 53 102Q49 100.6 49 96Z", t.tuft) +
  line("M53 102L54.6 107.6Q60 111.4 67 108.6", t.p.dark, 2) +
  line("M63 103h.1M65.5 106h.1", t.p.dark, 2, 0.6) +
  diamond(t, 69, 71);
const headBack = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    fur(k, t, "head", 54, 128),
    flat("M44 104Q100 136 156 104V132H44Z", t.shade, 0.35) +
      flat(ruffRight, t.coat) +
      flat(mirroredPath(ruffRight), t.coat) +
      line(ruffBars, t.tuft, 2.6, 0.7) +
      line(mirroredPath(ruffBars), t.tuft, 2.6, 0.7) +
      line("M100 60V74M88 62L90 74M112 62L110 74", t.tuft, 2.8, 0.5),
  );

// ----------------------------------------------------------------------- Body
const spots = (t: Tones, places: readonly Pt[]) =>
  places.map(([x, y]) => dot(x, y, 2.7, 2, t.tuft, 0.55)).join("");
/** A folded leg on the viewer's right: the knee out, the shin tucked in. */
function foldedLeg(k: Kit, t: Tones, out: number, paw: boolean) {
  const at = sided(out);
  const edge =
    "M116 146Q146 140 163 153Q171 163 160 171Q138 179 104 176Q90 174 92 166Q95 160 108 161";
  return (
    k.form(
      at(`${edge}Z`),
      k.linear(
        `leg${out}`,
        [100, 142, 104, 178],
        [
          [0, t.limb.top],
          [0.5, t.limb.base],
          [1, t.limb.shade],
        ],
      ),
      flat(at("M92 170Q130 178 168 160V182H92Z"), t.shade, 0.45) +
        spots(t, out > 0 ? [[150, 160]] : [[50, 160]]),
      { outline: at(edge) },
    ) + (paw ? line(at("M97 166v6M103 165.6v7"), t.limb.ink, 1.8, 0.7) : "")
  );
}
/** A bobbed tail: a lynx's, black at its end. */
const bob = (k: Kit, t: Tones, x: number, y: number) =>
  k.form(
    `M${x - 9} ${y - 8}Q${x + 6} ${y - 16} ${x + 18} ${y - 13}Q${x + 26} ${y - 9} ${x + 23} ${y - 1}Q${x + 16} ${y + 9} ${x - 6} ${y + 9}Z`,
    fur(k, t, "tail", y - 22, y + 22),
    flat(
      `M${x + 11} ${y - 20}H${x + 34}V${y + 14}H${x + 14}Q${x + 17} ${y - 2} ${x + 11} ${y - 20}Z`,
      t.tuft,
    ),
    {
      outline: `M${x - 6} ${y - 9.4}Q${x + 6} ${y - 16} ${x + 18} ${y - 13}Q${x + 26} ${y - 9} ${x + 23} ${y - 1}Q${x + 16} ${y + 9} ${x - 4} ${y + 9}`,
    },
  );

/** From behind it hangs over the seat, short, with its black end down. */
const bobBehind = (k: Kit, t: Tones) => {
  const edge = "M91 147Q87 158 91 166Q100 173 109 166Q113 158 109 147";
  return k.form(
    `${edge}Q100 141 91 147Z`,
    k.linear(
      "tail",
      [100, 142, 100, 162],
      [
        [0, mixHex(t.coat, t.p.mid, 0.6)],
        [1, t.p.mid],
      ],
    ),
    flat("M84 160L92 157.5L100 160L108 157.5L116 160V176H84Z", t.tuft),
    { outline: edge },
  );
};

export const auralynxRedesign: Redesign = {
  palette: {
    light: "#eef1ff",
    mid: "#7b95f6",
    dark: "#202a58",
    glow: "#bdf0ff",
    accent: "#1a1f3d",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: bob(k, t, 128, 158),
        armL:
          arm(k, t.limb, "armL", "M88 118Q72 126 62 140L72 152Q88 144 98 130") +
          fist(k, t, 58, 148, "fistL", 0.86),
        legL: "",
        legR: k.form(
          "M120 146Q96 138 66 150Q50 158 56 169Q66 178 100 177H128Q142 172 138 158Z",
          k.linear(
            "leg",
            [96, 142, 104, 178],
            [
              [0, t.limb.top],
              [0.5, t.limb.base],
              [1, t.limb.shade],
            ],
          ),
          flat("M50 168Q94 178 144 162V184H50Z", t.shade, 0.45) +
            spots(t, [
              [116, 158],
              [126, 164],
            ]),
          {
            outline:
              "M112 142Q90 140 66 150Q50 158 56 169Q66 178 100 177H128Q142 172 138 158Q135 150 128 147",
          },
        ),
        body: k.form(
          "M80 116Q100 106 118 114Q132 130 132 150Q130 164 116 168H88Q74 160 72 144Q72 128 80 116Z",
          fur(k, t, "body", 110, 176),
          flat("M70 108H92Q98 130 90 160L72 160Z", t.lit, 0.9) +
            flat("M66 104H134V122Q98 138 66 124Z", t.shade, 0.35) +
            spots(t, [
              [118, 130],
              [124, 142],
              [112, 144],
            ]),
        ),
        armR:
          arm(
            k,
            t.limb,
            "armR",
            "M100 118Q88 128 76 142L88 156Q104 148 116 130",
          ) + fist(k, t, 77, 150, "fistR"),
        earFar: ear(k, t, 1, { dx: -44 }),
        ears: ear(k, t, 1, { dx: -22 }),
        head: headSide(k, t),
        eyes: eye(82, ctx.palette.glow, 9, 10.6),
      };
    } else {
      const back = dir === "up";
      const resting = (out: number) =>
        arm(
          k,
          t.limb,
          `arm${out}`,
          sided(out)("M122 118Q140 126 150 140L136 152Q124 142 116 132"),
        ) + fist(k, t, 100 + out * 47, 147, `fist${out}`);
      layers = {
        tail: back ? bobBehind(k, t) : bob(k, t, 118, 158),
        legL: foldedLeg(k, t, -1, false),
        legR: foldedLeg(k, t, 1, !back),
        body: k.form(
          "M80 115Q100 107 120 115Q130 132 128 150Q126 164 112 167H88Q74 164 72 150Q70 132 80 115Z",
          fur(k, t, "body", 110, 176),
          (back
            ? spots(t, [
                [88, 132],
                [100, 137],
                [112, 132],
                [84, 146],
                [116, 146],
              ])
            : flat(
                "M84 106H116Q124 134 114 162H86Q76 134 84 106Z",
                t.lit,
                0.9,
              )) + flat("M66 104H134V121Q100 138 66 121Z", t.shade, 0.35),
        ),
        armL: resting(-1),
        armR: resting(1),
        earFar: ear(k, t, -1, { back }) + ear(k, t, 1, { back }),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back
          ? ""
          : eye(77, ctx.palette.glow, 9, 10.6) +
            eye(123, ctx.palette.glow, 9, 10.6),
      };
    }
    return { layers, defs: k.take() };
  },
};
