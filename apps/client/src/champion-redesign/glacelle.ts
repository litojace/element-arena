import { mixHex } from "../champion-markings";
import {
  definitions,
  dot,
  flat,
  group,
  line,
  mirroredPath,
  path,
  ribbon,
  ribbonEdge,
  stone,
} from "./kit";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Glacelle, the sea angel that swims through the air. One idea: head, body
 * and tail are a single unbroken line of ice, and it stays up because its
 * wings are big enough to. A warm heart burns inside and lights the ice.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
const RING = "#43c6ff";
const BLUSH = "#ff9db4";

/** Every tone comes from the palette worn, so a skin recolors all of it. */
function tonesOf({ palette: p, solid }: RedesignContext) {
  return {
    p,
    solid,
    white: mixHex(p.light, "#ffffff", 0.5),
    pale: mixHex(p.light, p.mid, 0.5),
    blue: mixHex(p.mid, p.dark, 0.22),
    deep: mixHex(p.mid, p.dark, 0.5),
    ember: mixHex(p.glow, "#d2352a", 0.45),
  };
}

/**
 * The ice of the whole figure, crown to tail: one gradient in final height,
 * so the chin and the throat are the same color where they meet. The head
 * and the frame are drawn at two scales (PROPORTIONS), so each has its own
 * copy of the same ramp.
 */
const headIce = (k: Kit, t: Tones) =>
  k.linear(
    "skull",
    [84, 54, 104, 120],
    [
      [0, "#ffffff"],
      [0.45, mixHex(t.p.light, t.p.mid, 0.35)],
      [1, t.p.mid],
    ],
  );
/**
 * The throat, over the torso's markings: the head's own color where the two
 * meet, thinning out below, so no seam shows. On the body, under a garment.
 */
const throat = (k: Kit, t: Tones) =>
  flat(
    "M70 100H132V132H70Z",
    k.linear(
      "throat",
      [0, 113, 0, 130],
      [
        [0, t.p.mid],
        [1, t.p.mid, 0],
      ],
    ),
  );
const bodyIce = (k: Kit, t: Tones) =>
  k.linear("ice", [92, 108, 112, 188], bodyRamp(t));
const bodyRamp = (t: Tones): [number, string, number?][] => [
  [0, t.p.mid],
  [0.35, t.p.mid],
  [0.75, t.blue],
  [1, t.deep],
];
/** The torso's own ice, clearing at its foot into the tail behind it. */
const torsoIce = (k: Kit, t: Tones) =>
  k.linear(
    "torso",
    [92, 108, 112, 188],
    [
      [0, t.p.mid],
      [0.35, t.p.mid],
      [0.66, mixHex(t.p.mid, t.blue, 0.8)],
      [0.86, t.blue, 0],
    ],
  );
/** The shaded side of the torso, gone by the same height. */
const torsoShade = (k: Kit, t: Tones) =>
  k.linear(
    "shade",
    [0, 108, 0, 172],
    [
      [0, t.deep, 0.1],
      [0.45, t.deep, 0.3],
      [1, t.deep, 0],
    ],
  );

// ---------------------------------------------------------------------- Head
/** Two short soft horns of clear ice, close together, as a sea angel's. */
function horn(k: Kit, t: Tones, x: number, out: number, tall = 1) {
  const X = (v: number) => x + out * v,
    Y = (v: number) => 60 - v * tall;
  const fill = k.linear(
    `horn${x}`,
    [x, Y(22), x, Y(-4)],
    [
      [0, "#ffffff"],
      [0.6, t.pale],
      [1, t.p.mid],
    ],
  );
  return (
    path(
      `M${X(-7)} ${Y(-6)}Q${X(-7.5)} ${Y(9)} ${X(3)} ${Y(18)}Q${X(12)} ${Y(24)} ${X(15.5)} ${Y(18)}Q${X(17)} ${Y(13)} ${X(11)} ${Y(10)}Q${X(6)} ${Y(6)} ${X(8)} ${Y(-6)}Z`,
      fill,
    ) +
    line(
      `M${X(8)} ${Y(17)}Q${X(-1.5)} ${Y(11)} ${X(-3)} ${Y(2)}`,
      "#ffffff",
      2.2,
      0.95,
    )
  );
}
/** Planes inside the ice, seen where the light turns in it. */
const planes = (k: Kit, d: readonly string[], color: string, alpha: number) =>
  d.map((x) => flat(x, color, alpha)).join("");

