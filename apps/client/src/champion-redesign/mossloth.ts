import { mixHex } from "../champion-markings";
import { definitions, dot, flat, line, mirroredPath, path } from "./kit";
import { arm, foot, sided, type LimbTones } from "./limbs";
import { fiddlehead, flower } from "./plants";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Mossloth, a garden that forgot to move. One idea: it has sat so long that
 * moss hangs from its head and shoulders like hair, its long arms have sunk to
 * the ground on both sides, and the fern on its crown never unrolled.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
const BLUSH = "#f0a090";
const CLAW = "#f6eccf";

function tonesOf({ palette: p }: RedesignContext) {
  const shade = mixHex(p.mid, p.dark, 0.34);
  return {
    p,
    coat: mixHex(p.light, p.mid, 0.62),
    shade,
    stripe: mixHex(p.dark, p.mid, 0.16),
    mossLit: mixHex(p.glow, "#fbffd8", 0.42),
    moss: p.glow,
    mossDeep: mixHex(p.glow, p.dark, 0.42),
    limb: {
      top: mixHex(p.light, p.mid, 0.6),
      base: p.mid,
      shade,
      ink: p.dark,
    } satisfies LimbTones,
  };
}
const fur = (k: Kit, t: Tones, name: string, y0: number, y1: number) =>
  k.linear(
    name,
    [86, y0, 112, y1],
    [
      [0, mixHex(t.p.light, t.p.mid, 0.3)],
      [0.45, t.coat],
      [0.78, t.p.mid],
      [1, t.shade],
    ],
  );
/** A sheet of moss: lit on top, its hanging ends in shade. */
const moss = (
  k: Kit,
  t: Tones,
  name: string,
  d: string,
  [y0, y1]: readonly [number, number],
  inner = "",
) =>
  k.form(
    d,
    k.linear(
      name,
      [90, y0, 104, y1],
      [
        [0, t.mossLit],
        [0.42, t.moss],
        [1, t.mossDeep],
      ],
    ),
    inner,
  );

// ----------------------------------------------------------------------- Moss
const CROWN_FRONT =
  "M56 100Q47 84 58 68Q64 56 78 55Q88 49 100 53Q114 48 124 55Q137 57 143 69Q153 84 144 100Q147 108 144 117Q138 112 137 102Q134 92 135 86Q131 86 129 90Q125 85 124 79Q119 84 114 92Q112 82 108 77Q103 82 98 90Q95 82 92 77Q86 82 82 90Q79 84 78 79Q73 82 71 89Q67 87 65 84Q66 94 63 104Q62 113 56 118Q52 110 56 100Z";
const CROWN_BACK =
  "M56 100Q47 84 58 68Q64 56 78 55Q88 49 100 53Q114 48 124 55Q137 57 143 69Q153 84 144 100Q148 110 146 121Q140 117 137 110Q136 122 129 127Q124 121 122 114Q119 126 111 130Q105 124 104 116Q100 130 92 130Q88 122 87 115Q82 126 74 127Q70 120 69 111Q64 122 54 121Q51 111 56 100Z";
const CROWN_SIDE =
  "M67 82Q65 64 80 57Q92 49 106 54Q124 55 132 68Q142 84 138 104Q142 116 139 121Q132 118 129 112Q127 124 119 127Q113 121 113 112Q109 120 102 125Q98 114 100 100Q96 92 96 84Q91 85 88 90Q84 86 83 79Q77 81 73 87Q69 86 67 82Z";
const tufts = (d: string, t: Tones) => line(d, t.mossDeep, 2, 0.55);

// ----------------------------------------------------------------------- Head
const HEAD =
  "M100 56Q126 56 138 72Q147 86 143 102L148 114L138 112L139 122L128 118Q116 125.5 100 125.5Q84 125.5 72 118L61 122L62 112L52 114L57 102Q53 86 62 72Q74 56 100 56Z";
const stripe =
  "M110 87Q121 80 133 89Q143 99 140 112Q128 114 117 106Q107 98 110 87Z";
