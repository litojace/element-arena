import { mixHex } from "../champion-markings";
import { definitions, dot, flat, line } from "./kit";
import { sided } from "./limbs";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Halcyra, an arrow that grew wings. One idea: a kingfisher is a point with a
 * bird behind it, so the crystal bill is the arrowhead and the crest is the
 * fletching, notched and banded, at the other end of the same straight line.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
type Place = (d: string) => string;

function tonesOf({ palette: p }: RedesignContext) {
  return {
    p,
    white: mixHex(p.light, "#ffffff", 0.6),
    coat: mixHex(p.light, p.mid, 0.72),
    shade: mixHex(p.mid, p.dark, 0.45),
    crystal: mixHex(p.glow, "#ffffff", 0.2),
    crystalDeep: mixHex(p.glow, p.mid, 0.5),
    belly: p.accent,
    bellyLit: mixHex(p.accent, "#fff0d0", 0.45),
    bellyDeep: mixHex(p.accent, p.dark, 0.3),
  };
}
const plumage = (k: Kit, t: Tones, name: string, y0: number, y1: number) =>
  k.linear(
    name,
    [86, y0, 112, y1],
    [
      [0, mixHex(t.p.light, t.p.mid, 0.34)],
      [0.36, t.coat],
      [0.72, t.p.mid],
      [1, t.shade],
    ],
  );

// ------------------------------------------------------------------ Fletching
/**
 * One vane of the crest: a feather cut like an arrow's, square at the back and
 * notched, with the archer's two bands. `d` is its outline, `bands` across it.
 */
const vane = (
  k: Kit,
  t: Tones,
  name: string,
  d: string,
  bands: string,
  ribs: string,
) =>
  k.form(
    d,
    k.linear(
      name,
      [100, 74, 112, 14],
      [
        [0, t.shade],
        [0.4, t.p.mid],
        [1, t.coat],
      ],
    ),
    line(ribs, t.shade, 1.7, 0.7) +
      line(bands, t.belly, 6) +
      line(bands, t.white, 1.6, 0.9),
  );
const crestFront = (k: Kit, t: Tones) => {
  const side = (out: number) => {
    const at = sided(out);
    return vane(
      k,
      t,
      `vane${out}`,
      at("M110 66L131 24L139 30L148 23L146 44L132 74Z"),
      at("M122 40L149 52"),
      at("M118 66L139 30M126 70L146 40"),
    );
  };
  return (
    side(-1) +
    side(1) +
    vane(
      k,
      t,
      "vane0",
      "M89 66L90 22L100 30L110 22L111 66Z",
      "M86 42H114",
      "M100 30V64",
    )
  );
};
/** From the side it lies back along the line the bill draws. */
const crestSide = (k: Kit, t: Tones) =>
  vane(
    k,
    t,
    "vaneLow",
    "M112 92L146 82L158 88L153 98L160 107L130 112Z",
    "M139 78L146 114",
    "M118 98L153 98",
  ) +
  vane(
    k,
    t,
    "vaneHigh",
    "M100 66L132 36L145 38L144 49L156 54L126 84Z",
    "M126 34L146 66",
    "M108 78L144 49",
  );

// ----------------------------------------------------------------------- Bill
/** The arrowhead: cut crystal, lit along its upper edge. */
const crystal = (
  k: Kit,
  t: Tones,
  [x1, y1, x2, y2]: readonly [number, number, number, number],
) =>
  k.linear(
    "bill",
    [x1, y1, x2, y2],
    [
      [0, "#ffffff"],
      [0.4, t.crystal],
      [1, t.crystalDeep],
    ],
  );
const HEAD =
  "M100 56Q122 56 134 70Q143 84 140 100Q134 120 100 122Q66 120 60 100Q57 84 66 70Q78 56 100 56Z";
