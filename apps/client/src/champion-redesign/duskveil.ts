import { mixHex } from "../champion-markings";
import { definitions, flat, line, path, ribbon } from "./kit";
import { lampTones, lantern, litEye } from "./duskveil-light";
import { sided } from "./limbs";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Duskveil, where the lantern is the only thing really there. One idea: a
 * hood so long that its tip droops into a crook and carries the lamp; under it
 * two eyes and cloth, and the cloth thins to nothing before it reaches the
 * ground.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
type Spine = readonly (readonly [number, number, number])[];

function tonesOf({ palette: p, solid }: RedesignContext) {
  return {
    p,
    lit: mixHex(p.light, p.mid, 0.4),
    shade: mixHex(p.mid, p.dark, 0.45),
    deep: mixHex(p.mid, p.dark, 0.72),
    void: mixHex(p.accent, "#000000", 0.25),
    ...lampTones(p),
    /** How much of the hem is left. */
    hem: solid ? 1 : 0.12,
  };
}
const cloth = (k: Kit, t: Tones, name: string, y0: number, y1: number) =>
  k.linear(
    name,
    [84, y0, 114, y1],
    [
      [0, t.lit],
      [0.35, t.p.mid],
      [0.75, t.shade],
      [1, t.deep],
    ],
  );

// ----------------------------------------------------------------------- Hood
const CROOK: Spine = [
  [108, 68, 21],
  [113, 46, 15.5],
  [123, 29, 10],
  [138, 20, 6.4],
  [150, 25, 3],
];
/** The tip of the hood: up, over, and down under the lamp's weight. */
const crook = (k: Kit, t: Tones, at: (d: string) => string, spine = CROOK) =>
  k.form(
    at(ribbon(spine)),
    k.linear(
      "crook",
      [100, 14, 100, 78],
      [
        [0, t.p.mid],
        [0.5, t.lit],
        [1, t.p.mid],
      ],
    ),
    line(
      at(
        spine
          .slice(1, 4)
          .map(([x, y], i) => `${i ? "L" : "M"}${x + 4} ${y + 6}`)
          .join(""),
      ),
      t.shade,
      2.2,
      0.55,
    ),
  );
/** Its rags are one cloth: the edge that frames the dark, torn below. */
const HOOD =
  "M100 53Q127 53 140 73Q151 92 147 114Q149 120 145 126Q138 124 134 117Q131 127 123 131Q117 126 114 121Q100 127 86 121Q83 126 77 131Q69 127 66 117Q62 124 55 126Q51 120 53 114Q49 92 60 73Q73 53 100 53Z";
const MOUTH =
  "M100 71Q124 71 129 92Q130 112 113 117Q100 120 87 117Q70 112 71 92Q76 71 100 71Z";
const dark = (k: Kit, t: Tones, x: number) =>
  k.radial(
    "void",
    [x, 96, 32],
    [
      [0, mixHex(t.void, t.p.mid, 0.22)],
      [0.7, t.void],
      [1, t.void],
    ],
  );
const headFront = (k: Kit, t: Tones) =>
  k.form(
    HOOD,
    cloth(k, t, "hood", 52, 132),
    flat("M44 108Q100 138 156 108V136H44Z", t.deep, 0.35) +
      line("M66 82Q60 98 62 112M134 82Q140 98 138 112", t.shade, 2.4, 0.6),
  ) +
  path(MOUTH, dark(k, t, 100)) +
  line("M77 82Q84 74 100 73.4Q116 74 123 82", t.lit, 2.4, 0.6) +
  line("M95 109Q100 112.4 105 109", t.p.glow, 2, 0.9);
const headSide = (k: Kit, t: Tones) =>
  k.form(
    "M136 92Q135 66 112 56.5Q90 50 73 62Q58 74 55 94Q54 110 60 121Q66 128 74 129Q80 124 83 119Q92 126 100 132Q107 127 110 120Q117 126 126 128Q131 122 131 114Q137 104 136 92Z",
    cloth(k, t, "hood", 52, 132),
    flat("M44 108Q94 138 142 106V136H44Z", t.deep, 0.35) +
      line("M106 74Q118 92 112 114M120 76Q128 92 124 108", t.shade, 2.4, 0.6),
  ) +
  path(
    "M71 75Q88 72 93 90Q95 108 81 116Q68 119 61 111Q56 100 59 88Q63 78 71 75Z",
    dark(k, t, 74),
  ) +
  line("M66 80Q76 74 86 80", t.lit, 2.4, 0.6) +
  line("M63 108Q66 111 70.6 109", t.p.glow, 2, 0.9);