function headFront(k: Kit, t: Tones) {
  // The skull is as wide and high as it was; below the cheeks it runs down
  // into the throat, and there the outline stops: no ball on a stick.
  const d =
    "M100 54Q139 54 139.5 88Q139 108 122 116Q117 117.6 115 120H85Q83 117.6 78 116Q61 108 60.5 88Q61 54 100 54Z";
  const outline =
    "M85.5 121Q83.5 118.5 78 116Q61 108 60.5 88Q61 54 100 54Q139 54 139.5 88Q139 108 122 116Q116.5 118.5 114.5 121";
  return (
    k.form(
      d,
      headIce(k, t),
      planes(k, ["M116 50L142 68L146 110L124 122L132 88Z"], t.blue, 0.28) +
        planes(k, ["M126 60L142 80L140 104L132 88Z"], t.deep, 0.18) +
        planes(k, ["M66 70L78 58L90 56L76 72L66 86Z"], "#ffffff", 0.75) +
        planes(k, ["M96 56L104 55L88 74L82 76Z"], "#ffffff", 0.5) +
        dot(74, 109.5, 7.5, 4.3, BLUSH, 0.6) +
        dot(126, 109.5, 7.5, 4.3, BLUSH, 0.6),
      { outline },
    ) + line("M95.5 108.5Q100 112.4 104.5 108.5", t.p.dark, 2.1)
  );
}
function headSide(k: Kit, t: Tones) {
  const d =
    "M128 88Q128 56 98 54Q68 54 61 80Q56.5 92 58.5 101Q62 115.5 82 118Q86 118.5 87 120H115Q117 114 121 110Q128 102 128 88Z";
  const outline =
    "M87.5 122Q86.5 118.8 82 118Q62 115.5 58.5 101Q56.5 92 61 80Q68 54 98 54Q128 56 128 88Q128 102 121 110Q116.5 115 115 120";
  return (
    k.form(
      d,
      headIce(k, t),
      planes(k, ["M108 50L130 66L134 106L112 124L120 88Z"], t.blue, 0.28) +
        planes(k, ["M116 62L130 82L126 104L120 88Z"], t.deep, 0.18) +
        planes(k, ["M66 72L76 59L88 56L76 72L66 88Z"], "#ffffff", 0.75) +
        planes(k, ["M93 55L101 55L88 72L82 75Z"], "#ffffff", 0.5) +
        dot(95, 109, 8, 4.6, BLUSH, 0.6),
      { outline },
    ) + line("M65.5 107.5Q69 111.4 74 108.6", t.p.dark, 2)
  );
}
function headBack(k: Kit, t: Tones) {
  const d =
    "M100 54Q139 54 139.5 88Q139 108 122 116Q117 117.6 115 120H85Q83 117.6 78 116Q61 108 60.5 88Q61 54 100 54Z";
  const outline =
    "M85.5 121Q83.5 118.5 78 116Q61 108 60.5 88Q61 54 100 54Q139 54 139.5 88Q139 108 122 116Q116.5 118.5 114.5 121";
  return k.form(
    d,
    headIce(k, t),
    planes(k, ["M116 50L142 68L146 110L124 122L132 88Z"], t.blue, 0.28) +
      planes(k, ["M100 60L122 78L112 116H88L78 78Z"], "#ffffff", 0.16) +
      planes(k, ["M66 70L78 58L90 56L76 72L66 86Z"], "#ffffff", 0.75),
    { outline },
  );
}

// ---------------------------------------------------------------------- Body
/** The heart, a lamp in the ice; from behind only its light comes through. */
function heart(k: Kit, t: Tones, x: number, y: number, behind = false) {
  const lamp = k.radial(
    "lamp",
    [x, y, 27],
    [
      [0, mixHex(t.p.glow, "#ffffff", 0.35), behind ? 0.6 : 0.95],
      [0.45, t.p.glow, behind ? 0.32 : 0.5],
      [1, t.p.glow, 0],
    ],
  );
  if (behind) return dot(x, y, 27, 27, lamp);
  const core = k.linear(
    "core",
    [x, y - 12, x, y + 15],
    [
      [0, "#fff3cf"],
      [0.45, t.p.glow],
      [1, t.ember],
    ],
  );
  return (
    dot(x, y, 27, 27, lamp) +
    flat(
      `M${x} ${y - 13}Q${x + 11} ${y - 3} ${x + 8} ${y + 6}Q${x + 5} ${y + 12} ${x} ${y + 17}Q${x - 5} ${y + 12} ${x - 8} ${y + 6}Q${x - 11} ${y - 3} ${x} ${y - 13}Z`,
      core,
    ) +
    flat(
      `M${x - 1} ${y - 8}Q${x - 6} ${y - 1} ${x - 4.5} ${y + 5}Q${x - 1} ${y + 1} ${x - 1} ${y - 8}Z`,
      "#ffffff",
      0.75,
    )
  );
}
const rootless = (k: Kit, t: Tones) =>
  k.linear(
    "root",
    [98, 153, 103, 177],
    [
      [0, t.blue, 0],
      [0.55, t.blue],
      [1, mixHex(t.blue, t.deep, 0.6)],
    ],
  );
