import { smiling } from "../art/mouths";
import { mixHex } from "../champion-markings";
import { commonMarks } from "../skins/common-marks";
import {
  airLight,
  definitions,
  dot,
  flat,
  line,
  onItsSide,
  oval,
  path,
} from "./kit";
import { jointsOf } from "./plush/joints";
import { LOW_FORWARD, softly } from "./plush/limb-motion";
import { IN_PAWS, raisedArms } from "./plush/raised-arm";
import type {
  Layers,
  Redesign,
  RedesignContext,
  RedesignView,
} from "./registry";
import {
  SUNBARA_CUT,
  SUNBARA_GIRTH,
  SUNBARA_ROBE,
  sunbaraSleeves,
} from "./sunbara-dress";

/**
 * Sunbara, lit by its own sun. One idea: the yuzu on its head is a small
 * sun, and everything below is lit by it: cream at the crown, apricot down
 * the coat, ember at the feet. A capybara is a loaf, so it is one: a long
 * blunt snout, small ears set far back, a barrel of a body and no neck.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
const BLUSH = "#ff8a72";
const TOWEL = "#fffdf6";

/** Every tone comes from the palette worn, so a skin recolors all of it. */
function tonesOf({ palette: p, replaced, skin }: RedesignContext) {
  return {
    p,
    /** What the skin says of the fruit, its sun and their light. */
    sun: commonMarks(skin).sun,
    /** No sun on its head, no sunlight on its fur (a hat in its place). */
    sunless: replaced.includes("flame"),
    lit: mixHex(p.light, "#ffffff", 0.35),
    coat: mixHex(p.light, p.mid, 0.5),
    ember: mixHex(p.mid, p.dark, 0.3),
    deep: mixHex(p.mid, p.dark, 0.52),
    snout: mixHex(p.light, "#ffffff", 0.15),
    nose: mixHex(p.mid, p.dark, 0.42),
  };
}
/** Short strokes of coarse fur. */
const ticks = (t: Tones, d: string) => line(d, t.deep, 1.7, 0.42);

// ----------------------------------------------------------------------- Sun
/** The yuzu: a fruit that is a sun, short soft rays all round it. */
function sun(k: Kit, t: Tones, dir: RedesignView) {
  const x = dir === "left" ? 99 : 100;
  // It rests on the crown: no ray under it, and its foot on the fur.
  const y = 41.5,
    r = 14;
  const glow = k.radial(
    "sun",
    [x, y, 36],
    [
      [0, mixHex(t.p.glow, "#ffffff", 0.6), 0.95],
      [0.5, t.p.glow, 0.5],
      [1, t.p.glow, 0],
    ],
  );
  const [lit, peel, shade] = t.sun?.fruit ?? [
    "#fff6b8",
    mixHex(t.p.accent, "#ffffff", 0.12),
    mixHex(t.p.accent, "#d9560c", 0.6),
  ];
  const skin = k.radial(
    "yuzu",
    [x - 5, y - 6, 25],
    [
      [0, lit],
      [0.42, peel],
      [1, shade],
    ],
  );
  const pores = t.sun?.pores ?? "#c9600f",
    ray = t.sun?.rays ?? mixHex(t.p.glow, t.p.accent, 0.3);
  const at = (rad: number, a: number) =>
    `${(x + Math.cos(a) * rad).toFixed(1)} ${(y + Math.sin(a) * rad).toFixed(1)}`;
  const count = 10,
    step = (Math.PI * 2) / count;
  const corona = [...Array(count).keys()]
    .map((i) => {
      const a = i * step - Math.PI / 2;
      const under = Math.sin(a) > 0.7;
      const p = (off: number, rad: number) =>
        at(r + (under ? 0 : rad), a + off);
      return `${i ? "L" : "M"}${p(-step / 2, 2.6)}Q${p(-0.17, 3.4)} ${p(-0.12, 7)}Q${p(-0.07, 10.6)} ${p(0, 10.6)}Q${p(0.07, 10.6)} ${p(0.12, 7)}Q${p(0.17, 3.4)} ${p(step / 2, 2.6)}`;
    })
    .join("");
  return (
    airLight(x, y, 36, glow) +
    path(`${corona}Z`, ray, ' stroke-width="1.8"') +
    oval(x, y + 0.5, r, r * 0.95, skin) +
    // Peel: a few pores, a dimple where the stalk was, a crescent of light.
    [
      [5, 5],
      [-1, 8],
      [8, -1],
    ]
      .map(([dx, dy]) => dot(x + dx, y + dy, 0.9, 0.9, pores, 0.55))
      .join("") +
    line(
      `M${x - 9} ${y - 2}Q${x - 8} ${y - 9} ${x - 1} ${y - 10}`,
      "#ffffff",
      3,
      0.85,
    ) +
    onItsSide(
      path(
        `M${x + 1} ${y - 12.5}Q${x + 6} ${y - 25} ${x + 20} ${y - 22}Q${x + 15} ${y - 10} ${x + 1} ${y - 12.5}Z`,
        "#7cc46a",
      ) +
        line(
          `M${x + 4} ${y - 14}Q${x + 10} ${y - 19} ${x + 15} ${y - 20}`,
          "#3f8a45",
          1.4,
          0.8,
        ),
      dir,
    )
  );
}
/** The sun's light on the coat, falling off with the distance from it. */
const sunlit = (t: Tones) => mixHex(t.p.glow, "#ffffff", 0.45);
/** Half clear, so the coat shows through; a skin's own light is laid solid. */
const crownStops = (t: Tones): [number, string, number][] =>
  t.sun
    ? [
        [0.4, t.sun.fringe[0], 1],
        [0.85, t.sun.fringe[1], 1],
      ]
    : [
        [0.45, sunlit(t), 0.85],
        [1, t.p.glow, 0.12],
      ];
