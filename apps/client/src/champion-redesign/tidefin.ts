import { mixHex } from "../champion-markings";
import {
  alongSpine,
  definitions,
  dot,
  flat,
  line,
  path,
  ribbon,
  tufted,
} from "./kit";
import { arm, foot, sided, type LimbTones } from "./limbs";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Tidefin, with a river running over it from crown to tail. One idea: a pale
 * current starts at the brow, goes down the back, and stands up behind as a
 * wave about to break, which is its tail.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
type Spine = readonly (readonly [number, number, number])[];
type Place = (d: string) => string;
const BLUSH = "#ff9ab8";

function tonesOf({ palette: p, replaced }: RedesignContext) {
  const shade = mixHex(p.mid, p.dark, 0.4);
  return {
    p,
    /** A skin with its own headwear takes the headband off. */
    bare: replaced.includes("flame"),
    foam: mixHex(p.light, "#ffffff", 0.65),
    coat: mixHex(p.light, p.mid, 0.68),
    shade,
    gillLit: mixHex(p.glow, "#ffffff", 0.45),
    gillDeep: mixHex(p.glow, p.dark, 0.32),
    cloth: p.accent,
    clothLit: mixHex(p.accent, p.mid, 0.4),
    limb: {
      top: mixHex(p.light, p.mid, 0.5),
      base: p.mid,
      shade,
      ink: p.dark,
    } satisfies LimbTones,
  };
}
const skin = (k: Kit, t: Tones, name: string, y0: number, y1: number) =>
  k.linear(
    name,
    [86, y0, 112, y1],
    [
      [0, mixHex(t.p.light, t.p.mid, 0.22)],
      [0.42, t.coat],
      [0.78, t.p.mid],
      [1, t.shade],
    ],
  );
/** The current: one broad pale stream with a thread beside it. */
const current = (t: Tones, d: string, width: number) =>
  line(d, t.foam, width, 0.75);

// ----------------------------------------------------------------------- Tail
/** A wave about to break: it rises, leans over, and ends in foam. */
const WAVE =
  "M104 150Q128 154 142 146Q158 136 158 122Q156 114 147 117Q139 119 141 127Q132 122 136 112Q144 100 160 102Q180 106 181 132Q180 160 158 171Q134 180 106 168Z";
/** From behind it lies over the back: it starts at the hip, clear of the sash. */
const WAVE_BEHIND = WAVE.replace(
  "M104 150Q128 154",
  "M121 153Q133 151",
).replace("Q134 180 106 168Z", "Q138 178 121 170Z");
const FOAM =
  "M141 128Q131 124 134 113Q138 103 147 104Q150 97 159 99Q166 96 171 103Q179 104 179 113Q184 120 180 126Q174 128 172 120Q167 121 166 114Q160 117 157 112Q152 116 148 114Q139 118 141 128Z";
const wave = (k: Kit, t: Tones, behind = false) =>
  k.form(
    behind ? WAVE_BEHIND : WAVE,
    k.linear(
      "wave",
      // Seen from behind, its root clears into the hip.
      behind ? [119, 162, 168, 112] : [113, 160, 166, 108],
      [
        [0, t.p.mid, behind ? 0 : 1],
        [0.14, t.p.mid, 1],
        [0.6, t.p.mid],
        [1, t.coat],
      ],
    ),
    current(t, "M124 161Q144 160 158 150Q172 136 168 118", 5.4) +
      line("M128 170Q150 168 164 156Q177 142 175 124", t.p.light, 2.2, 0.55),
    {
      outline:
        "M127 151Q135 150 142 146Q158 136 158 122Q156 114 147 117Q139 119 141 127Q132 122 136 112Q144 100 160 102Q180 106 181 132Q180 160 158 171Q142 178 127 175",
    },
  ) + path(FOAM, t.foam, ' stroke-width="1.7"');

