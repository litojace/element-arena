import { mixHex } from "../champion-markings";
import {
  definitions,
  dot,
  flat,
  group,
  line,
  mirrored,
  path,
  stone,
  type Pt,
} from "./kit";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Terradon, the tortoise that carries a mountain. One idea: the shell IS the
 * landscape. A tortoise's shell rim runs round it, the peaks rise from
 * inside the rim, and its sprout grows in the valley between them. Skin is
 * pale sand so the sleepy face stands off the dark rock.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;

/** Every tone comes from the palette worn, so a skin recolors all of it. */
function tonesOf({ palette: p }: RedesignContext) {
  const rock = mixHex(mixHex(p.mid, p.dark, 0.5), "#7d5557", 0.3);
  return {
    p,
    rock,
    rockLight: mixHex(rock, p.light, 0.42),
    rockDark: mixHex(rock, p.dark, 0.55),
    snow: mixHex("#ffffff", p.light, 0.18),
    snowShade: mixHex(mixHex("#ffffff", p.mid, 0.3), "#8fa6cf", 0.4),
    moss: mixHex(p.glow, p.dark, 0.2),
    mossLight: mixHex(p.glow, "#ffffff", 0.3),
    mossDark: mixHex(p.glow, p.dark, 0.48),
    skinShade: mixHex(p.mid, p.dark, 0.32),
    horn: mixHex(p.light, "#ffffff", 0.4),
  };
}

// ------------------------------------------------------------------ Mountain
/** Rock, light from the upper left, over the height of the mountain. */
const rockFill = (k: Kit, t: Tones) =>
  k.linear(
    "rock",
    [40, -10, 130, 170],
    [
      [0, t.rockLight],
      [0.45, t.rock],
      [1, t.rockDark],
    ],
  );

/** One flower of the meadow. */
const flower = (x: number, y: number, petal: string, r = 2.6) =>
  [0, 1, 2, 3, 4]
    .map((i) => {
      const a = (i * 2 * Math.PI) / 5;
      return dot(
        x + Math.cos(a) * r,
        y + Math.sin(a) * r,
        r * 0.86,
        r * 0.86,
        petal,
      );
    })
    .join("") + dot(x, y, r * 0.62, r * 0.62, "#fff3a0");

/**
 * The foot of the mountain is a tortoise's shell again: a row of big plates,
 * each `[center x, half width]`, moss hanging over their tops.
 */
function scutes(
  k: Kit,
  t: Tones,
  plates: readonly (readonly [number, number])[],
  down = 0,
) {
  const fill = k.linear(
    "scute",
    [60, 108, 90, 164],
    [
      [0, mixHex(t.rockLight, t.p.light, 0.12)],
      [1, t.rock],
    ],
  );
  const edge = ` stroke="${t.rockDark}" stroke-width="2.4"`;
  return plates
    .map(([x, w]) => {
      const y = 106 + down;
      return (
        path(
          stone(
            [
              [x - w * 0.55, y],
              [x + w * 0.55, y],
              [x + w, y + 24],
              [x + w * 0.6, y + 52],
              [x - w * 0.6, y + 52],
              [x - w, y + 24],
            ],
            5,
          ),
          fill,
          edge,
        ) +
        line(
          `M${x - w * 0.62} ${y + 24}L${x - w * 0.36} ${y + 38}M${x - w * 0.62} ${y + 24}L${x - w * 0.42} ${y + 14}`,
          t.p.light,
          2,
          0.5,
        )
      );
    })
    .join("");
}