/**
 * Where it falls on the head: a pool on the crown that ends in locks of fur,
 * and the small dark spot where the fruit sits.
 */
const crownLight = (k: Kit, t: Tones, x: number) =>
  t.sunless
    ? ""
    : flat(
        `M${x - 52} 40H${x + 52}V74L${x + 45} 86L${x + 40} 75L${x + 32} 84L${x + 26} 73L${x + 17} 80L${x + 9} 71L${x} 77L${x - 9} 71L${x - 17} 80L${x - 26} 73L${x - 32} 84L${x - 40} 75L${x - 45} 86L${x - 52} 74Z`,
        k.radial(
          "crown",
          [x, 46, 54],
          [[0, "#ffffff", 0.98], ...crownStops(t)],
        ),
      ) + dot(x, 56.5, 11, 3.2, t.ember, 0.55);
/** Where it catches the shoulders and the rump below. */
const shoulderLight = (t: Tones, d: string) =>
  t.sunless ? "" : t.sun ? flat(d, t.sun.fringe[1]) : flat(d, sunlit(t), 0.62);
/** The coat, from the light at the crown down. */
const headFur = (k: Kit, t: Tones) =>
  k.linear(
    "fur",
    [96, 52, 108, 128],
    [
      [0, t.lit],
      [0.4, t.coat],
      [0.8, t.p.mid],
      [1, t.ember],
    ],
  );
const coatFur = (k: Kit, t: Tones) =>
  k.linear(
    "coat",
    [92, 110, 108, 174],
    [
      [0, t.coat],
      [0.45, t.p.mid],
      [1, t.ember],
    ],
  );

