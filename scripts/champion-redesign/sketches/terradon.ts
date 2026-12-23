// Three quick directions for Terradon, front view only (the sheet of
// sketches; the chosen one is finished in champion-redesign/terradon.ts).
import {
  definitions,
  dot,
  flat,
  line,
  oval,
  path,
  smooth,
  stone,
  type Pt,
} from "../../../apps/client/src/champion-redesign/kit";
import type {
  Redesign,
  RedesignContext,
} from "../../../apps/client/src/champion-redesign/registry";

const palette = {
  light: "#f6e3b0",
  mid: "#cda75c",
  dark: "#3f2c1c",
  glow: "#8fd36a",
  accent: "#7e6a55",
};
const BLUSH = "#ff8f7a";

function sprout() {
  return (
    line("M100 62Q98 50 101 38", "#5aa64a", 3.4) +
    path("M100 52Q84 40 76 48Q86 60 100 52Z", "#8fd36a") +
    path("M100 46Q114 30 126 38Q114 50 100 46Z", "#a5e07c") +
    [0, 1, 2, 3, 4]
      .map((i) =>
        dot(
          101 + Math.cos((i * 2 * Math.PI) / 5) * 3.8,
          36 + Math.sin((i * 2 * Math.PI) / 5) * 3.8,
          3.2,
          3.2,
          "#ffb3d1",
        ),
      )
      .join("") +
    dot(101, 36, 2.3, 2.3, "#fff3a0")
  );
}
/** A tortoise's face: broad jaw, flat crown, a beaked upper lip. */
function face(k: ReturnType<typeof definitions>, r = 1) {
  const d = `M${100 - 28 * r} 62Q100 50 ${100 + 28 * r} 62Q${100 + 39 * r} 72 ${100 + 40 * r} 92Q${100 + 40 * r} 112 ${100 + 22 * r} 119Q100 124 ${100 - 22 * r} 119Q${100 - 40 * r} 112 ${100 - 40 * r} 92Q${100 - 39 * r} 72 ${100 - 28 * r} 62Z`;
  const fill = k.radial(
    "skin",
    [84, 66, 74],
    [
      [0, "#fbeec4"],
      [0.5, "#dfbd72"],
      [1, "#a87a3f"],
    ],
  );
  return k
    .form(
      d,
      fill,
      flat("M50 104Q100 134 150 104L150 130H50Z", "#8a5a34", 0.22) +
        flat("M88 58L100 55L112 58L108 68L92 68Z", "#b98a4c", 0.35) +
        flat("M74 62L84 59L88 69L78 74L70 71Z", "#b98a4c", 0.28) +
        flat("M126 62L116 59L112 69L122 74L130 71Z", "#b98a4c", 0.28) +
        dot(68, 111, 9, 5, BLUSH, 0.45) +
        dot(132, 111, 9, 5, BLUSH, 0.45),
    )
    .concat(line("M91 107Q96 111 100 108.5Q104 111 109 107", "#3f2c1c", 2.1))
    .concat(line("M96.5 101v1.6M103.5 101v1.6", "#3f2c1c", 1.9, 0.7));
}
function limbs(k: ReturnType<typeof definitions>) {
  const skin = k.linear(
    "limb",
    [0, 124, 0, 176],
    [
      [0, "#e9cb85"],
      [1, "#a5773e"],
    ],
  );
  const foot = (x: number) =>
    path(
      `M${x - 11} 150Q${x - 15} 164 ${x - 15} 171Q${x} 178 ${x + 15} 171Q${x + 15} 162 ${x + 11} 150Z`,
      skin,
    ) +
    [-8.5, 0, 8.5]
      .map((o) =>
        flat(
          `M${x + o - 3.4} 174Q${x + o} 166.5 ${x + o + 3.4} 174Q${x + o} 176.5 ${x + o - 3.4} 174Z`,
          "#fff0cf",
        ),
      )
      .join("");
  const arm = (s: number) => {
    const x = (v: number) => 100 + s * v;
    return (
      path(
        `M${x(24)} 122Q${x(44)} 124 ${x(44)} 142Q${x(43)} 156 ${x(33)} 157Q${x(22)} 157 ${x(22)} 144Z`,
        skin,
      ) +
      line(`M${x(29)} 154v3M${x(34)} 154.5v3M${x(39)} 153v3`, "#fff0cf", 2.6) +
      line(
        `M${x(31)} 130q${s * 5} 4 ${s * 10} 0M${x(29)} 138q${s * 6} 4 ${s * 12} 0`,
        "#8a5a34",
        1.6,
        0.6,
      )
    );
  };
  return { legL: foot(84), legR: foot(116), armL: arm(-1), armR: arm(1) };
}
function belly(k: ReturnType<typeof definitions>) {
  return k.form(
    "M74 118Q100 108 126 118Q133 138 124 156Q100 168 76 156Q67 138 74 118Z",
    k.linear(
      "belly",
      [0, 112, 0, 164],
      [
        [0, "#fff3cf"],
        [1, "#dcb872"],
      ],
    ),
    line(
      "M100 112V166M68 128Q100 134 132 128M68 144Q100 151 132 144",
      "#a5773e",
      2,
      0.55,
    ) + flat("M66 108H134V121Q100 132 66 121Z", "#6b4327", 0.3),
  );
}