/** The mountain as the front sees it: the tall peak on the viewer's left. */
function mountainFront(k: Kit, t: Tones, name: string) {
  const edge: Pt[] = [
    [30, 150],
    [10, 128],
    [12, 104],
    [24, 82],
    [30, 56],
    [42, 32],
    [50, 8],
    [60, -14],
    [70, -2],
    [78, 18],
    [90, 34],
    [104, 40],
    [114, 30],
    [122, 16],
    [135, 2],
    [146, 14],
    [152, 34],
    [164, 52],
    [172, 78],
    [187, 102],
    [190, 128],
    [170, 150],
  ];
  const art =
    // The far slopes, in shade.
    flat(
      "M60 -20L70 -2L78 18L92 36L88 60L112 120H74L68 74L76 52L66 34L68 14Z",
      t.rockDark,
      0.62,
    ) +
    flat(
      "M135 -4L146 14L152 34L164 52L174 80L190 104V130L166 116L158 84L144 62L148 44L138 28Z",
      t.rockDark,
      0.62,
    ) +
    // The lit planes that face the sun.
    flat(
      "M60 -16L50 8L42 32L30 56L38 64L48 44L54 48L60 24Z",
      t.rockLight,
      0.8,
    ) +
    flat("M135 0L122 16L112 34L120 44L128 32L133 36Z", t.rockLight, 0.75) +
    // Ledges: the strata show where the rock breaks.
    line(
      "M32 62L46 66L56 60M26 82L44 84M70 60L82 64M146 72L160 70M118 54L132 56L140 50",
      t.rockDark,
      1.8,
      0.55,
    ) +
    // Snow, and the shaded half of it.
    flat(
      "M60 -20L40 34L47 27L52 35L58 24L64 34L69 22L75 29L86 30L70 -4Z",
      t.snow,
    ) +
    flat(
      "M60 -20L64 6L62 24L64 34L69 22L75 29L86 30L70 -4Z",
      t.snowShade,
      0.75,
    ) +
    flat(
      "M135 -4L118 24L125 21L130 29L136 20L142 27L146 20L154 28L146 12Z",
      t.snow,
    ) +
    flat(
      "M135 -4L138 14L136 20L142 27L146 20L154 28L146 12Z",
      t.snowShade,
      0.75,
    ) +
    scutes(k, t, [
      [24, 15],
      [57, 20],
      [100, 25],
      [143, 20],
      [176, 15],
    ]) +
    // The meadow hangs over their tops, from the foot of the rock.
    flat(
      "M0 118Q4 96 18 88Q24 74 36 80Q46 72 56 82Q76 72 100 80Q124 72 144 82Q154 72 164 80Q178 76 182 90Q196 98 200 118L192 124L176 116L160 126L142 118L122 128L100 120L78 128L58 118L40 126L24 116L8 124Z",
      t.mossDark,
    ) +
    flat(
      "M0 112Q8 100 22 96Q30 84 42 90Q54 82 66 92Q84 84 100 91Q116 84 134 92Q150 82 162 90Q176 86 180 100Q192 104 200 112Q196 120 190 116Q184 108 176 111Q168 124 160 121Q154 110 143 113Q134 126 122 123Q112 112 100 115Q88 112 78 123Q66 126 57 113Q46 110 40 121Q32 124 24 111Q16 108 10 116Q4 120 0 112Z",
      t.moss,
    ) +
    flat(
      "M12 106Q18 100 30 98Q38 92 46 97Q34 99 28 105ZM74 97Q88 90 98 96Q86 97 80 102ZM150 95Q164 90 172 98Q166 98 160 101ZM112 97Q122 91 130 96Q122 97 118 101Z",
      t.mossLight,
      0.85,
    ) +
    flower(27, 105, "#ffb3d1", 2.8) +
    flower(171, 106, "#ffffff", 2.8);
  return k
    .form(stone(edge, 6), rockFill(k, t), art, {
      extra: ` data-mark="lobe"`,
    })
    .replace("<path", `<path data-view="${name}"`);
}

/**
 * The shell's rim: the ring of plates a tortoise's shell ends in, each worn
 * round at its outer edge. An ellipse, from angle `from` to `to` (radians).
 */