// ---------------------------------------------------------------------- Head
/** A small round-cornered ear, set far back on the corner of the head. */
function ear(k: Kit, t: Tones, x: number, y: number, out: number) {
  const X = (v: number) => x + out * v;
  const edge = `M${X(-9)} ${y + 12}Q${X(-10)} ${y - 5} ${X(-1)} ${y - 7}Q${X(9)} ${y - 7} ${X(9)} ${y + 3}Q${X(9)} ${y + 9} ${X(5)} ${y + 13}`;
  return (
    k.form(
      `${edge}Z`,
      k.linear(
        `ear${x}`,
        [x, y - 8, x, y + 14],
        [
          [0, t.lit],
          [1, t.coat],
        ],
      ),
      "",
      { outline: edge },
    ) +
    flat(
      `M${X(-4)} ${y + 10}Q${X(-5)} ${y - 1} ${X(0)} ${y - 2}Q${X(5)} ${y - 2} ${X(5)} ${y + 4}Q${X(5)} ${y + 8} ${X(2)} ${y + 11}Z`,
      t.nose,
      0.6,
    )
  );
}
function headFront(k: Kit, t: Tones) {
  // Taller than it is round, widest at the jaw, in full cheeks.
  const d =
    "M75 58.5Q87 54.5 100 54.5Q113 54.5 125 58.5Q139 63 141.5 80Q143 92 148 101Q153 109 149.5 114.5Q147 114 145.5 112.5Q146.5 118.5 141 120Q138 119.5 136 117.5Q122 126 100 126Q78 126 64 117.5Q62 119.5 59 120Q53.5 118.5 54.5 112.5Q53 114 50.5 114.5Q47 109 52 101Q57 92 58.5 80Q61 63 75 58.5Z";
  const snout =
    "M82 85Q100 79 118 85Q121 93 129 100Q137 107 133 117Q124 131 100 131Q76 131 67 117Q63 107 71 100Q79 93 82 85Z";
  return (
    k.form(
      d,
      headFur(k, t),
      crownLight(k, t, 100) +
        flat("M50 108Q60 128 100 128Q140 128 150 108V132H50Z", t.ember, 0.45) +
        flat(snout, t.snout, 0.96) +
        flat(
          "M70 116Q100 130 130 116Q128 130 100 130Q72 130 70 116Z",
          t.p.mid,
          0.4,
        ) +
        // A capybara's broad nose, high on the snout.
        flat(
          "M83 95Q85 86.5 100 86.5Q115 86.5 117 95Q117.5 104.5 108 105.5Q100 104 92 105.5Q82.5 104.5 83 95Z",
          t.nose,
          0.85,
        ) +
        flat(
          "M90 90.5Q100 87.5 110 90.5Q104 93 100 93Q96 93 90 90.5Z",
          "#ffffff",
          0.4,
        ) +
        dot(64, 107, 7.5, 5, BLUSH, 0.6) +
        dot(136, 107, 7.5, 5, BLUSH, 0.6),
    ) +
    ticks(t, "M80 70l1 5M91 67l.5 5M109 67l-.5 5M120 70l-1 5") +
    line("M88.5 96q3.4 .5 4 4M111.5 96q-3.4 .5 -4 4", t.p.dark, 2.7) +
    smiling(
      line(
        "M100 105.5V113M88 112.5Q94 118.6 100 113.4Q106 118.6 112 112.5",
        t.p.dark,
        2.1,
      ),
      [100, 113, 9],
      t.p.dark,
    )
  );
}
function headSide(k: Kit, t: Tones) {
  // The profile that says capybara: a flat brow running into a deep,
  // square-ended snout.
  const d =
    "M129 88Q130 62 110 56.5Q96 53.5 82 59L58 73Q46 78 44.5 88L43 104Q43 115 52 119Q74 127 100 124.5Q111 123.5 118 119.5Q121 122 125 121.5Q128 118 126.5 113.5Q129.5 114.5 132 113Q134 107 129.5 100Q129.8 94 129 88Z";
  return (
    k.form(
      d,
      headFur(k, t),
      crownLight(k, t, 100) +
        flat("M40 110Q70 126 132 106V130H40Z", t.ember, 0.42) +
        flat(
          "M62 70Q74 78 74 92Q82 102 78 116Q66 126 40 118V76Z",
          t.snout,
          0.94,
        ) +
        flat("M44 112Q60 122 78 114Q72 128 44 122Z", t.p.mid, 0.4) +
        flat("M40 82Q46 74 57 76Q62 84 57 93Q50 97 40 95Z", t.nose, 0.85) +
        dot(96, 111, 8, 5, BLUSH, 0.6),
    ) +
    ticks(t, "M88 66l1 5M99 63l1 5M116 70l-1 5M121 84l-2 5") +
    line("M50 84.5q3 1.5 2 5", t.p.dark, 2.7) +
    smiling(
      line("M47.5 108Q54 113.5 60 110Q64 109.5 67 106", t.p.dark, 2.1),
      [57, 109, 9.6],
      t.p.dark,
      true,
    )
  );
}
const headBack = (k: Kit, t: Tones) =>
  k.form(
    "M75 58.5Q87 54.5 100 54.5Q113 54.5 125 58.5Q139 63 141.5 80Q143 92 148 101Q153 109 149.5 114.5Q147 114 145.5 112.5Q146.5 118.5 141 120Q138 119.5 136 117.5Q122 124.5 100 124.5Q78 124.5 64 117.5Q62 119.5 59 120Q53.5 118.5 54.5 112.5Q53 114 50.5 114.5Q47 109 52 101Q57 92 58.5 80Q61 63 75 58.5Z",
    headFur(k, t),
    crownLight(k, t, 100) +
      flat("M50 104Q100 130 150 104V130H50Z", t.ember, 0.45) +
      ticks(
        t,
        "M78 74l1.5 6M92 71l.5 6M108 71l-.5 6M122 74l-1.5 6M84 90l1.5 6M100 88v6M116 90l-1.5 6M92 105l.5 5M108 105l-.5 5",
      ),
  );

