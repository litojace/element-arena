import { mixHex } from "../champion-markings";
import {
  alongSpine,
  definitions,
  dot,
  flat,
  line,
  path,
  ribbon,
  ribbonEdge,
} from "./kit";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Shadopus, a drop of ink at the moment it lands. One idea: the head is the
 * drop, wet and round, and the eight arms are the splash it throws up, each
 * curling over at its tip.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
type Spine = readonly (readonly [number, number, number])[];

function tonesOf({ palette: p }: RedesignContext) {
  return {
    p,
    lit: mixHex(p.light, p.mid, 0.55),
    shade: mixHex(p.mid, p.dark, 0.55),
    ink: mixHex(p.dark, p.mid, 0.12),
    sucker: mixHex(p.glow, "#ffffff", 0.35),
    under: mixHex(p.mid, p.glow, 0.42),
  };
}
const mirror = (spine: Spine): Spine =>
  spine.map(([x, y, half]) => [200 - x, y, half]);

// ----------------------------------------------------------------------- Arms
/**
 * One arm of the splash: it tapers to a curl, with suckers along the side
 * given by `under` (1 the left of the way it runs, -1 the right).
 */
function tentacle(k: Kit, t: Tones, name: string, spine: Spine, under: 1 | -1) {
  const places = alongSpine(spine, 8, [0.16, 0.9]);
  const beside = (reach: number) =>
    places.map(
      ({ x, y, half, dx, dy }) =>
        [x - dy * under * half * reach, y + dx * under * half * reach] as const,
    );
  return k.form(
    ribbon(spine),
    k.linear(
      name,
      [100, 112, 104, 182],
      [
        [0, t.lit],
        [0.4, t.p.mid],
        [1, t.shade],
      ],
    ),
    line(
      beside(0.9)
        .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
        .join(""),
      t.under,
      5,
      0.8,
    ) +
      beside(0.5)
        .map(([x, y], i) => {
          const r = places[i].half * 0.36;
          return dot(x, y, r, r, t.sucker);
        })
        .join(""),
    { outline: ribbonEdge(spine, [0, 0]) },
  );
}
/** The high arm of each side, thrown up; the middle one; the low one. */
const HIGH: Spine = [
  [112, 126, 9],
  [130, 131, 8.4],
  [146, 126, 7.4],
  [155, 112, 6.2],
  [166, 104, 5.2],
  [172, 112, 4],
  [168, 120, 2],
];
const MIDDLE: Spine = [
  [110, 146, 10],
  [130, 156, 9],
  [150, 156, 7.8],
  [164, 146, 6.4],
  [171, 138, 5],
  [176.5, 146, 3.6],
  [170, 151, 1.8],
];
const LOW: Spine = [
  [106, 152, 10],
  [116, 168, 9],
  [133, 175, 7.6],
  [149, 171, 6],
  [156, 163, 4.4],
  [150, 159, 2],
];
const FRONT: Spine = [
  [104, 152, 9],
  [103, 168, 8],
  [110, 177, 6.4],
  [120, 176, 4.6],
  [121, 169, 2.2],
];
/** Drops the splash let go of. */
const drops = (
  t: Tones,
  places: readonly (readonly [number, number, number])[],
) =>
  places
    .map(([x, y, r]) =>
      path(
        `M${x} ${y - r * 1.7}Q${x + r * 1.1} ${y - r * 0.2} ${x + r} ${y + r * 0.3}Q${x + r * 0.7} ${y + r} ${x} ${y + r}Q${x - r * 0.7} ${y + r} ${x - r} ${y + r * 0.3}Q${x - r * 1.1} ${y - r * 0.2} ${x} ${y - r * 1.7}Z`,
        t.p.mid,
        ' stroke-width="1.6"',
      ),
    )
    .join("");

// ----------------------------------------------------------------------- Drop
/** Wet ink: a deep fill, a lit foot, and a window of light on its shoulder. */
const wet = (k: Kit, t: Tones, x: number) =>
  k.radial(
    "drop",
    [x - 14, 66, 78],
    [
      [0, t.lit],
      [0.3, t.p.mid],
      [0.74, t.shade],
      [1, t.ink],
    ],
  );
