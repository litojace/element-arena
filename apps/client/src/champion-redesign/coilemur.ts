import { mixHex } from "../champion-markings";
import { alongSpine, bars, definitions, dot, flat, line, path } from "./kit";
import { arm, foot, sided, tailOf, type LimbTones } from "./limbs";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Coilemur, whose tail is the magnet. One idea: a ring-tailed lemur's rings
 * are turns of copper wire, the tail stands bent into a horseshoe, and the
 * current jumps the gap between its two ends.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
type Spine = readonly (readonly [number, number, number])[];
const BLUSH = "#f59bb0";

function tonesOf({ palette: p }: RedesignContext) {
  const shade = mixHex(p.mid, p.dark, 0.36);
  return {
    p,
    lit: mixHex(p.light, p.mid, 0.2),
    coat: mixHex(p.light, p.mid, 0.66),
    shade,
    patch: mixHex(p.dark, p.mid, 0.1),
    copper: p.accent,
    copperLit: mixHex(p.accent, "#fff0d8", 0.55),
    copperDeep: mixHex(p.accent, p.dark, 0.45),
    limb: {
      top: mixHex(p.light, p.mid, 0.7),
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
      [0.4, t.coat],
      [0.75, t.p.mid],
      [1, t.shade],
    ],
  );

// -------------------------------------------------------------------- Magnet
/** Turns of wire laid over a limb: the dark between, the copper, its light. */
const wound = (t: Tones, d: string, width: number) =>
  line(d, t.copperDeep, width + 2.6) +
  line(d, t.copper, width) +
  line(d, t.copperLit, width * 0.3, 0.8);
function magnet(k: Kit, t: Tones, spine: Spine, back = false) {
  const [end] = alongSpine(spine, 1, [1, 1]);
  const [foot] = alongSpine(spine, 1, [0.4, 0.4]);
  const pole = alongSpine(spine, 1, [0.965, 0.965]);
  const gap = `M${end.x} ${end.y + 3}L${(end.x * 2 + foot.x) / 3} ${end.y + 12}L${(end.x + foot.x * 2) / 3 + 2} ${end.y + 4}L${foot.x + foot.half} ${end.y + 11}`;
  return (
    line(gap, t.p.glow, 7, 0.4) +
    tailOf(
      k,
      spine,
      back
        ? // It starts clear, so the fur of the back runs on into it.
          k.linear(
            "tail",
            [103, 153, 128, 172],
            [
              [0, t.p.mid, 0],
              [0.6, t.p.mid, 1],
              [1, mixHex(t.p.mid, t.coat, 0.4)],
            ],
          )
        : fur(k, t, "tail", 90, 184),
      wound(t, bars(alongSpine(spine, 11, [0.16, 0.84])), 4.4) +
        // The bare iron of the pole, past the last turn.
        line(bars(pole, 0), mixHex(t.p.light, "#ffffff", 0.5), 15),
    ) +
    line(gap, t.p.glow, 3) +
    line(gap, "#fffdf0", 1.2)
  );
}

// ----------------------------------------------------------------------- Head
/** A small white ear with a ragged edge, out at the corner of the brow. */
const ear = (k: Kit, t: Tones, out: number, { dx = 0, back = false } = {}) => {
  const at = sided(out);
  const edge = `M${122 + dx} 66Q${127 + dx} 50 ${141 + dx} 39L${143 + dx} 46L${151 + dx} 44L${149.5 + dx} 52L${156 + dx} 54L${150 + dx} 61Q${148 + dx} 72 ${138 + dx} 80`;
  return k.form(
    at(`${edge}Z`),
    back ? t.coat : mixHex(t.p.light, "#ffffff", 0.5),
    back
      ? line(at(edge), t.p.light, 7)
      : flat(
          at(
            `M${129 + dx} 68Q${132 + dx} 56 ${141 + dx} 50Q${145 + dx} 58 ${137 + dx} 73Z`,
          ),
          t.patch,
          0.75,
        ),
    { outline: at(edge) },
  );
};
/** A fox's face on a monkey: broad at the brow, all the way to a point. */
const HEAD =
  "M100 56Q124 56 136 66Q147 78 144 92Q141 103 131 108Q122 116 112 123Q106 128 100 128Q94 128 88 123Q78 116 69 108Q59 103 56 92Q53 78 64 66Q76 56 100 56Z";
const headFront = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    fur(k, t, "head", 54, 130),
    // The white face, with a dark cap that comes to a point on the brow.
    flat(
      "M100 82Q112 68 130 72Q143 80 141 94Q138 106 124 112Q112 126 100 127Q88 126 76 112Q62 106 59 94Q57 80 70 72Q88 68 100 82Z",
      mixHex(t.p.light, "#ffffff", 0.4),
    ) +
      flat("M50 108Q100 140 150 108V134H50Z", t.shade, 0.2) +
      // Eye patches: drops that run down toward the nose.
      flat(
        "M110 102Q106 88 114 79Q124 73 134 80Q140 88 135 98Q128 106 118 106Q112 106 110 102Z",
        t.patch,
      ) +
      flat(
        "M90 102Q94 88 86 79Q76 73 66 80Q60 88 65 98Q72 106 82 106Q88 106 90 102Z",
        t.patch,
      ) +
      dot(74, 109, 6, 3.6, BLUSH, 0.55) +
      dot(126, 109, 6, 3.6, BLUSH, 0.55),
  ) +
  path(
    "M92 107Q100 103 108 107Q108 114 100 116.4Q92 114 92 107Z",
    t.patch,
    ' stroke-width="1.4"',
  ) +
  dot(97, 108.6, 2.6, 1.4, "#ffffff", 0.6) +
  // Deadpan, but for one corner.
  line("M91 120.4Q101 122.6 110 117.6", t.p.dark, 2.1);
