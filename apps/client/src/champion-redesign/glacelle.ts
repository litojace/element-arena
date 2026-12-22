import { mixHex } from "../champion-markings";
import {
  definitions,
  dot,
  flat,
  group,
  line,
  mirrored,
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
/** The throat: the head's ice thinning out until it is the body's. */
const throat = (k: Kit, t: Tones, d: string) =>
  flat(
    d,
    k.linear(
      "throat",
      [0, 118, 0, 137],
      [
        [0, t.p.mid],
        [1, t.p.mid, 0],
      ],
    ),
  );
const bodyIce = (k: Kit, t: Tones) =>
  k.linear(
    "ice",
    [92, 108, 112, 188],
    [
      [0, t.p.mid],
      [0.35, t.p.mid],
      [0.75, t.blue],
      [1, t.deep],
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
    throat(k, t, "M85.2 118.5H114.8Q113 126 118 138H82Q87 126 85.2 118.5Z") +
    k.form(
      d,
      headIce(k, t),
      planes(k, ["M116 50L142 68L146 110L124 122L132 88Z"], t.blue, 0.28) +
        planes(k, ["M126 60L142 80L140 104L132 88Z"], t.deep, 0.18) +
        planes(k, ["M66 70L78 58L90 56L76 72L66 86Z"], "#ffffff", 0.75) +
        planes(k, ["M96 56L104 55L88 74L82 76Z"], "#ffffff", 0.5) +
        dot(67, 108.5, 8.5, 4.8, BLUSH, 0.6) +
        dot(133, 108.5, 8.5, 4.8, BLUSH, 0.6),
      { outline },
    ) +
    line("M95.5 108.5Q100 112.4 104.5 108.5", t.p.dark, 2.1)
  );
}
function headSide(k: Kit, t: Tones) {
  const d =
    "M128 88Q128 56 98 54Q68 54 61 80Q58 90 60 98Q63 113 82 117Q86 118 87 120H115Q117 114 121 110Q128 102 128 88Z";
  const outline =
    "M87.5 122Q86.5 118.2 82 117Q63 113 60 98Q58 90 61 80Q68 54 98 54Q128 56 128 88Q128 102 121 110Q116.5 115 115 120";
  return (
    throat(k, t, "M87 118.5H115Q113 126 118 138H82Q88 126 87 118.5Z") +
    k.form(
      d,
      headIce(k, t),
      planes(k, ["M108 50L130 66L134 106L112 124L120 88Z"], t.blue, 0.28) +
        planes(k, ["M116 62L130 82L126 104L120 88Z"], t.deep, 0.18) +
        planes(k, ["M66 72L76 59L88 56L76 72L66 88Z"], "#ffffff", 0.75) +
        planes(k, ["M93 55L101 55L88 72L82 75Z"], "#ffffff", 0.5) +
        dot(93, 108.5, 8, 4.6, BLUSH, 0.6),
      { outline },
    ) +
    line("M66 107Q69.5 110.4 74 107.2", t.p.dark, 2)
  );
}
function headBack(k: Kit, t: Tones) {
  const d =
    "M100 54Q139 54 139.5 88Q139 108 122 116Q117 117.6 115 120H85Q83 117.6 78 116Q61 108 60.5 88Q61 54 100 54Z";
  const outline =
    "M85.5 121Q83.5 118.5 78 116Q61 108 60.5 88Q61 54 100 54Q139 54 139.5 88Q139 108 122 116Q116.5 118.5 114.5 121";
  return (
    throat(k, t, "M85.2 118.5H114.8Q113 126 118 138H82Q87 126 85.2 118.5Z") +
    k.form(
      d,
      headIce(k, t),
      planes(k, ["M116 50L142 68L146 110L124 122L132 88Z"], t.blue, 0.28) +
        planes(k, ["M100 60L122 78L112 116H88L78 78Z"], "#ffffff", 0.16) +
        planes(k, ["M66 70L78 58L90 56L76 72L66 86Z"], "#ffffff", 0.75),
      { outline },
    )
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
/** The trailing end of the tail and its fluke, a swallow's fork of ice. */
function tail(
  k: Kit,
  t: Tones,
  spine: readonly (readonly [number, number, number])[],
  fluke: string,
  ridge: string,
  sheen: string,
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
    k.form(d, bodyIce(k, t), line(sheen, "#ffffff", 2.6, 0.55), {
      outline: ribbonEdge(spine.slice(1)),
    })
  );
}
/**
 * One wing: a broad sleeve of thin ice, three soft lobes along its trailing
 * edge, clear at the root so it grows out of the body instead of sitting on
 * it. Drawn for the viewer's right; the other is its mirror.
 */
function wing(k: Kit, t: Tones, name: string, dim = false) {
  const alpha = t.solid ? 1 : 0.93;
  const fill = k.linear(
    name,
    [112, 128, 196, 92],
    [
      [0, dim ? t.blue : t.p.mid, t.solid ? 1 : 0.75],
      [0.4, dim ? t.p.mid : t.pale, alpha],
      [1, dim ? t.pale : "#ffffff", alpha],
    ],
  );
  const d =
    "M112 122Q132 104 156 93Q178 84 194 86Q206 90 203 102Q199 113 185 116Q187 125 176 130Q167 133 159 129Q155 138 142 139Q124 140 112 134Q108 128 112 122Z";
  const open =
    "M116 119Q134 103 156 93Q178 84 194 86Q206 90 203 102Q199 113 185 116Q187 125 176 130Q167 133 159 129Q155 138 142 139Q128 139.8 117 136";
  return k.form(
    d,
    fill,
    // Folds between the lobes, and the light along the leading edge.
    flat("M110 124Q150 112 185 116L176 130Q150 122 110 130Z", t.blue, 0.2) +
      flat("M110 130Q140 124 159 129L142 141Q124 138 110 134Z", t.blue, 0.26) +
      line(
        "M132 118Q158 105 190 99M134 126Q152 120 172 122M130 132Q138 130 146 132",
        "#ffffff",
        1.9,
        0.9,
      ) +
      line("M130 109Q156 93 190 90", "#ffffff", 3.4, 0.8),
    { outline: open },
  );
}

const BODY =
  "M87 104Q86 112 80 118Q71 127 72.5 140Q75 156 87 166Q94 172 99 180L112 172Q117 162 123 152Q129 142 127.5 134Q126 124 120 118Q114 112 113 104Z";
const BODY_LINE =
  "M86 108Q84.5 113.5 80 118Q71 127 72.5 140Q75 156 87 166M112 171Q117 162 123 152Q129 142 127.5 134Q126 124 120 118Q115.5 113.5 114 108";

function torso(k: Kit, t: Tones, behind: boolean) {
  return k.form(
    BODY,
    bodyIce(k, t),
    planes(k, ["M116 104L132 128L118 164L104 182L112 140Z"], t.deep, 0.26) +
      heart(k, t, 100, 136, behind) +
      planes(
        k,
        ["M84 112L90 106L83 138L94 166L78 152L74 132Z"],
        "#ffffff",
        0.55,
      ) +
      line("M112 118Q118 130 112 148", "#ffffff", 1.7, 0.5),
    { outline: BODY_LINE, extra: t.solid ? "" : ' fill-opacity=".96"' },
  );
}
const frontTail = (k: Kit, t: Tones) =>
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
    "M92 158Q94 172 106 177",
  );

export const glacelleRedesign: Redesign = {
  palette: {
    light: "#f4feff",
    mid: "#a2e2fd",
    dark: "#1c4a78",
    glow: "#ff9a6b",
    accent: "#d9f6ff",
  },
  pivots: {
    down: { tail: [99, 160], armL: [82, 126], armR: [118, 126] },
    up: { tail: [101, 160], armL: [82, 126], armR: [118, 126] },
    left: { tail: [116, 158], armL: [104, 124], armR: [108, 126] },
  },
  groundDrop: 12.5,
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
          "M108 154Q116 168 130 172",
        ),
        // The far wing, raised ahead: a paler shape past the near shoulder.
        armL: group(
          wing(k, t, "far", true),
          "translate(196 8) scale(-.74 .84)",
        ),
        body: k.form(
          "M88 104Q88 113 83 120Q77 129 80 142Q86 156 99 164Q107 169 114 176L128 162Q129 150 128 138Q127 124 120 116Q115 110 114 104Z",
          bodyIce(k, t),
          planes(
            k,
            ["M114 104L132 126L130 160L112 178L118 140Z"],
            t.deep,
            0.26,
          ) +
            heart(k, t, 98, 137) +
            planes(
              k,
              ["M88 112L93 106L88 134L99 160L86 148L80 132Z"],
              "#ffffff",
              0.55,
            ),
          {
            outline:
              "M88 108Q87.2 113.8 83 120Q77 129 80 142Q86 156 99 164M128 159Q129 150 128 138Q127 124 120 116Q116.4 112 115 108",
            extra: t.solid ? "" : ' fill-opacity=".96"',
          },
        ),
        armR: group(wing(k, t, "near"), "translate(4 6) scale(.93 .96)"),
        earFar: horn(k, t, 86, 1, 0.95),
        ears: horn(k, t, 104, 1),
        head: headSide(k, t),
        eyes: eye(80, RING, 9.6, 11.6),
      };
    } else {
      const back = dir === "up";
      layers = {
        tail: frontTail(k, t),
        body: torso(k, t, back),
        armL: mirrored(wing(k, t, "wingL")),
        armR: wing(k, t, "wingR"),
        [back ? "ears" : "earFar"]: horn(k, t, 84, -1) + horn(k, t, 116, 1),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back ? "" : eye(79, RING, 9.6, 11.6) + eye(121, RING, 9.6, 11.6),
      };
    }
    return { layers, defs: k.take() };
  },
};
