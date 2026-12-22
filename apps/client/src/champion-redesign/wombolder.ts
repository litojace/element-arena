import { mixHex } from "../champion-markings";
import {
  definitions,
  dot,
  flat,
  group,
  line,
  path,
  stone,
  type Pt,
} from "./kit";
import { arm, foot, sided, type LimbTones } from "./limbs";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Wombolder, the door of its own burrow. A wombat stops its burrow with its
 * rump, so this one's rump is a slab of rock, as square as a door. It keeps
 * score on it: one scratch for every visitor who bounced off.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
const BLUSH = "#f08a78";

function tonesOf({ palette: p }: RedesignContext) {
  const shade = mixHex(p.mid, p.dark, 0.4);
  return {
    p,
    lit: mixHex(p.light, p.mid, 0.22),
    coat: mixHex(p.light, p.mid, 0.62),
    shade,
    muzzle: mixHex(p.light, p.mid, 0.18),
    nose: mixHex(p.dark, p.mid, 0.1),
    rock: p.accent,
    rockLit: mixHex(p.accent, "#ffffff", 0.42),
    rockDeep: mixHex(p.accent, p.dark, 0.45),
    moss: p.glow,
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
      [0.35, t.coat],
      [0.75, t.p.mid],
      [1, t.shade],
    ],
  );
const ticks = (t: Tones, d: string) => line(d, t.shade, 1.8, 0.6);

// ----------------------------------------------------------------------- Slab
const rock = (k: Kit, t: Tones, x0: number, x1: number) =>
  k.linear(
    "rock",
    [x0, 100, x1, 176],
    [
      [0, t.rockLit],
      [0.4, t.rock],
      [1, t.rockDeep],
    ],
  );
/** Moss along the top edge of the slab, thick where the rain sits. */
const moss = (t: Tones, d: string, blades: string) =>
  path(d, t.moss, ' stroke-width="1.7"') +
  line(blades, mixHex(t.moss, "#ffffff", 0.4), 2, 0.8);
const FRONT_SLAB: Pt[] = [
  [30, 104],
  [44, 88],
  [156, 88],
  [170, 104],
  [174, 138],
  [170, 172],
  [30, 172],
  [26, 138],
];
const slabFront = (k: Kit, t: Tones) =>
  k.form(
    stone(FRONT_SLAB, 8),
    rock(k, t, 40, 160),
    flat("M26 138L46 120L40 174H26Z", t.rockLit, 0.4) +
      flat("M176 138L152 118L156 174H176Z", t.rockDeep, 0.5) +
      line("M162 126L155 134L160 142", t.rockDeep, 2.2, 0.8),
  ) +
  moss(
    t,
    "M173 122Q175 100 158 87.5Q148 85 142 92Q147 98 152 97Q153 107 160 106Q164 120 173 122Z",
    "M164 103l-3 -5",
  );
/** From behind: the door itself, chipped at the corners, with its tally. */
const slabBack = (k: Kit, t: Tones) =>
  k.form(
    stone(FRONT_SLAB, 8),
    rock(k, t, 40, 160),
    flat("M30 104L44 88H156L170 104L152 111H50Z", t.rockLit, 0.6) +
      flat("M170 104L152 111L155 160L170 174L178 138Z", t.rockDeep, 0.5) +
      flat("M30 172L48 160H155L170 172V180H30Z", t.rockDeep, 0.55) +
      line("M152 111L141 124L146 133L136 142", t.rockDeep, 2.4, 0.9),
  ) +
  tally(t, [68, 78, 88, 98, 112, 122], 122) +
  moss(
    t,
    "M25 122Q25 101 43 87.5Q64 83 90 87Q96 92 89 96.5Q80 94 75 101Q67 95 60 104Q52 101 48 112Q41 114 39 122Q31 132 25 122Z",
    "M36 105l3 -5M52 94l4 -2M74 91l5 0",
  );
/** One scratch for each visitor: a deep cut, with its lit edge. */
function tally(t: Tones, xs: number[], y: number) {
  const cuts = (dx: number, dy: number) =>
    xs.map((x) => `M${x + dx} ${y + dy}l-2 22`).join("") +
    `M${xs[0] - 7 + dx} ${y + 18 + dy}L${xs[3] + 6 + dx} ${y + 4 + dy}`;
  return line(cuts(1.6, 0.8), t.rockLit, 3.6) + line(cuts(0, 0), t.rockDeep, 3);
}
const slabSide = (k: Kit, t: Tones) =>
  k.form(
    stone(
      [
        [98, 98],
        [112, 88],
        [150, 90],
        [166, 104],
        [172, 138],
        [168, 172],
        [104, 172],
      ],
      8,
    ),
    rock(k, t, 108, 170),
    flat("M96 98L112 88L150 90L166 104L144 112L112 110Z", t.rockLit, 0.6) +
      flat("M166 104L144 112L148 176H172L176 138Z", t.rockDeep, 0.45) +
      line("M130 124L137 134L131 142L138 152", t.rockDeep, 2.2, 0.8),
  ) +
  moss(
    t,
    "M111 87Q142 84 160 97Q165 105 157 107Q149 99 143 105Q136 95 128 101Q119 99 118 95Q109 94 111 87Z",
    "M126 92l5 1M145 96l4 3",
  );