// ---------------------------------------------------------------------- Body
/** A broad webbed foot. */
const foot = (k: Kit, t: Tones, x: number) =>
  k.form(
    `M${x - 12} 150Q${x - 17} 162 ${x - 17} 170Q${x - 16} 176.5 ${x} 176.5Q${x + 16} 176.5 ${x + 17} 170Q${x + 17} 162 ${x + 12} 150Z`,
    k.linear(
      "foot",
      [0, 156, 0, 178],
      [
        [0, t.deep],
        [1, t.ember],
      ],
    ),
    flat(
      `M${x - 13} 172Q${x} 166 ${x + 13} 172L${x + 11} 175H${x - 11}Z`,
      t.p.mid,
      0.6,
    ) + line(`M${x - 5.5} 171v5M${x + 5.5} 171v5`, t.p.dark, 1.9, 0.65),
  );
/** Paws rest together on the belly: nothing here is in a hurry. */
function pawFront(k: Kit, t: Tones, out: number) {
  const X = (v: number) => 100 + out * v;
  return (
    k.form(
      `M${X(30)} 118Q${X(48)} 124 ${X(47)} 142Q${X(43)} 156 ${X(26)} 156.5Q${X(12)} 156 ${X(11)} 149.5Q${X(11)} 143.5 ${X(20)} 142.5Q${X(27)} 141 ${X(27)} 132Z`,
      coatFur(k, t),
      flat(
        `M${X(22)} 112H${X(54)}V124Q${X(40)} 130 ${X(22)} 126Z`,
        t.ember,
        0.35,
      ) +
        shoulderLight(
          t,
          `M${X(38)} 114L${X(56)} 124L${X(50)} 146L${X(45)} 134L${X(42)} 141L${X(38)} 128L${X(34)} 132Z`,
        ) +
        ticks(t, `M${X(39)} 134l${-out} 5M${X(35)} 143l${-out} 4`),
    ) +
    line(
      `M${X(12.5)} 148h${out * 4.5}M${X(13.5)} 152.5h${out * 4.5}`,
      t.p.dark,
      1.7,
      0.65,
    )
  );
}
const pawSide = (
  k: Kit,
  t: Tones,
  x: number,
  tip: number,
  sleeveless = false,
) => {
  // The shoulder melts into the barrel: no line across the top of the arm. Over
  // a garment it comes down from under the chin, with a line on both sides.
  const [from, to] = sleeveless
    ? [
        `M${x + 7} 112Q${x + 10} 117 ${x + 10} 124`,
        `Q${x - 6} 129 ${x - 6} 112`,
      ]
    : [`M${x + 10} 124`, ""];
  const arm = `${from}Q${x + 11} 146 ${tip + 8} 154Q${tip - 2} 159 ${tip - 8} 153Q${tip - 9} 146 ${x - 9} 138${to}`;
  return (
    k.form(
      sleeveless ? `${arm}Z` : `${arm}L${x - 8} 126Z`,
      coatFur(k, t),
      ticks(t, `M${x + 1} 132l-2 5M${x - 2} 142l-3 4`),
      { outline: arm },
    ) + line(`M${tip - 7} 150h4.5M${tip - 5.5} 154.5h4.5`, t.p.dark, 1.7, 0.65)
  );
};