const headBack = (k: Kit, t: Tones) =>
  k.form(
    HOOD,
    cloth(k, t, "hood", 52, 132),
    flat("M44 104Q100 138 156 104V136H44Z", t.deep, 0.4) +
      line(
        "M100 60Q97 90 100 120M76 74Q70 94 74 114M124 74Q130 94 126 114",
        t.shade,
        2.4,
        0.55,
      ) +
      line("M96 74h8M96 86h8M96 98h8", t.lit, 2, 0.6),
  );
// ----------------------------------------------------------------------- Body
/** Cloth that gives out: its color and its line fade together. */
function robe(k: Kit, t: Tones, d: string, folds: string) {
  const fade = (name: string, color: string, last: string) =>
    k.linear(
      name,
      [100, 112, 100, 182],
      [
        [0, color, 1],
        [0.45, last, 1],
        [1, last, t.hem],
      ],
    );
  return (
    k.form(
      d,
      fade("robe", t.p.mid, t.shade),
      flat("M60 104H140V122Q100 138 60 122Z", t.deep, 0.5),
      {
        outline: "",
      },
    ) +
    line(d, fade("robeLine", t.p.dark, t.p.dark), 2.1) +
    line(folds, t.lit, 2, 0.4)
  );
}
/** An empty sleeve, wide at the cuff, with the dark inside it. */
const sleeve = (k: Kit, t: Tones, name: string, at: (d: string) => string) =>
  k.form(
    at(
      "M112 116Q130 118 140 132Q146 142 148 154Q138 160 126 154Q124 142 112 134Z",
    ),
    cloth(k, t, name, 112, 164),
    "",
    {
      outline: at(
        "M112 116Q130 118 140 132Q146 142 148 154Q138 160 126 154Q124 142 112 134",
      ),
    },
  ) +
  path(
    at("M126 153Q136 146 148 153Q146 160 137 160Q128 160 126 153Z"),
    t.void,
    ' stroke-width="1.7"',
  );

export const duskveilRedesign: Redesign = {
  palette: {
    light: "#e4d8ff",
    mid: "#8f5cf0",
    dark: "#1c1238",
    glow: "#7dffe1",
    accent: "#120b26",
  },
  draw(ctx) {
    const { dir, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: "",
        body: robe(
          k,
          t,
          "M84 114Q102 106 118 114Q130 130 134 148Q142 158 152 164Q142 170 131 164Q132 174 122 182Q117 172 111 166Q106 174 96 178Q93 168 88 164Q80 168 73 165Q78 156 77 146Q76 128 84 114Z",
          "M104 122Q110 142 106 160M118 128Q124 144 122 158",
        ),
        armR: sleeve(k, t, "armR", (d) =>
          d.replace(
            /(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,
            (_, x, y) => `${212 - Number(x)} ${y}`,
          ),
        ),
        earFar: crook(
          k,
          t,
          (d) => d,
          CROOK.map(([x, y, half]) => [x + 2, y, half] as const),
        ),
        head: headSide(k, t),
        eyes: litEye(k, ctx, 74),
        ears: lantern(k, t.p, 152, 25),
      };
    } else {
      const back = dir === "up",
        at = sided(back ? -1 : 1);
      layers = {
        tail: "",
        body: robe(
          k,
          t,
          "M80 114Q100 106 120 114Q132 130 135 148Q140 158 146 164Q136 170 128 163Q128 174 119 181Q113 172 109 165Q104 175 96 180Q92 170 88 164Q80 172 71 171Q74 162 71 160Q62 164 55 162Q63 154 65 146Q69 130 80 114Z",
          "M100 126V160M84 130Q80 146 82 158M116 130Q120 146 118 158",
        ),
        armL: sleeve(k, t, "armL", sided(-1)),
        armR: sleeve(k, t, "armR", sided(1)),
        earFar: crook(k, t, at),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back ? "" : litEye(k, ctx, 86) + litEye(k, ctx, 114),
        ears: lantern(k, t.p, back ? 50 : 150, 25),
      };
    }
    return { layers, defs: k.take() };
  },
};