// ----------------------------------------------------------------------- Head
/** A gill: a stalk with a soft fringe, streaming back as it swims. */
function gill(k: Kit, t: Tones, name: string, spine: Spine, at: Place) {
  const { shape } = tufted(spine, 6, 0.44);
  const [root] = spine;
  const [tip] = alongSpine(spine, 1, [1, 1]);
  return k.form(
    at(shape),
    k.linear(
      name,
      at === sided(1)
        ? [root[0], root[1], tip.x, tip.y]
        : [
            Number(at(`${root[0]} ${root[1]}`).split(" ")[0]),
            root[1],
            Number(at(`${tip.x} ${tip.y}`).split(" ")[0]),
            tip.y,
          ],
      [
        [0, t.gillDeep],
        [0.4, t.p.glow],
        [1, t.gillLit],
      ],
    ),
    line(
      at(
        alongSpine(spine, 6, [0, 0.92])
          .map(
            ({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`,
          )
          .join(""),
      ),
      t.gillDeep,
      2.6,
      0.7,
    ),
  );
}
const GILLS: readonly Spine[] = [
  [
    [134, 104, 4],
    [144.3, 108, 7],
    [152.6, 116, 5.6],
    [155.9, 126, 1],
  ],
  [
    [136, 90, 4],
    [146, 86, 8],
    [152.6, 86, 6.6],
    [155.9, 95, 1],
  ],
  [
    [128, 76, 4],
    [139.3, 63, 8],
    [148.4, 57, 6.8],
    [155.9, 62, 1],
  ],
];
const gills = (k: Kit, t: Tones, out: number) =>
  GILLS.map((spine, i) => gill(k, t, `gill${out}${i}`, spine, sided(out))).join(
    "",
  );
const HEAD =
  "M100 57Q126 57 140 72Q150 86 146 101Q138 124 100 125Q62 124 54 101Q50 86 60 72Q74 57 100 57Z";
/** The headband round the brow. */
const band = (t: Tones) =>
  t.bare
    ? ""
    : flat("M48 74Q100 60 152 74V84Q100 70 48 84Z", t.cloth) +
      line("M52 77Q100 63.6 148 77", t.clothLit, 1.6, 0.8);
const bandSide = (t: Tones) =>
  t.bare
    ? ""
    : flat("M58 80Q92 64 138 80V90Q92 74 54 90Z", t.cloth) +
      line("M60 81.6Q92 67.6 138 83.4", t.clothLit, 1.6, 0.8);
/** The drop of silver on it. */
const drop = (k: Kit, t: Tones, x: number, wide = 1) =>
  t.bare
    ? ""
    : path(
        `M${x} 66Q${x + 6.4 * wide} 73 ${x + 6 * wide} 77Q${x + 5 * wide} 82 ${x} 82Q${x - 5 * wide} 82 ${x - 6 * wide} 77Q${x - 6.4 * wide} 73 ${x} 66Z`,
        k.linear(
          "drop",
          [x - 5, 66, x + 5, 82],
          [
            [0, "#ffffff"],
            [1, mixHex(t.p.light, t.p.mid, 0.6)],
          ],
        ),
        ' stroke-width="1.6"',
      );
const headFront = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    skin(k, t, "head", 54, 128),
    current(t, "M96 52Q104 60 98 74", 9) +
      flat("M46 106Q100 134 154 106V132H46Z", t.shade, 0.35) +
      flat(
        "M66 108Q100 124 134 108Q126 126 100 126Q74 126 66 108Z",
        t.foam,
        0.55,
      ) +
      dot(66, 106, 8, 4.6, BLUSH, 0.65) +
      dot(134, 106, 8, 4.6, BLUSH, 0.65) +
      band(t) +
      drop(k, t, 100),
  ) +
  // An axolotl's smile goes nearly all the way round.
  line("M80 107Q90 115.4 100 115.4Q110 115.4 120 107", t.p.dark, 2.3) +
  line("M97 102.6h.1M103 102.6h.1", t.p.dark, 1.9, 0.7);
const headSide = (k: Kit, t: Tones) =>
  k.form(
    "M134 90Q132 66 110 58Q88 52 72 64Q60 74 56 88Q48 96 49 105Q53 118 74 122Q98 127 118 120Q132 112 134 90Z",
    skin(k, t, "head", 54, 128),
    current(t, "M82 52Q104 58 116 72Q128 88 130 112", 8) +
      flat("M44 108Q92 132 138 102V130H44Z", t.shade, 0.35) +
      flat("M46 106Q66 122 96 118Q84 128 60 124Z", t.foam, 0.55) +
      dot(99, 107, 8, 4.6, BLUSH, 0.65) +
      bandSide(t) +
      drop(k, t, 70, 0.7),
  ) +
  line("M52 108Q66 115.6 82 107", t.p.dark, 2.3) +
  line("M53 99h.1", t.p.dark, 1.9, 0.7);
const headBack = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    skin(k, t, "head", 54, 128),
    current(t, "M98 50Q108 72 98 92Q92 108 102 130", 11) +
      line("M112 54Q120 74 110 94Q106 108 112 126", t.foam, 2.4, 0.5) +
      flat("M46 102Q100 134 154 102V132H46Z", t.shade, 0.35) +
      band(t),
  ) + (t.bare ? "" : knot(t, 100, 75));
/** The band's knot, its two ends streaming like water. */
const knot = (t: Tones, x: number, y: number) =>
  path(
    `M${x} ${y}Q${x + 12} ${y + 6} ${x + 15} ${y + 24}L${x + 8} ${y + 20}L${x + 4} ${y + 27}Q${x + 3} ${y + 12} ${x} ${y}Z`,
    t.cloth,
    ' stroke-width="1.5"',
  ) +
  path(
    `M${x} ${y}Q${x - 14} ${y + 4} ${x - 20} ${y + 19}L${x - 12} ${y + 18}L${x - 9} ${y + 26}Q${x - 3} ${y + 12} ${x} ${y}Z`,
    t.cloth,
    ' stroke-width="1.5"',
  ) +
  path(
    `M${x - 5} ${y - 4}Q${x} ${y - 7} ${x + 5} ${y - 4}Q${x + 7} ${y + 1} ${x + 4} ${y + 5}Q${x} ${y + 7} ${x - 4} ${y + 5}Q${x - 7} ${y + 1} ${x - 5} ${y - 4}Z`,
    t.clothLit,
    ' stroke-width="1.5"',
  );
/** In profile the band's ends stream off the back of the head. */
const streamers = (t: Tones) =>
  path(
    ribbon([
      [128, 84, 4],
      [141, 82, 5],
      [152, 88, 4.4],
      [162, 84, 1],
    ]),
    t.cloth,
    ' stroke-width="1.5"',
  );

// ----------------------------------------------------------------------- Body
/** The river sash: cloth round the waist, its end loose at the hip. */
const sash = (t: Tones, d: string, x: number, y: number) =>
  line(d, t.p.dark, 11) +
  line(d, t.cloth, 7.6) +
  line(d, t.clothLit, 1.6, 0.9) +
  path(
    `M${x} ${y}Q${x + 9} ${y + 8} ${x + 8} ${y + 22}L${x + 2} ${y + 18}L${x - 4} ${y + 22}Q${x - 5} ${y + 8} ${x} ${y}Z`,
    t.cloth,
    ' stroke-width="1.6"',
  );

export const tidefinRedesign: Redesign = {
  palette: {
    light: "#e0fbff",
    mid: "#35bfe3",
    dark: "#0f3150",
    glow: "#ff82b2",
    accent: "#1f2f6b",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      const back: Place = (d) => d;
      layers = {
        tail: wave(k, t),
        armL: arm(
          k,
          t.limb,
          "armL",
          "M94 118Q78 122 69 134Q65 144 73 147Q82 147 89 139Q101 132 101 123Q99 116 94 118",
        ),
        legL: foot(k, t.limb, 90, 13),
        legR: foot(k, t.limb, 111, 13),
        body: k.form(
          "M85 116Q102 107 115 115Q126 132 123 150Q120 164 108 168H91Q80 163 78 147Q77 129 85 116Z",
          skin(k, t, "body", 110, 178),
          dot(82, 144, 12, 20, t.foam, 0.8) +
            current(t, "M116 110Q124 132 118 150Q114 160 124 172", 6) +
            flat("M68 104H132V121Q98 137 68 123Z", t.shade, 0.4) +
            sash(t, "M76 146Q100 156 126 146", 90, 151),
        ),
        armR: arm(
          k,
          t.limb,
          "armR",
          "M105 118Q92 126 84 142Q81 153 90 155Q99 154 105 144Q114 134 114 125Q111 117 105 118",
        ),
        earFar:
          (t.bare ? "" : streamers(t)) +
          (
            [
              [
                [120, 104, 4],
                [134, 110, 7],
                [146, 114, 5.6],
                [156, 123, 1],
              ],
              [
                [124, 90, 4],
                [138, 96, 8],
                [149, 98, 6.6],
                [161, 104, 1],
              ],
              [
                [118, 72, 4],
                [131, 63, 8],
                [143, 61, 6.8],
                [156, 68, 1],
              ],
            ] as const
          )
            .map((spine, i) => gill(k, t, `gill${i}`, spine, back))
            .join(""),
        head: headSide(k, t),
        eyes: eye(80, ctx.palette.mid, 8.6, 10.2),
      };
    } else {
      const back = dir === "up";
      const hand = (out: number) =>
        arm(
          k,
          t.limb,
          `arm${out}`,
          sided(out)(
            "M117 117Q132 125 134 143Q134 157 125 158Q117 157 117 145L114 133",
          ),
        );
      layers = {
        tail: wave(k, t, back),
        legL: foot(k, t.limb, 87, 13),
        legR: foot(k, t.limb, 113, 13),
        body: k.form(
          "M83 115Q100 107 117 115Q127 132 124 150Q120 165 110 168H90Q80 165 76 150Q73 132 83 115Z",
          skin(k, t, "body", 110, 178),
          (back
            ? current(t, "M101 108Q96 126 102 144Q106 160 98 174", 8)
            : dot(100, 146, 15, 21, t.foam, 0.8)) +
            flat("M66 104H134V121Q100 138 66 121Z", t.shade, 0.4) +
            sash(t, "M72 146Q100 156 128 146", back ? 112 : 88, 151),
        ),
        armL: hand(-1),
        armR: hand(1),
        earFar: gills(k, t, -1) + gills(k, t, 1),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back
          ? ""
          : eye(77, ctx.palette.mid, 8.6, 10.2) +
            eye(123, ctx.palette.mid, 8.6, 10.2),
      };
    }
    return { layers, defs: k.take() };
  },
};