const HEAD =
  "M100 46Q132 46 145 74Q152 94 140 109Q128 123 100 124Q72 123 60 109Q48 94 55 74Q68 46 100 46Z";
const gloss = (dx = 0) =>
  flat(
    `M${68 + dx} 74Q${72 + dx} 58 ${88 + dx} 53Q${94 + dx} 54 ${91 + dx} 59Q${79 + dx} 64 ${75 + dx} 76Q${71 + dx} 80 ${68 + dx} 74Z`,
    "#ffffff",
    0.7,
  ) + dot(97 + dx, 54.6, 2.6, 1.9, "#ffffff", 0.7);
const spots = (
  t: Tones,
  places: readonly (readonly [number, number, number])[],
) =>
  places
    .map(
      ([x, y, r]) =>
        dot(x, y, r * 1.5, r * 1.3, t.p.glow, 0.35) +
        dot(x, y, r, r * 0.84, t.p.glow),
    )
    .join("");
/** The bandit's mask, cut to its brow. */
const MASK =
  "M50 84Q76 76 100 86Q124 76 150 84V102Q134 110 118 105Q108 98 100 98Q92 98 82 105Q66 110 50 102Z";
const headFront = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    wet(k, t, 100),
    flat("M50 112Q100 126 150 112V128H50Z", t.p.glow, 0.22) +
      spots(t, [
        [118, 58, 3.4],
        [130, 68, 4.4],
        [108, 68, 2.4],
      ]) +
      flat(MASK, t.p.accent) +
      line("M52 84Q76 76.6 100 86.6Q124 76.6 148 84", t.lit, 1.6, 0.5) +
      gloss(),
  ) + line("M92 113.4Q100 117.6 110 111.4", t.p.light, 2.3);
const headSide = (k: Kit, t: Tones) =>
  k.form(
    // The mantle leans back with the fall.
    "M58 96Q54 76 70 62Q90 44 118 48Q142 56 144 82Q144 106 126 117Q104 127 78 122Q61 116 58 96Z",
    wet(k, t, 104),
    flat("M50 110Q96 128 144 104V130H50Z", t.p.glow, 0.22) +
      spots(t, [
        [116, 62, 3.4],
        [130, 74, 4.4],
        [104, 70, 2.4],
      ]) +
      flat(
        "M54 86Q76 78 98 86L146 88V99L104 103Q92 109 78 106Q62 104 54 100Z",
        t.p.accent,
      ) +
      line("M57 86Q76 79 98 87L144 89.4", t.lit, 1.6, 0.5) +
      gloss(8),
  ) + line("M67 111.4Q74 116 84 112", t.p.light, 2.3);
const headBack = (k: Kit, t: Tones) =>
  k.form(
    HEAD,
    wet(k, t, 100),
    flat("M50 112Q100 126 150 112V128H50Z", t.p.glow, 0.22) +
      spots(t, [
        [74, 83, 2.6],
        [112, 58, 3],
        [124, 70, 4.2],
        [98, 72, 2.4],
      ]) +
      flat("M50 86Q100 96 150 86V99Q100 109 50 99Z", t.p.accent) +
      gloss(),
  ) + tie(t, 100, 97);
/** The mask's knot. */
const tie = (t: Tones, x: number, y: number) =>
  path(
    `M${x} ${y}L${x + 17} ${y + 9}L${x + 11} ${y + 12}L${x + 13} ${y + 20}Q${x + 3} ${y + 13} ${x} ${y}Z`,
    t.p.accent,
    ' stroke-width="1.5"',
  ) +
  path(
    `M${x} ${y}L${x - 18} ${y + 7}L${x - 12} ${y + 11}L${x - 15} ${y + 19}Q${x - 4} ${y + 13} ${x} ${y}Z`,
    t.p.accent,
    ' stroke-width="1.5"',
  ) +
  dot(x, y, 4.6, 4, mixHex(t.p.accent, t.p.mid, 0.4));
