import { mixHex } from "../champion-markings";
import { alongSpine, definitions, dot, flat, line, path, tufted } from "./kit";
import { arm, foot, sided, type LimbTones } from "./limbs";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Pyranda, who hides in its own tail. One idea: a small shy red panda with a
 * brush as big as itself, held close, lit from inside by the ember at its tip
 * like a lamp left on at night.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
type Spine = readonly (readonly [number, number, number])[];
const BLUSH = "#ff8f7a";

function tonesOf({ palette: p }: RedesignContext) {
  const shade = mixHex(p.mid, p.dark, 0.42);
  // A red panda is dark below: the legs, the arms and the belly.
  const sock = mixHex(p.dark, p.mid, 0.3);
  return {
    p,
    lit: mixHex(p.light, p.mid, 0.34),
    coat: mixHex(p.mid, p.light, 0.22),
    shade,
    sock,
    white: p.accent,
    ember: mixHex(p.glow, "#ffffff", 0.45),
    limb: {
      top: mixHex(p.dark, p.mid, 0.5),
      base: sock,
      shade: mixHex(p.dark, p.mid, 0.1),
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

// ---------------------------------------------------------------------- Brush
/** The tail, in overlapping locks, brighter toward the ember it ends in. */
function brush(k: Kit, t: Tones, spine: Spine, back = false) {
  const { shape, edge } = tufted(spine, 7);
  const [tip] = alongSpine(spine, 1, [1, 1]);
  const locks = alongSpine(spine, 6, [0.24, 0.84]);
  return (
    k.form(
      shape,
      k.radial(
        "brush",
        [tip.x - 2, tip.y + 6, 88],
        [
          [0, t.ember],
          [0.2, t.p.glow],
          [0.42, t.coat],
          ...(back
            ? // It starts clear, so the fur of the back runs on into it.
              ([
                [0.79, t.p.mid, 1],
                [0.89, t.p.mid, 0],
              ] as const)
            : ([
                [0.68, t.p.mid],
                [1, t.shade],
              ] as const)),
        ],
      ),
      // Inside each lock, the lighter fur the ember reaches.
      locks
        .map(({ x, y, half, dx, dy }, i) => {
          const side = i % 2 ? 1 : -1,
            ox = -dy * half * 0.34 * side,
            oy = dx * half * 0.34 * side;
          return line(
            `M${(x + ox - dx * 9).toFixed(1)} ${(y + oy - dy * 9).toFixed(1)}Q${(x + ox * 1.9).toFixed(1)} ${(y + oy * 1.9).toFixed(1)} ${(x + ox + dx * 9).toFixed(1)} ${(y + oy + dy * 9).toFixed(1)}`,
            i > 3 ? t.ember : t.p.light,
            2.4,
            0.45,
          );
        })
        .join(""),
      { outline: edge },
    ) + ember(k, t.p.glow, tip.x, tip.y - 1)
  );
}
/** The flame at the tip: small and steady, a night-light. */
export const ember = (k: Kit, glow: string, x: number, y: number) =>
  dot(
    x,
    y - 5,
    19,
    19,
    k.radial(
      "ember",
      [x, y - 5, 19],
      [
        [0, glow, 0.6],
        [1, glow, 0],
      ],
    ),
  ) +
  path(
    `M${x} ${y + 6}Q${x - 10} ${y + 3} ${x - 8} ${y - 6}Q${x - 7} ${y - 11} ${x - 3} ${y - 13}Q${x - 3} ${y - 9} ${x} ${y - 9}Q${x - 2} ${y - 17} ${x + 4} ${y - 22}Q${x + 4} ${y - 15} ${x + 8} ${y - 9}Q${x + 12} ${y + 2} ${x} ${y + 6}Z`,
    glow,
    ' stroke-width="1.7"',
  ) +
  flat(
    `M${x + 0.6} ${y + 3}Q${x - 5} ${y} ${x - 3} ${y - 5}Q${x} ${y - 4} ${x + 2} ${y - 10}Q${x + 7} ${y - 1} ${x + 0.6} ${y + 3}Z`,
    "#fffbe6",
    0.95,
  );

// ----------------------------------------------------------------------- Head
/** A big soft ear laid out to the side: it is listening for trouble. */
const ear = (k: Kit, t: Tones, out: number, { dx = 0, back = false } = {}) => {
  const at = sided(out);
  const edge = `M${123 + dx} 66Q${134 + dx} 49 ${152 + dx} 47Q${161 + dx} 48 ${160.5 + dx} 58Q${158 + dx} 76 ${143 + dx} 87`;
  return k.form(
    at(`${edge}Z`),
    back ? t.p.mid : t.white,
    back
      ? line(at(edge), t.white, 8)
      : flat(
          at(
            `M${133 + dx} 68Q${140 + dx} 57.5 ${152 + dx} 54.5Q${155.5 + dx} 56 ${154.5 + dx} 61Q${151 + dx} 71 ${142 + dx} 79Z`,
          ),
          t.sock,
        ),
    { outline: at(edge) },
  );
};
const HEAD =
  "M100 56Q124 56 136 70Q144 81 145 92L151 99L144 103L144.5 110L136 112Q121 125 100 125Q79 125 64 112L55.5 110L56 103L49 99L55 92Q56 81 64 70Q76 56 100 56Z";
/** The mask of a red panda: white brow, white cheek, and the tear between. */
const mask = (t: Tones, out: number) => {
  const at = sided(out);
  return (
    flat(at("M106 77Q113 69 123 73Q130 77 129 81Q120 78 108 83Z"), t.white) +
    flat(
      at("M134 90Q144 88 152 98L142 112Q134 116 126 114Q134 104 134 90Z"),
      t.white,
    ) +
    flat(
      at("M118 101Q126 104 128 106Q124 116 113 121Q117 112 118 101Z"),
      t.sock,
      0.8,
    )
  );
};
const headFront = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    fur(k, t, "head", 54, 130),
    flat("M48 108Q100 134 152 108V132H48Z", t.shade, 0.3) +
      mask(t, 1) +
      mask(t, -1) +
      flat(
        "M100 95Q109 97 113 104Q116 114 108 121Q100 125 92 121Q84 114 87 104Q91 97 100 95Z",
        t.white,
      ) +
      dot(62, 109, 7, 4.4, BLUSH, 0.6) +
      dot(138, 109, 7, 4.4, BLUSH, 0.6),
  ) +
  flat(
    "M95.4 101Q100 99 104.6 101Q103.6 105.4 100 106.4Q96.4 105.4 95.4 101Z",
    t.p.dark,
  ) +
  // A mouth that is trying to be brave.
  line(
    "M92 113.4Q95 110.4 98 112.8Q101 115 104 112.2Q106.4 110.4 108.4 113",
    t.p.dark,
    2.1,
  );
const headSide = (k: Kit, t: Tones) =>
  k.form(
    "M131 90Q131 65 111 58Q93 53 77 63Q66 71 62 85L52 95Q48.6 100 52 105Q56 116 71 121Q91 127 110 121Q122 116 127 109L134 106L129 101L135 96Z",
    fur(k, t, "head", 54, 130),
    flat("M50 110Q92 132 136 102V132H50Z", t.shade, 0.3) +
      flat("M70 75Q78 68 88 72Q94 76 92 80Q82 78 72 83Z", t.white) +
      flat(
        "M98 90Q108 88 116 99L106 114Q98 117 88 115Q98 104 98 90Z",
        t.white,
      ) +
      flat("M80 102Q88 104 90 106Q86 117 75 121Q80 112 80 102Z", t.sock, 0.8) +
      flat(
        "M51 97Q62 93 71 100Q77 108 70 117Q60 118 54 110Q49 102 51 97Z",
        t.white,
      ) +
      dot(101, 109, 7.5, 4.6, BLUSH, 0.6),
  ) +
  flat(
    "M49.6 98.6Q52.6 94.6 58 96.6Q58 101.4 53.4 103Q49.6 102 49.6 98.6Z",
    t.p.dark,
  ) +
  line("M56 109.4Q59 107 62 109Q65 111 68.4 108.6", t.p.dark, 2.1);
const headBack = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    fur(k, t, "head", 54, 130),
    flat("M48 102Q100 134 152 102V132H48Z", t.shade, 0.35) +
      line(
        "M84 68l1 7M100 65v8M116 68l-1 7M74 84l1 7M126 84l-1 7M90 88l.5 6M110 88l-.5 6",
        t.shade,
        1.8,
        0.5,
      ),
  );

// ----------------------------------------------------------------------- Body
/** The chestnut bag: a strap across the chest and a round pouch at the hip. */
const strap = (t: Tones, d: string) =>
  line(d, t.p.dark, 7.4) + line(d, "#8a5a34", 4.4);
const pouch = (t: Tones, x: number, y: number) =>
  path(
    `M${x - 10} ${y - 5}Q${x} ${y - 9} ${x + 10} ${y - 5}Q${x + 13} ${y + 8} ${x + 5} ${y + 11}H${x - 5}Q${x - 13} ${y + 8} ${x - 10} ${y - 5}Z`,
    "#8a5a34",
    ' stroke-width="1.8"',
  ) +
  flat(
    `M${x - 9} ${y - 5}Q${x} ${y - 8} ${x + 9} ${y - 5}Q${x + 9} ${y + 2} ${x} ${y + 3}Q${x - 9} ${y + 2} ${x - 9} ${y - 5}Z`,
    "#a9733f",
  ) +
  dot(x, y + 2.6, 2.2, 2.2, t.p.glow);

export const pyrandaRedesign: Redesign = {
  palette: {
    light: "#ffe0c4",
    mid: "#dc5a2c",
    dark: "#4a1a12",
    glow: "#ffcf4d",
    accent: "#fff6ea",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: brush(k, t, [
          [110, 156, 8],
          [130, 164, 15],
          [150, 158, 22],
          [161, 136, 22],
          [160, 114, 15],
          [163, 96, 4],
        ]),
        armL: arm(
          k,
          t.limb,
          "armL",
          "M95 117Q80 124 72 141Q70 152 79 154Q88 152 93 142Q102 132 102 122Q100 116 95 117",
        ),
        legL: foot(k, t.limb, 88, 14),
        legR: foot(k, t.limb, 112, 14),
        body:
          k.form(
            "M82 116Q102 106 118 115Q130 132 127 150Q123 164 110 167H88Q75 162 73 146Q73 128 82 116Z",
            fur(k, t, "body", 110, 178),
            flat("M70 106H92Q100 132 90 170H70Z", t.sock, 0.9) +
              flat("M68 104H132V122Q98 138 68 124Z", t.shade, 0.42),
          ) +
          strap(t, "M84 119Q104 134 124 146") +
          pouch(t, 117, 150),
        armR: arm(
          k,
          t.limb,
          "armR",
          "M104 118Q90 124 82 143Q80 155 90 157Q100 155 105 144Q114 133 114 124Q111 117 104 118",
        ),
        earFar: ear(k, t, 1, { dx: -45 }),
        ears: ear(k, t, 1, { dx: -25 }),
        head: headSide(k, t),
        eyes: eye(83, ctx.palette.glow, 9.4, 11),
      };
    } else {
      const back = dir === "up";
      layers = {
        tail: brush(
          k,
          t,
          [
            [102, 156, 8],
            [122, 166, 14],
            [145, 161, 20.5],
            [159, 141, 20],
            [162, 123, 14],
            [166.5, 110, 4],
          ],
          back,
        ),
        legL: foot(k, t.limb, 85, 14),
        legR: foot(k, t.limb, 115, 14),
        body:
          k.form(
            "M81 115Q100 107 119 115Q129 132 126 150Q123 164 112 167H88Q77 164 74 150Q71 132 81 115Z",
            fur(k, t, "body", 110, 178),
            (back
              ? strap(t, "M126 110Q104 136 68 150")
              : flat(
                  "M86 106H114Q122 136 114 170H86Q78 136 86 106Z",
                  t.sock,
                  0.9,
                )) + flat("M66 104H134V121Q100 138 66 121Z", t.shade, 0.42),
          ) +
          (back
            ? ""
            : strap(t, "M80 119Q100 136 122 146") + pouch(t, 118, 152)),
        armL: arm(
          k,
          t.limb,
          "arm-1",
          back
            ? "M76 118Q62 126 60 142Q62 152 70 151Q78 148 78 138"
            : "M78 117Q64 126 66 140Q74 148 88 142Q92 136 86 132L84 128",
        ),
        // One arm round the brush, keeping it close.
        armR: arm(
          k,
          t.limb,
          "arm1",
          back
            ? "M124 118Q138 126 140 142Q138 152 130 151Q122 148 122 138"
            : "M118 117Q134 122 146 134Q152 143 144 147Q130 148 118 134",
        ),
        earFar:
          ear(k, t, -1, { back, dx: -2 }) + ear(k, t, 1, { back, dx: -2 }),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back
          ? ""
          : eye(78, ctx.palette.glow, 9.4, 11) +
            eye(122, ctx.palette.glow, 9.4, 11),
      };
    }
    return { layers, defs: k.take() };
  },
};