function rim(
  k: Kit,
  t: Tones,
  [cx, cy, rx, ry]: readonly [number, number, number, number],
  thick: readonly [number, number],
  plates: number,
  from = 0,
  to = Math.PI * 2,
) {
  const fill = k.linear(
    "rim",
    [cx - rx, cy - ry, cx + rx * 0.5, cy + ry],
    [
      [0, mixHex(t.rockLight, t.p.light, 0.45)],
      [0.55, mixHex(t.rockLight, t.p.mid, 0.4)],
      [1, mixHex(t.rockLight, t.rock, 0.45)],
    ],
  );
  const at = (a: number, out: number) =>
    `${(cx + Math.cos(a) * (rx + out * thick[0])).toFixed(1)} ${(cy + Math.sin(a) * (ry + out * thick[1])).toFixed(1)}`;
  const step = (to - from) / plates;
  let art = "";
  for (let i = 0; i < plates; i++) {
    const a = from + i * step,
      b = a + step,
      m = (a + b) / 2;
    art +=
      path(
        `M${at(a, -1)}L${at(a, 0.72)}Q${at(m, 1.5)} ${at(b, 0.72)}L${at(b, -1)}Q${at(m, -1.1)} ${at(a, -1)}Z`,
        fill,
      ) +
      line(
        `M${at(a + step * 0.24, 0.35)}Q${at(m, 0.72)} ${at(b - step * 0.24, 0.35)}`,
        t.p.light,
        1.5,
        0.55,
      );
  }
  return art;
}

/**
 * The mountain in profile, facing left: the near (low) peak in front of the
 * tall one, the slope running down its back to the rim behind its hip.
 */
function mountainSide(k: Kit, t: Tones) {
  const edge: Pt[] = [
    [98, 96],
    [100, 58],
    [108, 30],
    [116, 6],
    [126, -14],
    [136, 0],
    [143, 18],
    [152, 6],
    [163, 20],
    [168, 40],
    [178, 60],
    [183, 84],
    [195, 108],
    [194, 134],
    [180, 154],
    [150, 166],
    [118, 168],
    [104, 140],
  ];
  const art =
    // The tall peak stands behind, a shade cooler.
    flat(
      "M126 -20L136 0L144 20L138 44L128 60L132 34L124 18Z",
      t.rockDark,
      0.6,
    ) +
    flat(
      "M126 -18L114 8L106 32L100 58L112 60L118 34L124 18Z",
      t.rockLight,
      0.6,
    ) +
    flat(
      "M126 -20L108 30L115 25L120 33L127 23L132 31L137 23L146 26L137 0Z",
      t.snow,
    ) +
    flat(
      "M126 -20L128 6L127 23L132 31L137 23L146 26L137 0Z",
      t.snowShade,
      0.75,
    ) +
    // The near peak.
    flat(
      "M152 2L163 20L168 40L179 60L184 84L200 110V130L180 118L172 88L160 64L164 48L155 30Z",
      t.rockDark,
      0.6,
    ) +
    flat(
      "M152 4L142 22L134 48L126 74L138 72L146 50L152 34Z",
      t.rockLight,
      0.8,
    ) +
    line("M152 6L142 22L134 50L128 70", t.p.dark, 1.8, 0.5) +
    line("M130 82L146 80M158 66L172 66M140 60L150 62", t.rockDark, 1.8, 0.55) +
    flat(
      "M152 -2L138 32L145 27L150 34L155 25L160 32L166 28L170 34L163 16Z",
      t.snow,
    ) +
    flat(
      "M152 -2L156 16L155 25L160 32L166 28L170 34L163 16Z",
      t.snowShade,
      0.75,
    ) +
    scutes(
      k,
      t,
      [
        [122, 14],
        [150, 19],
        [181, 16],
      ],
      8,
    ) +
    flat(
      "M90 100Q108 84 124 92Q138 80 152 90Q166 80 178 90Q196 98 204 122L192 134L176 124L158 136L140 126L122 134L90 128Z",
      t.mossDark,
    ) +
    flat(
      "M90 110Q108 94 124 101Q138 90 152 100Q166 91 178 100Q194 106 204 118Q198 130 190 126Q184 118 176 121Q168 134 158 131Q152 120 142 124Q134 132 124 128Q112 120 90 126Z",
      t.moss,
    ) +
    flat(
      "M130 104Q140 97 150 103Q142 104 138 109Q130 109 124 111ZM164 101Q174 98 180 106Q172 104 166 107Z",
      t.mossLight,
      0.85,
    ) +
    flower(171, 112, "#ffffff", 2.8);
  return k.form(stone(edge, 6), rockFill(k, t), art, {
    extra: ` data-mark="lobe"`,
  });
}

