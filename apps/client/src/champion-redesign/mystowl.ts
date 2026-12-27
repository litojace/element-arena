import { mixHex } from "../champion-markings";
import { definitions, dot, flat, line, path, ribbon } from "./kit";
import { sided } from "./limbs";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Mystowl, an eclipse that looks back. One idea: each of its three eyes is an
 * eclipse, a black disk with the light burning round it and one bright bead on
 * the rim, in the wide pale face of an owl.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;

function tonesOf({ palette: p }: RedesignContext) {
  return {
    p,
    coat: mixHex(p.light, p.mid, 0.72),
    shade: mixHex(p.mid, p.dark, 0.38),
    night: mixHex(p.dark, "#000000", 0.2),
    dusk: mixHex(p.dark, p.mid, 0.32),
    rim: mixHex(p.light, "#ffffff", 0.5),
  };
}
const feathers = (k: Kit, t: Tones, name: string, y0: number, y1: number) =>
  k.linear(
    name,
    [86, y0, 112, y1],
    [
      [0, mixHex(t.p.light, t.p.mid, 0.3)],
      [0.4, t.coat],
      [0.75, t.p.mid],
      [1, t.shade],
    ],
  );
const star = (x: number, y: number, r: number, color: string) =>
  flat(
    `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`,
    color,
  );

// ---------------------------------------------------------------------- Plume
/** Its ear plumes, fanned up and out from the brow, a star at each tip. */
const RAYS = [
  [130, 78, 26, 30, 6.4],
  [124, 68, 44, 40, 7.2],
  [115, 62, 62, 36, 6.4],
] as const;
function ray(
  k: Kit,
  t: Tones,
  [x, y, angle, length, half]: readonly [
    number,
    number,
    number,
    number,
    number,
  ],
  mirror: boolean,
) {
  const a = (angle * Math.PI) / 180,
    dx = Math.cos(a) * (mirror ? -1 : 1),
    dy = -Math.sin(a),
    x0 = mirror ? 200 - x : x;
  const at = (s: number, lift = 0) =>
    [x0 + dx * length * s, y + dy * length * s - lift] as const;
  const [tx, ty] = at(1, 3);
  return (
    path(
      ribbon([
        [...at(0), half * 0.8],
        [...at(0.4), half],
        [...at(0.78, 1), half * 0.62],
        [tx, ty, 0.5],
      ]),
      k.linear(
        `ray${x0}`,
        [x0, y, tx, ty],
        [
          [0, t.shade],
          [0.4, t.p.mid],
          [1, t.rim],
        ],
      ),
    ) +
    line(
      `M${at(0.2)[0]} ${at(0.2)[1]}L${at(0.8, 1.6)[0]} ${at(0.8, 1.6)[1]}`,
      t.rim,
      1.6,
      0.6,
    ) +
    star(tx, ty, 5.4, t.p.glow)
  );
}
const corona = (k: Kit, t: Tones) =>
  RAYS.map((r) => ray(k, t, r, true) + ray(k, t, r, false)).join("");

// ----------------------------------------------------------------------- Head
const HEAD =
  "M100 54Q126 54 140 71Q150 87 146 104Q138 125 100 127Q62 125 54 104Q50 87 60 71Q74 54 100 54Z";
/**
 * An eclipse at (x, y): the corona's short rays, the ring of light, the dark
 * disk, and the last bead of sun, which is the eye's catchlight.
 */