/** The bath towel round its neck, one coral line woven along it. */
const weave = (d: string) => line(d, "#ff8f6b", 2.3, 0.95);
const towelLoop = (d: string, k: Kit, t: Tones, shade: string) =>
  k.form(d, TOWEL, flat(shade, t.p.mid, 0.32));

export const sunbaraRedesign: Redesign = {
  palette: {
    light: "#fff2d2",
    mid: "#f5b374",
    dark: "#66361b",
    glow: "#ffe066",
    accent: "#ffb52e",
  },
  garmentCut: SUNBARA_CUT,
  armsUnder: "behind",
  // What its costumes give it (skins/tailored/hugged.ts).
  hugsHeld: "on-top",
  longCut: SUNBARA_ROBE,
  girth: SUNBARA_GIRTH,
  groundDrop: 4.9,
  // Its long muzzle hangs over the chest: the paw stays below it.
  limbSwing: (turn, { lateral }) =>
    lateral ? softly(turn, LOW_FORWARD) : turn,
  armReach: { slide: 5, length: 1.35 },
  raisedArms: ["down", "left", "up"],
  // Its raised arm is drawn as long as it is to be.
  raisedGrows: 1,
  // Its paws, folded on the belly.
  armSeat: {
    down: { ...IN_PAWS.down!, rest: [118, 155] },
    left: { ...IN_PAWS.left!, rest: [85, 156] },
  },
  // Clear of the fringe, which lies over the face.
  lowBrow: 2.8,
  // The rig's joints, on the shoulders and hips of this body.
  pivots: jointsOf({
    arm: [134, 124],
    leg: [121, 156],
    side: {
      arm: [111, 127],
      farArm: [83, 127],
      legs: [
        [86, 156],
        [116, 156],
      ],
    },
  }),
  castHand: {
    down: { part: "armR", at: [116, 150] },
    left: { part: "armR", at: [88, 152] },
    up: { part: "armR", at: [140, 148] },
  },
  draw(ctx) {
    const { dir, eye, prefix, leftNear, sleeve } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        armL: pawSide(k, t, 82, 66),
        legL: foot(k, t, 86),
        legR: foot(k, t, 116),
        body:
          // The barrel: deep in the belly, round in the rump.
          k.form(
            "M80 114Q104 104 126 112Q142 119 147 133Q153.5 139 153 146Q150.5 147 148.5 146Q156 153 154 161Q151 161.5 148.5 159.5Q151 168 144 171.5Q140 171 137.5 168.5Q106 177 80 170Q64 162 66 144Q68 124 80 114Z",
            coatFur(k, t),
            dot(80, 150, 22, 25, t.snout, 0.92) +
              flat("M60 104H152V122Q104 140 60 124Z", t.ember, 0.4) +
              flat("M150 128Q140 164 96 176H156Z", t.ember, 0.5) +
              shoulderLight(
                t,
                "M124 106Q148 114 158 142L148 141L145 147L140 135L134 140L130 127L124 130Z",
              ) +
              ticks(
                t,
                "M124 130l-2 5M136 140l-2 5M122 148l-2 5M134 156l-3 4M114 160l-2 4",
              ),
          ),
        armR: pawSide(k, t, 110, 92, !!ctx.sleeveless),
        scarf:
          towelLoop(
            "M74 113Q100 125 130 110L132 124Q100 142 73 127Z",
            k,
            t,
            "M70 124Q100 140 134 121V134H70Z",
          ) +
          weave("M74 120.5Q100 134.5 131 118") +
          (leftNear
            ? path("M116 124L123 153L110 156L105 129Z", TOWEL) +
              weave("M109.5 149.5L121.5 147")
            : ""),
        earFar: ear(k, t, 98, 57, 1),
        ears: ear(k, t, 118, 61, 1),
        head: headSide(k, t),
        eyes: eye(85, ctx.palette.glow, 8.8, 11),
        flame: sun(k, t, dir),
      };
    } else {
      const back = dir === "up";
      layers = {
        legL: foot(k, t, 79),
        legR: foot(k, t, 121),
        body: k.form(
          "M68 116Q100 104 132 116Q148 127 150.5 144Q156 153 153.5 160.5Q150.5 160.5 148.5 158.5Q151 167 145 171Q141 171 138.5 168.5Q100 177 61.5 168.5Q59 171 55 171Q49 167 51.5 158.5Q49.5 160.5 46.5 160.5Q44 153 49.5 144Q52 127 68 116Z",
          coatFur(k, t),
          (back
            ? ticks(
                t,
                "M76 138l1 5M100 136v5M124 138l-1 5M66 150l1.5 5M88 150l.5 5M112 150l-.5 5M134 150l-1.5 5M78 162l1 4M100 161v4M122 162l-1 4",
              )
            : dot(100, 152, 29, 25, t.snout, 0.94)) +
            (back
              ? shoulderLight(
                  t,
                  "M60 110H140L142 132L134 141L127 131L118 143L109 133L100 145L91 133L82 143L73 131L66 141L58 132Z",
                )
              : flat("M46 104H154V121Q100 142 46 121Z", t.ember, 0.4)) +
            flat("M150 124Q146 164 100 174H160Z", t.ember, 0.35),
        ),
        armL: back ? pawBack(k, t, -1) : pawFront(k, t, -1),
        armR: back ? pawBack(k, t, 1) : pawFront(k, t, 1),
        // Small and far back: the skull stands in front of them.
        earFar: ear(k, t, 69, 57, -1) + ear(k, t, 131, 57, 1),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back
          ? ""
          : eye(72.5, ctx.palette.glow, 7.6, 10) +
            eye(127.5, ctx.palette.glow, 7.6, 10),
        flame: sun(k, t, dir),
        scarf: back
          ? towelLoop(
              "M64 111Q100 124 136 111L139 126Q100 143 61 126Z",
              k,
              t,
              "M60 122Q100 140 140 122V136H60Z",
            ) + weave("M63 119.5Q100 134.5 137 119.5")
          : towelLoop(
              "M66 114Q100 130 134 114L139 125Q100 146 61 125Z",
              k,
              t,
              "M60 121Q100 140 140 121V138H60Z",
            ) +
            weave("M64.5 119.5Q100 137.5 135.5 119.5") +
            [-1, 1]
              .map((s) => {
                const X = (v: number) => 100 + s * v;
                return (
                  path(
                    `M${X(33)} 127L${X(38)} 150L${X(25)} 153L${X(20)} 133Z`,
                    TOWEL,
                  ) + weave(`M${X(25)} 147.5L${X(36.5)} 145`)
                );
              })
              .join(""),
      };
    }
    if (sleeve)
      layers = { ...layers, ...sunbaraSleeves(k, dir, sleeve, layers) };
    if (ctx.arms === "raised")
      Object.assign(
        layers,
        raisedArms(k, dir, {
          lined: true,
          fur: {
            lit: t.p.mid,
            coat: t.p.mid,
            mid: t.coat,
            deep: t.coat,
            ink: t.p.dark,
          },
          pad: t.snout,
          sleeve,
          shoulder: { front: [134, 124], side: [109, 127] },
          size: 1.12,
          across: ctx.across,
        }),
      );
    return { layers, defs: k.take() };
  },
};
/** The upper arm from behind, folded round to the front. */
function pawBack(k: Kit, t: Tones, out: number) {
  const X = (v: number) => 100 + out * v;
  return k.form(
    `M${X(28)} 118Q${X(48)} 120 ${X(52)} 140Q${X(52)} 152 ${X(43)} 154Q${X(32)} 154 ${X(28)} 142Z`,
    coatFur(k, t),
    shoulderLight(
      t,
      `M${X(26)} 112L${X(58)} 116L${X(56)} 146L${X(48)} 133L${X(44)} 142L${X(39)} 129L${X(34)} 136L${X(26)} 126Z`,
    ) + ticks(t, `M${X(42)} 134l${out} 5M${X(38)} 144l${out} 4`),
  );
}