// ---------------------------------------------------------------------- Body
/** Belly plates: warm horn, split down the middle and across. */
function plastron(k: Kit, t: Tones, d: string, seams: string, shadow: string) {
  const fill = k.linear(
    "belly",
    [80, 112, 116, 166],
    [
      [0, mixHex(t.p.light, "#ffffff", 0.35)],
      [0.5, t.p.light],
      [1, mixHex(t.p.mid, t.p.light, 0.2)],
    ],
  );
  return k.form(
    d,
    fill,
    line(seams, t.skinShade, 1.9, 0.6) + flat(shadow, t.rockDark, 0.34),
  );
}
const skinFill = (k: Kit, t: Tones) =>
  k.linear(
    "limb",
    [70, 122, 110, 178],
    [
      [0, mixHex(t.p.light, t.p.mid, 0.3)],
      [0.5, t.p.mid],
      [1, t.skinShade],
    ],
  );
/** A pillar of a leg with three blunt nails. */
function leg(
  k: Kit,
  t: Tones,
  x: number,
  nails: readonly number[] = [-8.5, 0, 8.5],
) {
  const d = `M${x - 11} 148Q${x - 14} 160 ${x - 14.5} 169Q${x - 14} 176 ${x} 176.5Q${x + 14} 176 ${x + 14.5} 169Q${x + 14} 160 ${x + 11} 148Z`;
  return k.form(
    d,
    skinFill(k, t),
    flat(
      `M${x - 18} 145H${x + 18}V156Q${x} 163 ${x - 18} 156Z`,
      t.rockDark,
      0.32,
    ) +
      nails
        .map((o) =>
          flat(
            `M${x + o - 3.6} 178V172.5Q${x + o} 166.5 ${x + o + 3.6} 172.5V178Z`,
            t.horn,
          ),
        )
        .join(""),
  );
}
/** A forearm of overlapping scales, digging nails at the end. */
function arm(k: Kit, t: Tones, x: number, out: number) {
  const X = (v: number) => x + out * v;
  const d = `M${X(-8)} 121Q${X(4)} 115 ${X(11)} 124Q${X(17)} 136 ${X(14)} 149Q${X(10)} 158 ${X(1)} 157Q${X(-9)} 156 ${X(-9)} 145Q${X(-6)} 134 ${X(-8)} 121Z`;
  const scale = (v: number, y: number, w: number) =>
    `M${X(v)} ${y}Q${X(v + w / 2)} ${y + 6} ${X(v + w)} ${y}`;
  return k.form(
    d,
    skinFill(k, t),
    flat(
      `M${X(-14)} 112H${X(18)}V121Q${X(2)} 128 ${X(-14)} 122Z`,
      t.rockDark,
      0.28,
    ) +
      line(
        `${scale(2, 128, 8)}${scale(8, 129, 8)}${scale(3, 136, 7)}${scale(9, 137, 8)}${scale(-1, 142, 7)}${scale(5, 144, 8)}`,
        t.skinShade,
        1.7,
        0.75,
      ) +
      [-4.5, 2, 8.5]
        .map((v) =>
          flat(
            `M${X(v - 2.6)} 160V153.5Q${X(v)} 148.5 ${X(v + 2.6)} 153.5V160Z`,
            t.horn,
          ),
        )
        .join(""),
  );
}

// ---------------------------------------------------------------------- Head
const faceFill = (k: Kit, t: Tones) =>
  k.radial(
    "face",
    [82, 66, 86],
    [
      [0, mixHex(t.p.light, "#ffffff", 0.4)],
      [0.42, mixHex(t.p.light, t.p.mid, 0.35)],
      [0.86, t.p.mid],
      [1, mixHex(t.p.mid, t.skinShade, 0.5)],
    ],
  );