// ----------------------------------------------------------------------- Head
/** A short round ear, low on the side of the block, held flat. */
const ear = (k: Kit, t: Tones, out: number, { dx = 0, back = false } = {}) => {
  const at = sided(out);
  const edge = `M${128 + dx} 61Q${134 + dx} 50 ${147 + dx} 51Q${160 + dx} 53 ${160 + dx} 63Q${159 + dx} 73 ${148 + dx} 80`;
  return k.form(
    at(`${edge}Z`),
    k.linear(
      `ear${out}${dx}`,
      [100, 50, 100, 80],
      [
        [0, t.coat],
        [1, t.p.mid],
      ],
    ),
    back
      ? ""
      : flat(
          at(
            `M${135 + dx} 64Q${139 + dx} 56.5 ${147 + dx} 57Q${154 + dx} 58.5 ${153.5 + dx} 64L${146 + dx} 73Z`,
          ),
          t.nose,
          0.55,
        ),
    { outline: at(edge) },
  );
};
/** As wide at the brow as at the jaw: a block with its corners worn off. */
const HEAD =
  "M66 58Q100 53.5 134 58Q151 61 153 78Q156 92 155 106Q153 120 138 123Q100 128.5 62 123Q47 120 45 106Q44 92 47 78Q49 61 66 58Z";
/** Two digger's teeth, always showing. */
const teeth = (x: number, y: number) =>
  path(
    `M${x - 5} ${y}H${x + 5}L${x + 4.4} ${y + 6.4}Q${x + 2} ${y + 7.4} ${x} ${y + 6}Q${x - 2} ${y + 7.4} ${x - 4.4} ${y + 6.4}Z`,
    "#fffaf0",
    ' stroke-width="1.5"',
  ) + `<path d="M${x} ${y}V${y + 6}" stroke-width="1.3" fill="none"/>`;
const headFront = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    fur(k, t, "head", 54, 130),
    flat("M40 106Q100 136 160 106V132H40Z", t.shade, 0.4) +
      // Broad pale cheeks, out to the edge of the block.
      flat(
        "M45 98Q70 92 82 102Q92 112 100 112Q108 112 118 102Q130 92 155 98V116Q128 126 100 125Q72 126 45 116Z",
        t.muzzle,
        0.85,
      ) +
      dot(60, 109, 7, 4.4, BLUSH, 0.55) +
      dot(140, 109, 7, 4.4, BLUSH, 0.55),
  ) +
  ticks(
    t,
    "M80 63l.5 6M93 61l.5 6M107 61l-.5 6M120 63l-.5 6M87 72l.5 5M100 71v5M113 72l-.5 5",
  ) +
  teeth(100, 114.6) +
  line(
    "M100 108V113M86 117Q92 113.6 100 114Q108 113.6 114 117",
    t.p.dark,
    2.2,
  ) +
  // The biggest nose in the arena: a bare leather plate, brow to lip.
  path(
    "M80 92Q82 84 92 84.5Q100 86 108 84.5Q118 84 120 92Q120 104 108 108.5Q100 110.5 92 108.5Q80 104 80 92Z",
    t.nose,
  ) +
  flat("M86 90Q92 86.5 98 88.5Q95 93 89 93.4Q85 93 86 90Z", "#ffffff", 0.42) +
  line("M90 101Q93 97.5 96 100.5M110 101Q107 97.5 104 100.5", "#1d120b", 2.6);
/** In profile the block goes on: a blunt face, the nose flat on its front. */
const headSide = (k: Kit, t: Tones) =>
  k.form(
    "M134 88Q135 64 116 58.5Q96 54 74 58.5Q62 62 58 76L49 86Q46 94 47 104Q49 119 62 122.5Q88 128 116 123Q132 119 134 104Z",
    fur(k, t, "head", 54, 130),
    flat("M42 108Q90 134 138 102V132H42Z", t.shade, 0.4) +
      flat(
        "M46 100Q64 106 76 98Q90 94 112 102Q122 108 118 116Q90 126 58 122Q46 116 46 100Z",
        t.muzzle,
        0.85,
      ) +
      dot(102, 110, 7.5, 4.6, BLUSH, 0.55),
  ) +
  ticks(t, "M86 63l.5 6M100 61l0 6M114 65l-1 5M93 72l.5 5M107 72l-.5 5") +
  teeth(56, 112.4) +
  line("M51 108L52 112Q60 115 72 113", t.p.dark, 2.2) +
  path(
    "M44 95Q44 85 53 82.5Q63 83 64.5 92Q64 103 54 107.5Q45.5 107 44 95Z",
    t.nose,
  ) +
  flat("M48 90Q51 86 56 86.6Q56 91 50 93Q47 93 48 90Z", "#ffffff", 0.45) +
  line("M50 100.5Q53 97 56.5 100", "#1d120b", 2.6);