/** The white bars of a kingfisher's cheek and nape. */
const cheek = "M128 100Q140 96 146 104L146 122L120 122Q121 108 128 100Z";
const headFront = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    plumage(k, t, "head", 54, 126),
    flat(cheek, t.white) +
      flat(sided(-1)(cheek), t.white) +
      flat("M52 108Q100 130 148 108V128H52Z", t.shade, 0.3) +
      // The dark line of its aim, through both eyes.
      flat(
        "M56 90Q78 80 100 96Q122 80 144 90V98Q122 100 100 104Q78 100 56 98Z",
        t.p.dark,
        0.55,
      ) +
      line(
        "M88 62h.1M100 60h.1M112 62h.1M94 68h.1M106 68h.1",
        t.white,
        3.6,
        0.7,
      ),
  ) +
  // Seen from its point: long, narrow, straight down the middle.
  k.form(
    "M88 98Q100 90 112 98L103 142Q100 147 97 142Z",
    crystal(k, t, [92, 94, 110, 140]),
    flat("M100 92L112 98L103 142L100 147Z", t.crystalDeep, 0.6) +
      flat("M91 99L98 96L99 130Z", "#ffffff", 0.9),
  );
const headSide = (k: Kit, t: Tones) =>
  k.form(
    "M82 90L40 100.4Q36.6 102 40 103.6L84 112Z",
    crystal(k, t, [66, 90, 70, 112]),
    flat("M36 102L90 101V114H60Z", t.crystalDeep, 0.65) +
      flat("M50 99.6L82 92.4V96.4Z", "#ffffff", 0.9),
  ) +
  k.form(
    "M136 90Q136 66 116 58Q98 53 84 64Q74 74 74 90L70 98Q72 104 76 108Q84 121 106 122Q132 120 136 90Z",
    plumage(k, t, "head", 54, 126),
    flat("M112 104Q124 94 140 100V124H108Q104 112 112 104Z", t.white) +
      flat("M66 108Q100 130 140 104V128H66Z", t.shade, 0.3) +
      flat(
        "M68 92Q90 82 116 88L140 82V92L112 100Q88 106 68 102Z",
        t.p.dark,
        0.55,
      ) +
      line("M96 62h.1M108 62h.1M102 68h.1M116 66h.1", t.white, 3.6, 0.7),
  );
const headBack = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    plumage(k, t, "head", 54, 126),
    flat(cheek, t.white) +
      flat(sided(-1)(cheek), t.white) +
      flat("M52 104Q100 130 148 104V128H52Z", t.shade, 0.35) +
      line(
        "M88 70h.1M100 68h.1M112 70h.1M94 79h.1M106 79h.1M88 88h.1M100 88h.1M112 88h.1",
        t.white,
        3.6,
        0.65,
      ),
  );
/** Its sight: a ring of crystal over one eye, on a fine chain. */
const monocle = (t: Tones, x: number, wide = 1) =>
  `<g data-swap="1">${
    dot(x, 93, 16 * wide, 17, t.p.glow, 0.18) +
    `<ellipse cx="${x}" cy="93" rx="${16 * wide}" ry="17" fill="none" stroke="${t.p.dark}" stroke-width="4.6"/>` +
    `<ellipse cx="${x}" cy="93" rx="${16 * wide}" ry="17" fill="none" stroke="${t.crystal}" stroke-width="2.4"/>` +
    line(`M${x} 74v6M${x} 106v6M${x + 19 * wide} 93h-6`, t.crystal, 2)
  }</g>`;

// ----------------------------------------------------------------------- Body
/** A wing held close: a blade, its long feathers squared like the crest. */
const WING =
  "M112 114Q132 112 140 128L150 170L141 166L138 175L129 166L124 171Q112 152 112 132Z";
const wing = (k: Kit, t: Tones, name: string, at: Place) =>
  k.form(
    at(WING),
    plumage(k, t, name, 108, 180),
    flat(at("M108 108L142 108L142 132Q126 124 110 132Z"), t.shade, 0.25) +
      line(at("M116 136Q128 130 142 138"), t.belly, 5) +
      line(at("M116 136Q128 130 142 138"), t.white, 1.5, 0.9) +
      line(at("M132 144L139 164M124 144L128 162"), t.shade, 1.9, 0.8),
  );