/** Two lit slits, lidded from above: it has seen you. */
const slyEye = (
  { eye, mood, palette: p }: RedesignContext,
  x: number,
  inward: number,
) => {
  if (mood !== "normal" && mood !== "focus")
    return dot(x, 94, 11, 9.4, p.glow) + eye(x, p.glow, 6.4, 6.6);
  const X = (v: number) => (x + v * inward).toFixed(1),
    lid = mood === "focus" ? 93 : 90;
  return (
    flat(
      `M${X(-12)} ${lid - 3.4}Q${X(0)} ${lid - 2} ${X(11)} ${lid + 2.4}Q${X(8)} 102.4 ${X(-1)} 102.4Q${X(-11)} 101 ${X(-12)} ${lid - 3.4}Z`,
      p.glow,
    ) +
    dot(x, 96, 4.2, 5.2, p.accent) +
    dot(x - 2.2, 93.4, 1.8, 1.8, "#ffffff")
  );
};

// ----------------------------------------------------------------------- Body
const neck = (k: Kit, t: Tones, x: number) =>
  k.form(
    `M${x - 18} 112Q${x} 106 ${x + 18} 112Q${x + 26} 130 ${x + 24} 146Q${x + 16} 162 ${x} 162Q${x - 16} 162 ${x - 24} 146Q${x - 26} 130 ${x - 18} 112Z`,
    k.linear(
      "neck",
      [x, 108, x, 164],
      [
        [0, t.shade],
        [0.5, t.p.mid],
        [1, t.shade],
      ],
    ),
    flat(`M${x - 40} 104H${x + 40}V120Q${x} 132 ${x - 40} 120Z`, t.ink, 0.45),
  );
const shifted = (spine: Spine, dx: number): Spine =>
  spine.map(([x, y, half]) => [x + dx, y, half]);

export const shadopusRedesign: Redesign = {
  palette: {
    light: "#dcd6ff",
    mid: "#5a48dc",
    dark: "#140e36",
    glow: "#ff6bd0",
    accent: "#0d0824",
  },
  draw(ctx) {
    const { dir, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: tentacle(k, t, "highBack", shifted(HIGH, 4), -1),
        armL: "",
        legL:
          tentacle(k, t, "midBack", shifted(MIDDLE, 0), -1) +
          tentacle(k, t, "midFront", shifted(mirror(MIDDLE), 0), 1),
        legR:
          tentacle(k, t, "lowBack", shifted(LOW, 0), -1) +
          tentacle(k, t, "lowFront", shifted(mirror(LOW), 0), 1) +
          tentacle(k, t, "frontB", FRONT, -1) +
          tentacle(k, t, "frontA", mirror(FRONT), 1),
        body: neck(k, t, 101),
        armR: tentacle(k, t, "highFront", shifted(mirror(HIGH), 12), 1),
        head: headSide(k, t),
        eyes: slyEye(ctx, 78, -1),
        backpiece: drops(t, [[176, 92, 3.6]]),
      };
    } else {
      const back = dir === "up";
      layers = {
        tail: "",
        legL:
          tentacle(k, t, "midL", mirror(MIDDLE), 1) +
          tentacle(k, t, "lowL", mirror(LOW), 1) +
          tentacle(k, t, "frontL", mirror(FRONT), 1),
        legR:
          tentacle(k, t, "midR", MIDDLE, -1) +
          tentacle(k, t, "lowR", LOW, -1) +
          tentacle(k, t, "frontR", FRONT, -1),
        body: neck(k, t, 100),
        armL: tentacle(k, t, "highL", mirror(HIGH), 1),
        armR: tentacle(k, t, "highR", HIGH, -1),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back ? "" : slyEye(ctx, 78, 1) + slyEye(ctx, 122, -1),
        backpiece: drops(t, [
          [171, 88, 3.8],
          [31, 91, 3],
        ]),
      };
    }
    return { layers, defs: k.take() };
  },
};