const headFront = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    fur(k, t, "head", 54, 128),
    flat(
      "M100 80Q116 68 132 78Q143 92 136 108Q122 122 100 122Q78 122 64 108Q57 92 68 78Q84 68 100 80Z",
      mixHex(t.p.light, "#ffffff", 0.25),
    ) +
      flat("M50 110Q100 136 150 110V132H50Z", t.shade, 0.25) +
      flat(stripe, t.stripe, 0.92) +
      flat(mirroredPath(stripe), t.stripe, 0.92) +
      dot(76, 113, 7, 4, BLUSH, 0.55) +
      dot(124, 113, 7, 4, BLUSH, 0.55),
  ) +
  path(
    "M89 102Q100 97 111 102Q111 110 100 112Q89 110 89 102Z",
    t.stripe,
    ' stroke-width="1.4"',
  ) +
  dot(96, 103, 3.4, 1.6, "#ffffff", 0.5) +
  // A smile that has had all day to spread.
  line("M84 112.5Q90 118.6 100 118.4Q110 118.6 116 112.5", t.p.dark, 2.2);
const headSide = (k: Kit, t: Tones) =>
  k.form(
    "M134 88Q134 62 108 56Q84 53 70 66Q60 76 60 90Q49 95 48 104Q49 115 64 119Q82 126 104 124L113 121L121 129L123 118L133 120L130 109Q134 100 134 88Z",
    fur(k, t, "head", 54, 128),
    flat(
      "M62 86Q70 73 86 77Q102 82 104 97Q102 113 84 119Q58 122 46 110Q46 96 62 86Z",
      mixHex(t.p.light, "#ffffff", 0.25),
    ) +
      flat("M44 112Q90 136 138 104V134H44Z", t.shade, 0.25) +
      flat(
        "M71 90Q80 79 94 87Q108 96 110 110Q96 114 83 107Q70 101 71 90Z",
        t.stripe,
        0.92,
      ) +
      dot(88, 114, 7, 4, BLUSH, 0.55),
  ) +
  path(
    "M46 102Q49 96 57 97Q61 101 58 106Q52 109 47 107Q45 105 46 102Z",
    t.stripe,
    ' stroke-width="1.4"',
  ) +
  dot(51.6, 100, 2.6, 1.4, "#ffffff", 0.5) +
  line("M53 112Q64 117.6 76 111", t.p.dark, 2.2);
const headBack = (k: Kit, t: Tones) =>
  k.form(HEAD, fur(k, t, "head", 54, 128), "");
/** What grows on the crown, low enough for a hat. */
const garden = (t: Tones, dx = 0) =>
  fiddlehead(108 + dx, 55, t.moss, t.p.dark) +
  flower(82 + dx, 60, t.p.accent, 4) +
  flower(93 + dx, 56, "#ffffff", 3);

// ----------------------------------------------------------------------- Arms
/** Three long hooks, laid on the ground, for a hand at (x, 164). */
const claws = (x: number, at: (d: string) => string) =>
  [0, 7.5, 15]
    .map((dx) => {
      const X = (v: number) => (x + dx + v).toFixed(1);
      return path(
        at(
          `M${X(-3.4)} 161Q${X(-5)} 171 ${X(-12)} 174Q${X(-3)} 179 ${X(2)} 173Q${X(4.4)} 168 ${X(3.6)} 161Z`,
        ),
        CLAW,
        ' stroke-width="1.5"',
      );
    })
    .join("");
/** From the shoulder out, down, and to rest: longer than it has any need for. */
const longArm = (k: Kit, t: Tones, out: number) => {
  const at = sided(out);
  return (
    claws(153, at) +
    arm(
      k,
      t.limb,
      `arm${out}`,
      at(
        "M112 118Q132 106 152 114Q168 122 171 140L178 144L172 149L176 157L170 159Q170 168 160 168Q149 168 146 160Q148 146 142 138Q134 132 116 138",
      ),
      line(at("M160 128l3 6M162 142l2 6M153 134l2 7"), t.shade, 1.8, 0.7),
    ) +
    moss(
      k,
      t,
      `shoulder${out}`,
      at(
        "M108 120Q116 104 138 104Q158 105 166 120Q171 132 171 147Q163 142 160 131Q158 143 150 152Q144 142 144 130Q139 134 133 138Q127 134 126 127Q118 132 108 130Z",
      ),
      [102, 146],
      line(at("M140 112q4 -4 8 0M152 119q3 -4 7 0"), t.mossDeep, 1.8, 0.5),
    ) +
    (out > 0
      ? flower(153, 114, t.p.accent, 3.6)
      : flower(52, 117, "#ffffff", 3.2))
  );
};
/** In profile it hangs forward, its knuckles a step ahead of the feet. */
const sideArm = (k: Kit, t: Tones, name: string, dx: number) => {
  const X = (v: number) => v + dx;
  return (
    claws(X(62), (d) => d) +
    arm(
      k,
      t.limb,
      name,
      `M${X(104)} 112Q${X(84)} 116 ${X(70)} 132Q${X(57)} 146 ${X(55)} 160Q${X(58)} 168 ${X(70)} 168Q${X(80)} 167 ${X(80)} 158L${X(89)} 161Q${X(86)} 154 ${X(88)} 149L${X(98)} 152Q${X(95)} 146 ${X(97)} 142Q${X(114)} 137 ${X(119)} 124Q${X(118)} 112 ${X(104)} 112`,
      line(
        `M${X(76)} 138l-4 6M${X(68)} 150l-3 6M${X(84)} 142l-3 6`,
        t.shade,
        1.8,
        0.7,
      ),
    )
  );
};
const belly = (t: Tones, x: number, rx: number) =>
  dot(x, 147, rx, 19, t.p.light, 0.9);