/** A: the shell is a mountain it carries, twin peaks behind its head. */
export const mountain: Redesign = {
  palette,
  draw({ prefix, eye, palette: p }: RedesignContext) {
    const k = definitions(prefix);
    const rock = k.linear(
      "rock",
      [60, -20, 110, 170],
      [
        [0, "#b58a66"],
        [0.5, "#85604a"],
        [1, "#533a30"],
      ],
    );
    const outline: Pt[] = [
      [36, 158],
      [12, 142],
      [6, 118],
      [16, 92],
      [28, 70],
      [38, 34],
      [50, 4],
      [62, -16],
      [76, 2],
      [90, 30],
      [108, 34],
      [122, 18],
      [138, 4],
      [152, 20],
      [164, 48],
      [176, 76],
      [188, 98],
      [194, 120],
      [186, 142],
      [164, 158],
    ];
    const shell = k.form(
      stone(outline, 7),
      rock,
      // The lit and the shaded face of each peak.
      flat("M62 -18L76 2L92 32L84 60L70 44L74 26L64 14Z", "#4a332b", 0.4) +
        flat(
          "M138 2L152 20L166 50L178 80L160 74L150 52L146 34L136 24Z",
          "#4a332b",
          0.4,
        ) +
        flat("M62 -18L38 34L50 40L56 20L64 14Z", "#e2bd92", 0.45) +
        flat("M138 2L122 18L112 36L128 40L136 24Z", "#e2bd92", 0.4) +
        // Snow on the peaks.
        flat("M62 -20L42 24L50 18L55 27L62 15L69 25L74 14L84 24Z", "#fffaf0") +
        flat("M138 0L122 20L130 18L136 27L142 18L150 24L156 22Z", "#fffaf0") +
        // Meadow over the lower slopes.
        flat(
          "M0 120Q4 92 18 84Q28 72 36 80Q46 66 56 76L70 70L130 70Q146 64 154 76Q168 70 178 84Q194 92 200 120L200 126Q190 122 184 130Q176 118 166 126L34 126Q22 118 14 130Q8 122 0 126Z",
          "#79bf58",
        ) +
        flat(
          "M4 104Q20 84 36 84Q52 76 60 82L60 90Q40 86 26 98Q12 104 6 116Z",
          "#b4ea8c",
          0.8,
        ),
    );
    // The shell's rim: the row of plates a tortoise's shell ends in.
    const rim = [-3, -2, -1, 1, 2, 3]
      .map((i) => {
        const s = Math.sign(i),
          n = Math.abs(i),
          x = (v: number) => 100 + s * v;
        const plate: Pt[] =
          n === 1
            ? [
                [x(40), 146],
                [x(62), 142],
                [x(66), 160],
                [x(44), 166],
              ]
            : n === 2
              ? [
                  [x(62), 142],
                  [x(80), 128],
                  [x(94), 142],
                  [x(68), 160],
                ]
              : [
                  [x(80), 128],
                  [x(86), 108],
                  [x(99), 112],
                  [x(97), 138],
                ];
        return path(stone(plate, 5), "#c9a06a");
      })
      .join("");
    const L = limbs(k);
    return {
      layers: {
        ...L,
        wings: shell + rim,
        body: belly(k),
        head: face(k, 0.95),
        eyes: eye(80, p.glow, 9.6, 11.6) + eye(120, p.glow, 9.6, 11.6),
        flame: sprout(),
      },
      defs: k.take(),
    };
  },
};