/** Its legs start well up inside the body, so a lean never bares their ends. */
const feet = (t: Tones, x: number) =>
  line(
    `M${x} 148V172M${x - 7} 175L${x} 171L${x + 7} 175M${x} 171V176`,
    t.p.dark,
    5.6,
  ) +
  line(
    `M${x} 148V172M${x - 7} 175L${x} 171L${x + 7} 175M${x} 171V176`,
    t.belly,
    3,
  );
const belly = (k: Kit, t: Tones, d: string, x: number, art: string) =>
  k.form(
    d,
    k.linear(
      "belly",
      [x - 10, 110, x + 8, 172],
      [
        [0, t.bellyLit],
        [0.45, t.belly],
        [1, t.bellyDeep],
      ],
    ),
    art + flat("M60 104H140V120Q100 134 60 120Z", t.p.dark, 0.25),
  );

export const halcyraRedesign: Redesign = {
  palette: {
    light: "#eaf1ff",
    mid: "#4a74f5",
    dark: "#152050",
    glow: "#bdf1ff",
    accent: "#ff8f3d",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: k.form(
          "M108 148L146 164L140 169L144 176L104 166Z",
          plumage(k, t, "tail", 146, 180),
          line("M112 156L140 169", t.shade, 1.8, 0.7),
        ),
        legL: feet(t, 92),
        legR: feet(t, 106),
        body: belly(
          k,
          t,
          "M86 114Q102 106 116 114Q126 132 121 150Q115 166 102 168Q86 164 80 148Q77 130 86 114Z",
          94,
          line(
            "M84 134q4 4 8 0M82 146q4 4 8 0M88 156q4 4 8 0",
            t.bellyDeep,
            1.8,
            0.6,
          ),
        ),
        armR: wing(k, t, "wing", (d) =>
          d.replace(
            /(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,
            (_, x, y) => `${Number(x) - 11} ${y}`,
          ),
        ),
        earFar: crestSide(k, t),
        head: headSide(k, t),
        eyes: eye(94, ctx.palette.glow, 8.6, 10),
        flame: monocle(t, 94, 0.86),
      };
    } else {
      const back = dir === "up";
      layers = {
        tail: k.form(
          "M92 156L90 182L96 178L100 184L104 178L110 182L108 156Z",
          plumage(k, t, "tail", 150, 186),
          line("M100 158V180", t.shade, 1.8, 0.7),
        ),
        legL: feet(t, 88),
        legR: feet(t, 112),
        body: back
          ? k.form(
              "M83 114Q100 106 117 114Q126 132 122 150Q115 166 100 169Q85 166 78 150Q74 132 83 114Z",
              plumage(k, t, "back", 108, 176),
              line(
                "M100 116h.1M100 128h.1M100 140h.1M100 152h.1",
                t.white,
                4,
                0.6,
              ) + flat("M60 104H140V120Q100 134 60 120Z", t.p.dark, 0.25),
            )
          : belly(
              k,
              t,
              "M83 114Q100 106 117 114Q126 132 122 150Q115 166 100 169Q85 166 78 150Q74 132 83 114Z",
              100,
              line(
                "M86 142q4 4 8 0M106 142q4 4 8 0M96 154q4 4 8 0",
                t.bellyDeep,
                1.8,
                0.6,
              ),
            ),
        armL: wing(k, t, "wingL", sided(-1)),
        armR: wing(k, t, "wingR", sided(1)),
        earFar: crestFront(k, t),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back
          ? ""
          : eye(79, ctx.palette.glow, 8.6, 10) +
            eye(121, ctx.palette.glow, 8.6, 10),
        flame: back ? "" : monocle(t, 121),
      };
    }
    return { layers, defs: k.take() };
  },
};