/** Sleepy arcs over the eyes, raised: at peace, never cross. */
const browArc = (t: Tones, x: number, out: number) =>
  line(
    `M${x - out * 8} 73.5Q${x + out * 2} 70 ${x + out * 12} 77`,
    t.p.dark,
    1.9,
    0.5,
  );

function headFront(k: Kit, t: Tones) {
  // A tortoise's skull: flat crown, broad jaw. Its top is where it was, so
  // headwear still sits on it.
  const d =
    "M76 59Q100 51 124 59Q137 66 139 86Q141 104 131 113Q120 122 100 122Q80 122 69 113Q59 104 61 86Q63 66 76 59Z";
  return (
    k.form(
      d,
      faceFill(k, t),
      flat("M56 108Q100 130 144 108V126H56Z", t.skinShade, 0.38) +
        // Crown plates.
        line(
          "M88 52L91 66L109 66L112 52M91 66L82 73M109 66L118 73M91 66Q100 72 109 66",
          t.skinShade,
          1.8,
          0.45,
        ) +
        // The beak: a smooth horn lip.
        flat(
          "M87 104Q88 97 100 97Q112 97 113 104Q110 112 100 110.5Q90 112 87 104Z",
          t.horn,
          0.6,
        ) +
        dot(69, 110, 8.5, 5, "#ff8f7a", 0.5) +
        dot(131, 110, 8.5, 5, "#ff8f7a", 0.5),
    ) +
    line("M72 69Q82 61 93 60", "#ffffff", 3.4, 0.6) +
    browArc(t, 80, -1) +
    browArc(t, 120, 1) +
    line("M96.4 101.4v1.4M103.6 101.4v1.4", t.p.dark, 2.1, 0.75) +
    // An overbite: the lip dips in the middle, then the smile.
    line("M89 108.5Q94.5 113 100 109.6Q105.5 113 111 108.5", t.p.dark, 2.1)
  );
}
function headSide(k: Kit, t: Tones) {
  const d =
    "M128 92Q130 66 107 57.5Q84 51 69 65Q60 75 58.5 90Q52 94 51 101Q50.5 108 56 111Q61 113.5 67 112.5Q78 123 99 122.5Q124 120 128 92Z";
  return (
    k.form(
      d,
      faceFill(k, t),
      flat("M54 110Q92 132 130 106V128H54Z", t.skinShade, 0.38) +
        line(
          "M88 52L86 66L103 68L110 54M86 66L76 71M103 68L110 78",
          t.skinShade,
          1.8,
          0.45,
        ) +
        flat("M48 100Q52 92 62 95Q71 98 70 106Q68 111 48 110Z", t.horn, 0.6) +
        dot(93, 111, 8, 4.8, "#ff8f7a", 0.5),
    ) +
    line("M70 71Q78 62 90 60", "#ffffff", 3.2, 0.6) +
    browArc(t, 80, 1) +
    line("M57 99.6v1.6", t.p.dark, 2.1, 0.75) +
    line("M52.5 107.5Q58 109.5 63.5 107.5Q67.5 108.5 71 105.5", t.p.dark, 2)
  );
}
const headBack = (k: Kit, t: Tones) =>
  k.form(
    "M76 61Q100 52 124 61Q136 68 138 88Q138 116 100 122Q62 116 62 88Q64 68 76 61Z",
    faceFill(k, t),
    flat("M56 104Q100 126 144 104V126H56Z", t.skinShade, 0.4) +
      line(
        "M88 52L91 66L109 66L112 52M91 66L80 84M109 66L120 84M91 66L100 86L109 66",
        t.skinShade,
        1.8,
        0.4,
      ),
  ) + line("M73 72Q82 63 93 61.5", "#ffffff", 3.2, 0.5);