/** B: a mesa. A banded canyon dome, four-square and low, on all fours. */
export const mesa: Redesign = {
  palette,
  draw({ prefix, eye, palette: p }: RedesignContext) {
    const k = definitions(prefix);
    const dome =
      "M10 150Q0 120 14 92L26 86L30 62L48 54L54 32L78 24L122 24L146 32L152 54L170 62L174 86L186 92Q200 120 190 150Q150 168 100 168Q50 168 10 150Z";
    const shell = k.form(
      dome,
      "#b4683f",
      [
        ["M0 24H200V44Q150 52 100 44Q50 38 0 46Z", "#eebd84"],
        [
          "M0 60Q50 52 100 60Q150 66 200 58V74Q150 82 100 76Q50 70 0 76Z",
          "#dd8f56",
        ],
        [
          "M0 92Q50 84 100 92Q150 98 200 90V104Q150 112 100 106Q50 100 0 108Z",
          "#f1c892",
        ],
        ["M0 126Q50 118 100 126Q150 132 200 124V170H0Z", "#87472e"],
      ]
        .map(([d, c]) => flat(d, c))
        .join("") +
        flat("M150 20L200 90V170H140Q176 120 150 20Z", "#3f2c1c", 0.28) +
        flat(
          "M44 20H156L146 40Q134 34 128 42Q116 34 104 42Q92 34 80 42Q68 34 62 42L52 38Z",
          "#79bf58",
        ),
    );
    const L = limbs(k);
    return {
      layers: {
        legL: L.legL,
        legR: L.legR,
        armL: `<g transform="translate(-12 12)">${L.armL}</g>`,
        armR: `<g transform="translate(12 12)">${L.armR}</g>`,
        wings: shell,
        body: belly(k),
        head: face(k, 1),
        eyes: eye(79, p.glow, 10, 12) + eye(121, p.glow, 10, 12),
        flame: sprout(),
      },
      defs: k.take(),
    };
  },
};

/** C: still in bed. The face looks out of a boulder worn like a hood. */
export const hood: Redesign = {
  palette,
  draw({ prefix, eye, palette: p }: RedesignContext) {
    const k = definitions(prefix);
    const rock = k.radial(
      "rock",
      [66, 40, 150],
      [
        [0, "#c39a74"],
        [0.55, "#80604c"],
        [1, "#47322a"],
      ],
    );
    const L = limbs(k);
    const cowl = k.form(
      stone(
        [
          [54, 118],
          [44, 96],
          [48, 66],
          [62, 44],
          [86, 32],
          [116, 32],
          [140, 46],
          [152, 68],
          [156, 96],
          [146, 118],
          [120, 128],
          [80, 128],
        ],
        10,
      ),
      rock,
      line(
        "M72 40L80 58M128 40L120 58M48 76L62 82M152 76L138 82",
        "#3f2c1c",
        2.2,
        0.6,
      ) +
        flat(
          "M44 62Q60 30 100 28Q140 30 158 64Q146 54 136 58Q126 46 114 52Q100 42 86 52Q74 46 64 58Q54 54 44 62Z",
          "#79bf58",
        ),
    );
    return {
      layers: {
        ...L,
        wings: path(
          smooth([
            [40, 158],
            [24, 130],
            [44, 100],
            [100, 90],
            [156, 100],
            [176, 130],
            [160, 158],
            [100, 168],
          ]),
          rock,
        ),
        body: belly(k),
        head:
          cowl +
          `<g transform="translate(18 18) scale(.82)">${face(k, 0.98)}</g>`,
        eyes: `<g transform="translate(18 18) scale(.82)">${eye(79, p.glow, 10, 12)}${eye(121, p.glow, 10, 12)}</g>`,
        flame: `<g transform="translate(0 -12)">${sprout()}</g>`,
      },
      defs: k.take(),
    };
  },
};
void oval;