/** The trailing end of the tail and its fluke, a swallow's fork of ice. */
function tail(
  k: Kit,
  t: Tones,
  spine: readonly (readonly [number, number, number])[],
  fluke: string,
  ridge: string,
  sheen: string,
  /** Where the edge starts, left and right (`ribbonEdge`). */
  open: [number, number],
  /** Drawn over the back, as from behind: its root clears into it. */
  over = false,
) {
  const d = ribbon(spine);
  return (
    path(
      fluke,
      k.linear(
        "fluke",
        [128, 150, 152, 172],
        [
          [0, "#ffffff"],
          [1, t.pale],
        ],
      ),
    ) +
    line(ridge, t.blue, 1.5, 0.7) +
    k.form(
      d,
      over ? rootless(k, t) : bodyIce(k, t),
      line(sheen, "#ffffff", 2.6, 0.55),
      {
        outline: ribbonEdge(spine, open),
      },
    )
  );
}
/**
 * One wing: a sea angel's swimming fin, a single smooth paddle of thin ice
 * (never lobes or feathers), clear at the root so it grows out of the body
 * instead of sitting on it. Drawn on the viewer's right, or on the left in
 * its own numbers: a skin that swaps the fin measures where it is.
 */
function wing(
  k: Kit,
  t: Tones,
  name: string,
  { dim = false, left = false } = {},
) {
  const alpha = t.solid ? 1 : 0.93;
  const at = left ? mirroredPath : (d: string) => d;
  const X = (x: number) => (left ? 200 - x : x);
  const fill = k.linear(
    name,
    [X(110), 129, X(184), 97],
    [
      [0, dim ? t.blue : t.p.mid, t.solid ? 1 : 0],
      [0.16, dim ? t.blue : t.p.mid, t.solid ? 1 : 0.8],
      [0.42, dim ? t.p.mid : t.pale, alpha],
      [1, dim ? t.pale : "#ffffff", alpha],
    ],
  );
  return k.form(
    at(
      "M112 121Q131 107 153 95Q173 85 186 87Q196 91 191 104Q183 122 163 131Q139 141 112 134Q108 128 112 121Z",
    ),
    fill,
    // The sheet of ice bends once along its length; rays run through it.
    flat(at("M118 126Q153 116 191 95Q191 125 153 139L118 138Z"), t.blue, 0.24) +
      flat(at("M145 119L167 108L158 136L141 139Z"), "#ffffff", 0.28) +
      flat(at("M175 103L187 95L184 114L170 125Z"), "#ffffff", 0.34) +
      line(
        at("M126 125Q157 113 185 94M128 130Q152 126 175 117"),
        "#ffffff",
        1.6,
        0.75,
      ) +
      line(at("M129 111Q153 96 182 91.5"), "#ffffff", 3.4, 0.85),
    {
      outline: at(
        "M121 114.5Q135 104.5 153 95Q173 85 186 87Q196 91 191 104Q183 122 163 131Q142 139.6 122 136.4",
      ),
    },
  );
}

/** The wings hang from the shoulders, clear of the cheeks. */
const WING_AT =
  "translate(-2 7) rotate(-9 116 126) translate(116 126) scale(.9) translate(-116 -126)";
const LEFT_WING_AT =
  "translate(2 7) rotate(9 84 126) translate(84 126) scale(.9) translate(-84 -126)";
/**
 * How a fin moves: it paddles a little as the body walks, and a cast sweeps
 * it up and back, where an arm would reach forward and cover the heart.
 */
const finSwing: Redesign["limbSwing"] = (turn, { up, casting }) =>
  casting
    ? up * 0.5 * Math.tanh(Math.abs(turn) * 1.4)
    : 0.3 * Math.tanh(turn / 0.3);

const BODY =
  "M80.5 106Q81 113.5 77 119Q70.5 128 72.5 141Q74.8 154 85.8 165Q94 172 99 180L112 172Q117 162 123 152Q129.5 142 128 132Q127 124 123 118.5Q119.5 113 119.5 106Z";
const BODY_LINE =
  "M80.4 111.5Q79.8 115 77 119Q70.5 128 72.5 141Q74.8 154 85.8 165M113.6 172Q117.5 162 123 152Q129.5 142 128 132Q127 124 123 118.5Q120.2 115 119.7 111.5";

/** From behind, the tail's own edges carry on where these stop. */
const BACK_LINE =
  "M80.4 111.5Q79.8 115 77 119Q70.5 128 72.5 141Q74.8 154 85.8 165L89.5 168M115 165.4Q118.6 159.4 123 152Q129.5 142 128 132Q127 124 123 118.5Q120.2 115 119.7 111.5";