/** The sprout everyone knows it by, a little bigger. */
function sprout(k: Kit, t: Tones, x = 100) {
  const leaf = k.linear(
    "leaf",
    [70, 34, 126, 54],
    [
      [0, t.mossLight],
      [1, t.moss],
    ],
  );
  const X = (v: number) => x + v;
  return (
    line(
      `M${X(0)} 62Q${X(-2)} 50 ${X(1)} 36`,
      mixHex(t.p.glow, t.p.dark, 0.45),
      3.6,
    ) +
    path(
      `M${X(0)} 52Q${X(-15)} 38 ${X(-26)} 45Q${X(-16)} 60 ${X(0)} 52Z`,
      leaf,
    ) +
    line(`M${X(-4)} 51Q${X(-13)} 46 ${X(-20)} 46.5`, t.mossDark, 1.5, 0.7) +
    path(`M${X(0)} 45Q${X(15)} 28 ${X(28)} 36Q${X(16)} 50 ${X(0)} 45Z`, leaf) +
    line(`M${X(4)} 44Q${X(14)} 37 ${X(22)} 37`, t.mossDark, 1.5, 0.7) +
    flower(X(1), 33, "#ffb3d1", 4)
  );
}

/** The outer corners droop: each eye tips outward and down. */
const droop = (eye: string, x: number, angle: number) =>
  eye && group(eye, `rotate(${angle} ${x} 93)`);

export const terradonRedesign: Redesign = {
  palette: {
    light: "#f8e8b8",
    mid: "#d2ad66",
    dark: "#3f2a1d",
    glow: "#84cb5c",
    accent: "#8a6c5a",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: path("M124 156Q146 160 160 171Q146 177 122 168Z", skinFill(k, t)),
        wings:
          mountainSide(k, t) +
          // The rim from the side: a ring almost edge on, behind the arm.
          rim(
            k,
            t,
            [136, 132, 14, 34],
            [6, 6],
            7,
            Math.PI * 0.42,
            Math.PI * 1.5,
          ),
        armL: arm(k, t, 84, -1),
        legL: leg(k, t, 90, [-9, -1]),
        legR: leg(k, t, 110, [-8.5, 0]),
        body: plastron(
          k,
          t,
          "M84 116Q100 108 116 116Q122 138 116 158Q100 167 84 158Q72 138 84 116Z",
          "M88 112Q80 138 90 164M74 132Q92 139 120 133M78 148Q94 154 120 149",
          "M70 106H124V122Q98 134 70 121Z",
        ),
        armR: arm(k, t, 108, -1),
        head: headSide(k, t),
        eyes: droop(eye(80, ctx.palette.glow, 9.6, 11.6), 80, 9),
        flame: sprout(k, t, 97),
      };
    } else if (dir === "up") {
      layers = {
        tail: path("M92 154Q96 172 106 178L113 170L108 154Z", skinFill(k, t)),
        legL: leg(k, t, 86, []),
        legR: leg(k, t, 114, []),
        body: plastron(
          k,
          t,
          "M74 116Q100 108 126 116Q133 138 122 158Q100 167 78 158Q67 138 74 116Z",
          "",
          "",
        ),
        head: headBack(k, t),
        // From behind, all of it: the mountain, and the rim round its foot.
        wings:
          mirrored(mountainFront(k, t, "back")) +
          rim(k, t, [100, 128, 82, 30], [8, 7], 9, -0.12, Math.PI + 0.12),
        flame: sprout(k, t),
      };
    } else {
      layers = {
        tail: "",
        wings:
          mountainFront(k, t, "front") +
          rim(k, t, [100, 124, 81, 34], [8, 7], 12, -0.3, Math.PI + 0.3),
        legL: leg(k, t, 85),
        legR: leg(k, t, 115),
        body: plastron(
          k,
          t,
          "M75 116Q100 108 125 116Q133 138 123 157Q100 167 77 157Q67 138 75 116Z",
          "M100 108V168M68 129Q100 137 132 129M70 145Q100 153 130 145",
          "M64 106H136V120Q100 133 64 120Z",
        ),
        armL: arm(k, t, 70, -1),
        armR: arm(k, t, 130, 1),
        head: headFront(k, t),
        eyes:
          droop(eye(80, ctx.palette.glow, 9.6, 11.6), 80, -9) +
          droop(eye(120, ctx.palette.glow, 9.6, 11.6), 120, 9),
        flame: sprout(k, t),
      };
    }
    return { layers, defs: k.take() };
  },
};