function eclipse(
  k: Kit,
  t: Tones,
  x: number,
  y: number,
  r: number,
  wide = 1,
  shut = "",
) {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6 + 0.26,
      far = r * (i % 2 ? 1.62 : 1.42);
    const at = (d: number, turn = 0) =>
      `${(x + Math.cos(a + turn) * d * wide).toFixed(1)} ${(y + Math.sin(a + turn) * d).toFixed(1)}`;
    return `M${at(r * 1.1, -0.17)}L${at(far)}L${at(r * 1.1, 0.17)}Z`;
  }).join("");
  const ring = (size: number, fill: string, alpha = 1) =>
    dot(x, y, r * size * wide, r * size, fill, alpha);
  return (
    flat(rays, t.p.glow, 0.95) +
    ring(1.24, mixHex(t.p.glow, t.p.dark, 0.35)) +
    ring(1.14, "#ffffff") +
    ring(1.04, t.p.glow) +
    (shut ||
      ring(
        0.92,
        k.radial(
          `eclipse${x}`,
          [x, y + r * 0.5, r * 1.1],
          [
            [0, t.dusk],
            [0.7, t.night],
            [1, t.night],
          ],
        ),
      ) +
        dot(
          x - r * 0.42 * wide,
          y - r * 0.44,
          r * 0.32 * wide,
          r * 0.36,
          "#ffffff",
        ) +
        dot(
          x + r * 0.36 * wide,
          y + r * 0.42,
          r * 0.14 * wide,
          r * 0.15,
          t.p.glow,
        ))
  );
}
/** Both eyes, or one: a mood is drawn in ink on the lit disk. */
const eyes = (
  k: Kit,
  t: Tones,
  { eye, mood, palette }: RedesignContext,
  places: readonly number[],
  wide = 1,
) =>
  places
    .map((x) =>
      eclipse(
        k,
        t,
        x,
        93,
        12.6,
        wide,
        mood === "normal" || mood === "focus"
          ? ""
          : eye(x, palette.glow, 7.4 * wide, 8.4),
      ),
    )
    .join("");
const BEAK =
  "M94.4 104Q100 100 105.6 104Q104.4 113 100 116.6Q95.6 113 94.4 104Z";
const headFront = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    feathers(k, t, "head", 52, 130),
    flat("M46 110Q100 138 154 110V134H46Z", t.shade, 0.35) +
      // An owl's face: two pale dishes that meet at the beak, under a brow
      // that comes down between them.
      flat(
        "M100 88Q110 70 128 72Q144 80 142 100Q136 120 112 121Q104 121 100 116Q96 121 88 121Q64 120 58 100Q56 80 72 72Q90 70 100 88Z",
        mixHex(t.p.light, "#ffffff", 0.35),
      ) +
      line(
        "M137 86L142 84M139 98L144 98M134 110L139 112M63 86L58 84M61 98L56 98M66 110L61 112",
        t.p.mid,
        2,
        0.6,
      ),
  ) +
  path(BEAK, mixHex(t.p.glow, "#ffffff", 0.35), ' stroke-width="1.6"') +
  eclipse(k, t, 100, 69, 7.4, 0.76);
const headSide = (k: Kit, t: Tones) =>
  k.form(
    "M134 90Q134 66 112 57Q92 50 74 60Q59 70 56 88Q53 106 63 117Q78 127 102 125.5Q126 122 134 104Z",
    feathers(k, t, "head", 52, 130),
    flat("M50 110Q94 138 138 106V134H50Z", t.shade, 0.35) +
      flat(
        "M58 90Q66 70 86 73Q101 82 99 101Q92 120 70 121Q58 118 52 108Z",
        mixHex(t.p.light, "#ffffff", 0.35),
      ) +
      line("M96 88L101 86M97 100L102 101M91 111L96 114", t.p.mid, 2, 0.6) +
      line(
        "M116 76q5 5 10 0M118 92q5 5 10 0M112 107q5 5 10 0",
        t.shade,
        1.9,
        0.6,
      ),
  ) +
  path(
    "M57.4 98Q50 100 48.4 108.4Q54 111.6 60.6 108Q62.4 101 57.4 98Z",
    mixHex(t.p.glow, "#ffffff", 0.35),
    ' stroke-width="1.6"',
  ) +
  eclipse(k, t, 69, 68, 7, 0.54);
const headBack = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    feathers(k, t, "head", 52, 130),
    flat("M46 104Q100 138 154 104V134H46Z", t.shade, 0.4) +
      line(
        "M78 74q5 6 10 0M112 74q5 6 10 0M95 86q5 6 10 0M68 92q5 6 10 0M122 92q5 6 10 0M82 104q5 6 10 0M108 104q5 6 10 0",
        t.shade,
        2,
        0.6,
      ),
  );

// ----------------------------------------------------------------------- Body
/** A wing drawn close like a cloak, its feathers ending in points. */
const cloak = (k: Kit, t: Tones, name: string, d: string, inner: string) =>
  k.form(
    d,
    k.linear(
      name,
      [100, 110, 104, 182],
      [
        [0, t.coat],
        [0.45, t.p.mid],
        [1, t.shade],
      ],
    ),
    inner,
  );