function torso(k: Kit, t: Tones, behind: boolean) {
  return k.form(
    BODY,
    // From behind the tail lies over the torso, so nothing need clear there.
    behind ? bodyIce(k, t) : torsoIce(k, t),
    flat("M116 104L132 128L118 164L104 182L112 140Z", torsoShade(k, t)) +
      heart(k, t, 100, 136, behind) +
      planes(
        k,
        ["M84 112L90 106L83 138L94 166L78 152L74 132Z"],
        "#ffffff",
        0.55,
      ) +
      throat(k, t) +
      line("M112 118Q118 130 112 148", "#ffffff", 1.7, 0.5),
    {
      outline: behind ? BACK_LINE : BODY_LINE,
      extra: t.solid ? "" : ' fill-opacity=".96"',
    },
  );
}
const frontTail = (k: Kit, t: Tones, over: boolean) =>
  tail(
    k,
    t,
    [
      [99, 150, 15],
      [98, 163, 12.5],
      [103, 174, 9.5],
      [114, 180, 7.4],
      [126, 178, 5.8],
      [134, 170, 4.4],
      [137, 161, 3],
    ],
    stone(
      [
        [138, 170],
        [131, 160],
        [126, 142],
        [137, 151],
        [146, 138],
        [146, 156],
        [160, 157],
        [146, 167],
      ],
      3,
    ),
    "M137 163L129 148M138 163L145 145M139 164L154 159",
    "M92 160Q94 172 106 177",
    over ? [1, 2] : [1, 3],
    over,
  );

export const glacelleRedesign: Redesign = {
  palette: {
    light: "#e4f7ff",
    mid: "#7fcdf5",
    dark: "#163f6c",
    glow: "#ff9a6b",
    accent: "#d9f6ff",
  },
  pivots: {
    down: { tail: [99, 160], armL: [82, 126], armR: [118, 126] },
    up: { tail: [101, 160], armL: [82, 126], armR: [118, 126] },
    left: { tail: [116, 158], armL: [104, 124], armR: [108, 126] },
  },
  groundDrop: 12.5,
  limbSwing: finSwing,
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        // Swimming forward: the body leans in and the tail streams behind.
        tail: tail(
          k,
          t,
          [
            [110, 146, 15],
            [117, 158, 12],
            [128, 168, 9],
            [141, 171, 7],
            [153, 167, 5.4],
            [160, 158, 4],
            [162, 150, 2.8],
          ],
          stone(
            [
              [163, 159],
              [156, 149],
              [151, 132],
              [162, 140],
              [171, 127],
              [171, 145],
              [185, 147],
              [171, 156],
            ],
            3,
          ),
          "M162 152L154 138M163 152L170 134M164 153L179 149",
          "M112 160Q119 169 131 172",
          [1, 2],
        ),
        // The far wing, a beat ahead of the near one: it shows above it.
        armL: group(
          wing(k, t, "far", { dim: true }),
          "translate(6 2) rotate(-27 104 126) scale(.9 .84)",
        ),
        body: k.form(
          "M81.8 106Q82.4 114 80 120.5Q76.4 130 80 142Q84.6 155 95.6 160.4Q102 162.6 107.8 165.6L122 174L131.8 159.6Q129 153 128 138Q127.6 126 124.5 119Q122 113 122 106Z",
          torsoIce(k, t),
          flat("M114 104L132 126L130 160L112 178L118 140Z", torsoShade(k, t)) +
            heart(k, t, 98, 137) +
            planes(
              k,
              ["M88 112L93 106L88 134L99 160L86 148L80 132Z"],
              "#ffffff",
              0.55,
            ) +
            throat(k, t),
          {
            outline:
              "M81.8 112Q81.8 116 80 120.5Q76.4 130 80 142Q84.6 155 95.6 160.4Q102 162.6 107.8 165.6M131.8 159.6Q129 153 128 138Q127.6 126 124.5 119Q122.5 114 122.2 110.5",
            extra: t.solid ? "" : ' fill-opacity=".96"',
          },
        ),
        armR: group(wing(k, t, "near"), "translate(4 6) scale(.93 .96)"),
        earFar: horn(k, t, 86, 1, 0.95),
        ears: horn(k, t, 104, 1),
        head: headSide(k, t),
        eyes: eye(82, RING, 9.6, 11.6),
      };
    } else {
      const back = dir === "up";
      layers = {
        tail: frontTail(k, t, back),
        body: torso(k, t, back),
        armL: group(wing(k, t, "wingL", { left: true }), LEFT_WING_AT),
        armR: group(wing(k, t, "wingR"), WING_AT),
        [back ? "ears" : "earFar"]: horn(k, t, 84, -1) + horn(k, t, 116, 1),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back ? "" : eye(79, RING, 9.6, 11.6) + eye(121, RING, 9.6, 11.6),
      };
    }
    return { layers, defs: k.take() };
  },
};