const headBack = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    fur(k, t, "head", 54, 130),
    flat("M44 100Q100 134 156 100V132H44Z", t.shade, 0.4) +
      ticks(
        t,
        "M80 66l.5 6M100 64v6M120 66l-.5 6M68 80l.5 6M90 82l.5 6M110 82l-.5 6M132 80l-.5 6M78 96l.5 5M100 98v5M122 96l-.5 5",
      ),
  );

// ----------------------------------------------------------------------- Body
/** Three digging claws on the end of a paw. */
const claws = (t: Tones, x: number, y: number, step = 5.6) =>
  [-1, 0, 1]
    .map((i) =>
      path(
        `M${x + i * step - 2.4} ${y - 3}Q${x + i * step} ${y - 6} ${x + i * step + 2.4} ${y - 3}L${x + i * step + 0.6} ${y + 6}Q${x + i * step} ${y + 7.4} ${x + i * step - 0.6} ${y + 6}Z`,
        mixHex(t.p.light, "#ffffff", 0.5),
        ' stroke-width="1.5"',
      ),
    )
    .join("");
/** The bush boomerang, stuck through the belt at the hip, ready to draw. */
const boomerang = (x: number, y: number) =>
  group(
    path(
      "M-17 8Q-9 -10 2 -9Q13 -8 18 7Q17 11 13 8Q8 -1 1 -1Q-6 0 -12 11Q-16 13 -17 8Z",
      "#d98a45",
    ) + line("M-12 3l4 3M9 -3l-3 4", "#fff0d0", 2.2),
    `translate(${x} ${y}) rotate(-68)`,
  );

export const wombolderRedesign: Redesign = {
  palette: {
    light: "#efdcc0",
    mid: "#ad8055",
    dark: "#3e2a1a",
    glow: "#8fca5c",
    accent: "#8b8f99",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        wings: slabSide(k, t),
        armL:
          arm(
            k,
            t.limb,
            "armL",
            "M80 120Q66 130 60 146Q57 158 66 162Q78 163 82 152Q88 142 94 132",
          ) + claws(t, 66, 162, 5),
        legL: foot(k, t.limb, 88, 16),
        legR: foot(k, t.limb, 116, 16),
        body: k.form(
          "M74 116Q98 104 120 112Q124 116 125 121L133 123L128 130L136 135L129 141L135 148L128 152Q122 166 108 168H84Q68 164 64 147Q63 128 74 116Z",
          fur(k, t, "body", 108, 176),
          dot(77, 148, 16, 20, t.muzzle, 0.9) +
            flat("M60 104H130V120Q96 138 60 122Z", t.shade, 0.42) +
            line("M62 147Q92 156 124 146", t.nose, 5),
        ),
        armR:
          arm(
            k,
            t.limb,
            "armR",
            "M96 118Q86 132 82 148Q80 162 92 165Q105 165 108 152Q114 138 116 126",
          ) + claws(t, 92, 165),
        earFar: ear(k, t, 1, { dx: -50 }),
        ears: ear(k, t, 1, { dx: -28 }),
        head: headSide(k, t),
        eyes: eye(85, ctx.palette.glow, 7.4, 8.6),
      };
    } else {
      const back = dir === "up";
      const paw = (out: number) =>
        arm(
          k,
          t.limb,
          `arm${out}`,
          sided(out)(
            "M124 118Q146 122 151 142Q153 160 142 164Q129 166 125 154Q122 144 122 134",
          ),
        ) + (back ? "" : claws(t, 100 + out * 40, 164));
      layers = {
        wings: back ? slabBack(k, t) : slabFront(k, t),
        legL: foot(k, t.limb, 79, 18),
        legR: foot(k, t.limb, 121, 18),
        body:
          k.form(
            "M66 115Q100 105 134 115Q145 134 142 153Q138 166 124 168H76Q62 166 58 153Q55 134 66 115Z",
            fur(k, t, "body", 108, 176),
            dot(100, 149, 26, 20, t.muzzle, 0.9) +
              flat("M54 104H146V121Q100 140 54 121Z", t.shade, 0.42) +
              line("M56 147Q100 158 144 147", t.nose, 5),
          ) + (back ? "" : boomerang(110, 147)),
        armL: paw(-1),
        armR: paw(1),
        earFar:
          ear(k, t, -1, { dx: -2, back }) + ear(k, t, 1, { dx: -2, back }),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back
          ? ""
          : eye(67, ctx.palette.glow, 7.4, 8.6) +
            eye(133, ctx.palette.glow, 7.4, 8.6),
      };
    }
    return { layers, defs: k.take() };
  },
};