const headSide = (k: Kit, t: Tones) =>
  k.form(
    "M131 88Q131 64 111 57.5Q93 53 78 62Q67 70 64 84Q56 94 43 101Q38 105 41 110Q46 117 62 117Q80 125 104 122Q122 117 131 104Z",
    fur(k, t, "head", 54, 130),
    flat(
      "M68 78Q84 66 102 74Q112 84 109 98Q104 114 84 119Q60 122 38 114V100Q58 96 68 78Z",
      mixHex(t.p.light, "#ffffff", 0.4),
    ) +
      flat("M38 112Q90 134 136 100V132H38Z", t.shade, 0.22) +
      flat(
        "M69 103Q66 88 75 80Q86 74 96 81Q102 90 97 99Q90 107 79 107Q72 107 69 103Z",
        t.patch,
      ) +
      dot(100, 110, 7, 4.2, BLUSH, 0.55),
  ) +
  path(
    "M39 105Q41 99.4 48 99.4Q53 102 51 106.6Q46 110.4 41 109.4Q38.6 108 39 105Z",
    t.patch,
    ' stroke-width="1.4"',
  ) +
  dot(44, 103, 2.2, 1.3, "#ffffff", 0.6) +
  line("M50 113Q60 114.6 69 109.6", t.p.dark, 2.1);
const headBack = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    fur(k, t, "head", 54, 130),
    flat("M50 102Q100 138 150 102V134H50Z", t.shade, 0.35) +
      flat("M78 50H122Q120 78 100 92Q80 78 78 50Z", t.patch, 0.32) +
      line(
        "M72 80l1 7M128 80l-1 7M80 98l1 6M120 98l-1 6M100 102v7",
        t.shade,
        1.8,
        0.55,
      ),
  );

// ----------------------------------------------------------------------- Body
/** Three turns of the same wire round a wrist. */
const cuff = (t: Tones, x: number, y: number, tilt: number, half = 8) =>
  wound(
    t,
    [-1, 0, 1]
      .map(
        (i) =>
          `M${x - half} ${y + i * 5 - tilt}Q${x} ${y + i * 5 + 2.4} ${x + half} ${y + i * 5 + tilt}`,
      )
      .join(""),
    3,
  );

export const coilemurRedesign: Redesign = {
  palette: {
    light: "#f7f3ea",
    mid: "#a9a6bd",
    dark: "#2c2840",
    glow: "#ffd84a",
    accent: "#dd7f35",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: magnet(k, t, [
          [112, 154, 7],
          [128, 166, 7.4],
          [139, 156, 7.6],
          [139, 128, 7.8],
          [144, 106, 8],
          [158, 97, 8.2],
          [171, 107, 8],
          [174, 128, 7.8],
          [174, 146, 7.6],
        ]),
        armL:
          arm(
            k,
            t.limb,
            "armL",
            "M93 117Q77 126 68 143Q66 156 75 158Q84 157 89 146Q99 134 100 123Q98 116 93 117",
          ) + cuff(t, 77, 144, 3),
        legL: foot(k, t.limb, 90, 13),
        legR: foot(k, t.limb, 111, 13),
        body: k.form(
          "M84 116Q102 107 116 115Q126 132 123 150Q120 164 108 167H90Q79 162 77 146Q76 128 84 116Z",
          fur(k, t, "body", 110, 176),
          dot(80, 146, 13, 21, t.p.light, 0.95) +
            flat("M68 104H132V121Q98 137 68 123Z", t.shade, 0.4),
        ),
        armR:
          arm(
            k,
            t.limb,
            "armR",
            "M104 118Q90 127 82 147Q81 160 91 161Q101 160 105 148Q114 135 114 125Q111 117 104 118",
          ) + cuff(t, 93, 147, 2.4),
        earFar: ear(k, t, 1, { dx: -43 }),
        ears: ear(k, t, 1, { dx: -24 }),
        head: headSide(k, t),
        eyes: eye(83, ctx.palette.glow, 8.6, 9.6),
      };
    } else {
      const back = dir === "up";
      const hand = (out: number) => {
        const at = sided(out);
        return (
          arm(
            k,
            t.limb,
            `arm${out}`,
            at(
              "M117 117Q132 124 135 144Q136 158 127 160Q118 159 118 146L115 134",
            ),
          ) + cuff(t, 100 + out * 26.4, 146, out * -1.6)
        );
      };
      layers = {
        tail: magnet(
          k,
          t,
          [
            [100, 152, 7],
            [116, 167, 7.4],
            [134, 164, 7.6],
            [139, 142, 7.8],
            [139, 119, 7.8],
            [147, 101, 8],
            [161, 98, 8.2],
            [171, 110, 8],
            [173, 130, 7.8],
            [173, 146, 7.6],
          ],
          back,
        ),
        legL: foot(k, t.limb, 87, 13),
        legR: foot(k, t.limb, 113, 13),
        body: k.form(
          "M83 115Q100 107 117 115Q126 132 123 150Q120 164 110 167H90Q80 164 77 150Q74 132 83 115Z",
          fur(k, t, "body", 110, 176),
          (back ? "" : dot(100, 146, 15, 20, t.p.light, 0.95)) +
            flat("M66 104H134V121Q100 138 66 121Z", t.shade, 0.4),
        ),
        armL: hand(-1),
        armR: hand(1),
        earFar: ear(k, t, -1, { back }) + ear(k, t, 1, { back }),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back
          ? ""
          : eye(77, ctx.palette.glow, 8.6, 9.6) +
            eye(123, ctx.palette.glow, 8.6, 9.6),
      };
    }
    return { layers, defs: k.take() };
  },
};