const WING =
  "M114 112Q136 110 148 126Q158 144 150 164L146 176L139 168L134 180L127 170L121 177Q114 160 116 142Z";
const folded = (k: Kit, t: Tones, out: number) => {
  const at = sided(out),
    X = (x: number) => 100 + out * (x - 100);
  return cloak(
    k,
    t,
    `wing${out}`,
    at(WING),
    flat(at("M112 108Q140 106 150 128Q134 118 116 124Z"), t.rim, 0.55) +
      line(
        at("M141 140Q142 156 139 168M129 140Q130 156 127 170"),
        t.shade,
        1.9,
        0.8,
      ) +
      star(X(138), 134, 4, t.p.glow) +
      star(X(126), 150, 3, t.rim) +
      star(X(145), 152, 2.6, t.rim),
  );
};
const talons = (t: Tones, x: number) =>
  line(`M${x} 164v8M${x - 5} 164q-1 5 -4 7M${x + 5} 164q1 5 4 7`, t.p.glow, 3);
/** Its breast: a drop, darker than the wings, that ends in a point. */
const breast = (k: Kit, t: Tones, d: string, x: number, back: boolean) =>
  k.form(
    d,
    feathers(k, t, "body", 110, 184),
    back
      ? line("M90 132q5 6 10 0q5 6 10 0M94 148q6 6 12 0", t.shade, 2, 0.6)
      : flat(
          `M${x} 118L${x + 15} 136L${x} 168L${x - 15} 136Z`,
          t.p.light,
          0.85,
        ) +
          line(
            `M${x - 9} 137L${x} 145L${x + 9} 137M${x - 6} 149L${x} 155L${x + 6} 149`,
            t.p.mid,
            2.2,
            0.9,
          ),
  );

export const mystowlRedesign: Redesign = {
  palette: {
    light: "#ffe9f8",
    mid: "#f569c4",
    dark: "#45164f",
    glow: "#8df3ff",
    accent: "#ffd6f0",
  },
  draw(ctx) {
    const { dir, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: cloak(
          k,
          t,
          "tail",
          "M108 150Q130 154 150 172L138 172L142 182L128 176L122 182Q110 172 106 160Z",
          "",
        ),
        wings: "",
        legL: talons(t, 98),
        body: breast(
          k,
          t,
          "M86 114Q102 106 116 114Q128 132 124 152Q117 170 104 174Q88 168 82 150Q78 130 86 114Z",
          91,
          false,
        ),
        armR: cloak(
          k,
          t,
          "wing",
          "M104 114Q124 110 134 126Q142 144 138 162L136 174L129 167L124 177L117 168L110 173Q100 154 100 136Q99 120 104 114Z",
          flat("M100 112Q126 104 138 128Q120 118 102 126Z", t.rim, 0.55) +
            line(
              "M129 140Q131 154 129 167M118 140Q119 156 117 168",
              t.shade,
              1.9,
              0.8,
            ) +
            star(124, 134, 4, t.p.glow) +
            star(112, 148, 3, t.rim) +
            star(131, 152, 2.6, t.rim),
        ),
        earFar: (
          [
            [114, 78, 20, 36, 6.6],
            [108, 68, 38, 44, 7.4],
            [98, 60, 56, 38, 6.6],
          ] as const
        )
          .map((r) => ray(k, t, r, false))
          .join(""),
        head: headSide(k, t),
        eyes: eyes(k, t, ctx, [79], 0.86),
      };
    } else {
      const back = dir === "up";
      layers = {
        wings: folded(k, t, -1) + folded(k, t, 1),
        legL: talons(t, 90),
        legR: talons(t, 110),
        body: breast(
          k,
          t,
          "M82 114Q100 106 118 114Q128 132 124 150Q116 168 100 176Q84 168 76 150Q72 132 82 114Z",
          100,
          back,
        ),
        earFar: corona(k, t),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back ? "" : eyes(k, t, ctx, [78, 122]),
      };
    }
    return { layers, defs: k.take() };
  },
};