export const mosslothRedesign: Redesign = {
  palette: {
    light: "#f7efd9",
    mid: "#b7a27c",
    dark: "#3b3022",
    glow: "#8ccb58",
    accent: "#ff9fc4",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        // Moss over the shoulder and down the upper back.
        wings: moss(
          k,
          t,
          "mantle",
          "M98 112Q112 98 130 104Q148 113 153 134Q155 146 153 157Q145 150 142 140Q141 152 134 161Q127 152 126 139Q120 148 112 150Q106 140 104 130Z",
          [100, 156],
          tufts("M134 116q4 -3 8 1M126 126q4 -3 8 1", t),
        ),
        armL: sideArm(k, t, "armL", -13),
        legL: foot(k, t.limb, 94, 13),
        legR: foot(k, t.limb, 116, 14),
        body: k.form(
          "M86 116Q104 107 120 114Q134 130 133 150Q130 165 116 168H94Q82 163 79 148Q77 130 86 116Z",
          fur(k, t, "body", 108, 178),
          belly(t, 84, 12) +
            flat("M70 104H136V122Q100 138 70 124Z", t.shade, 0.4) +
            line("M118 142l3 6M112 154l3 6", t.shade, 1.8, 0.7),
        ),
        armR:
          sideArm(k, t, "armR", 4) +
          moss(
            k,
            t,
            "shoulder",
            "M94 112Q106 102 120 108Q130 116 130 136Q123 132 119 125Q117 136 109 145Q104 136 103 126Q97 131 91 132Q88 120 94 112Z",
            [102, 142],
          ) +
          flower(113, 114, t.p.accent, 3.4),
        head: headSide(k, t),
        eyes: eye(82, ctx.palette.glow, 8.4, 9.6),
        flame:
          moss(
            k,
            t,
            "crown",
            CROWN_SIDE,
            [50, 122],
            tufts("M94 64q5 -4 10 0M112 70q5 -4 10 1M120 88q4 -4 8 1", t),
          ) + garden(t, 0),
      };
    } else {
      const back = dir === "up";
      layers = {
        legL: foot(k, t.limb, 86, 14),
        legR: foot(k, t.limb, 114, 14),
        body: k.form(
          "M80 116Q100 107 120 116Q130 134 127 152Q122 166 110 168H90Q78 166 73 152Q70 134 80 116Z",
          fur(k, t, "body", 108, 178),
          (back
            ? line("M88 140l-3 6M112 140l3 6M100 150v7", t.shade, 1.8, 0.7)
            : belly(t, 100, 16)) +
            flat("M66 104H134V122Q100 138 66 122Z", t.shade, 0.4),
        ),
        armL: longArm(k, t, -1),
        armR: longArm(k, t, 1),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back
          ? ""
          : eye(78, ctx.palette.glow, 8.4, 9.6) +
            eye(122, ctx.palette.glow, 8.4, 9.6),
        flame:
          moss(
            k,
            t,
            "crown",
            back ? CROWN_BACK : CROWN_FRONT,
            [50, back ? 128 : 114],
            tufts(
              back
                ? "M74 72q5 -4 10 0M112 70q5 -4 10 0M92 86q5 -4 10 0M64 92q5 -4 9 0M124 92q5 -4 10 0M80 104q5 -4 9 0M108 104q5 -4 9 0"
                : "M66 70q4 -4 9 0M126 68q4 -4 9 0M112 62q4 -3 8 0",
              t,
            ),
          ) + garden(t),
      };
    }
    return { layers, defs: k.take() };
  },
};
