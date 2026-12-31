/**
 * The Storm Twins' attacks (boss-skills/storm-twins): two umbrellas, gold for
 * plus and blue for minus, brass, copper and current.
 */
import { attack, type AttackTiles, type Matter, run, spot } from "./boss-parts";
import {
  at,
  band,
  contact,
  far,
  glow,
  lin,
  oval,
  path,
  rad,
  sky,
  solid,
  stroke,
} from "./paint";

const GOLD: Matter = {
  tones: ["#fff2ae", "#fbc342", "#c47a1c"],
  edge: "#54300a",
};
const BLUE: Matter = {
  tones: ["#cdeeff", "#58a9f6", "#2c58ba"],
  edge: "#122456",
};
const BRASS: Matter = {
  tones: ["#fff0b0", "#deaa42", "#85551a"],
  edge: "#3f2608",
};
const COPPER = ["#ffc79c", "#d9763a", "#8c3c18"];
const COPPER_EDGE = "#42180a";
const STEEL = ["#f2f6ff", "#9aa8c4", "#4c587a"];
const NIGHT = "#141a34";

/** Their sky: gold weather on the left, blue on the right, wet ground. */
const storm = (line = 50) =>
  sky(["#5a5f86", "#343b64", "#181d3a"], "#ffcf78", 8, 14, 0.7) +
  glow(60, 18, 34, "#58a9f6", 0.6) +
  far(
    `M8 ${line}V22H13V${line}ZM51 ${line}V22H56V${line}Z`,
    "#4d547c",
    "#2f3658",
  ) +
  far(`M-2 ${line}H66V66H-2Z`, "#5d6690", "#242b4e");

/** A bolt as a line: dark edge, its color, a white heart. */
const bolt = (d: string, color: string, edge: string, w = 3) =>
  stroke(d, edge, w + 2.6) + stroke(d, color, w) + stroke(d, "#fff", w * 0.4);

/** One twin, open, seen from the side, its hook at the foot; top at (0, -17). */
const umbrella = ({ tones, edge }: Matter) =>
  stroke("M0 -2V13C0 19 8 19 8 13.5", edge, 5) +
  stroke("M0 -2V13C0 19 8 19 8 13.5", tones[1], 2.6) +
  solid(
    "M-17 0C-16 -20 16 -20 17 0C14.5 -3.5 9.5 -3.5 6.5 0C4 -3.5 -4 -3.5 -6.5 0C-9.5 -3.5 -14.5 -3.5 -17 0Z",
    lin(tones),
    {
      edge,
      w: 1.3,
      on:
        stroke(
          "M0 -16C-4 -12 -6 -6 -6.5 0M0 -16C4 -12 6 -6 6.5 0",
          edge,
          1,
          'opacity=".55"',
        ) + stroke("M-12.5 -5C-11 -9 -8 -12 -5 -13", "#fff", 1.8),
    },
  ) +
  solid(oval(0, -17.5, 2.4), lin(tones), { edge, w: 0.9 });

/** Two currents twisted into one rope from `x0` to `x1`, hanging as `y(t)`. */
const rope = (
  x0: number,
  x1: number,
  y: (t: number) => number,
  turns: number,
) => {
  const part = (phase: number, from: number, to: number, m: Matter) => {
    const points = run(10, (s) => {
      const t = from + (to - from) * s;
      return [
        x0 + (x1 - x0) * t,
        y(t) + Math.sin(t * Math.PI * turns + phase) * 4,
        4.2,
      ];
    });
    const d = points
      .map(([px, py], i) => `${i ? "L" : "M"}${px} ${py}`)
      .join("");
    return { edge: stroke(d, m.edge, 6.4), body: stroke(d, m.tones[1], 4) };
  };
  // The strand on top changes at every crossing.
  return Array.from({ length: turns + 1 }, (_, i) => {
    const from = Math.max(0, (i - 0.5) / turns),
      to = Math.min(1, (i + 0.5) / turns),
      gold = part(0, from, to, GOLD),
      blue = part(Math.PI, from, to, BLUE),
      [under, over] = i % 2 ? [gold, blue] : [blue, gold];
    return under.edge + under.body + over.edge + over.body;
  }).join("");
};

/** A sign in its twin's color, `r` across. */
const sign = (plus: boolean, r: number) =>
  `M${-r} 0H${r}${plus ? `M0 ${-r}V${r}` : ""}`;

/** A link of chain, along x, its middle at (0, 0). */
const link = (m: Matter) => {
  const d = "M-5.5 -6H5.5A6 6 0 0 1 5.5 6H-5.5A6 6 0 0 1 -5.5 -6Z";
  return (
    stroke(d, m.edge, 7) +
    stroke(d, m.tones[1], 4.4) +
    stroke("M-6 -7H5", m.tones[0], 1.5)
  );
};

/** A cymbal seen from the side, its hollow to the right, middle at (0, 0). */
const cymbal = () =>
  solid(oval(0, 0, 10, 24), lin(BRASS.tones, [0, 0, 1, 1]), {
    edge: BRASS.edge,
    w: 1.3,
    on:
      stroke(oval(0, 0, 7.6, 19) + oval(0, 0, 5.4, 14), "#a87328", 1) +
      stroke("M-7 -12C-8 -5 -8 2 -7.5 7", "#fffbe0", 1.8),
  }) +
  solid(oval(-1.5, 0, 4.6, 8.4), lin(BRASS.tones), { edge: BRASS.edge, w: 1 }) +
  stroke("M-4 -3.5C-11 -5 -11 5 -4 3.5", "#1b2038", 3.6);

export const STORM_TWINS: AttackTiles = {
  // The two of them, one rope of current between.
  "link-beam": attack(
    "electric",
    storm,
    () =>
      contact(13, 58, 9, 2.6) +
      contact(51, 58, 9, 2.6) +
      rope(11, 53, (t) => 24 - Math.sin(t * Math.PI) * 12, 6) +
      at(14, 42, -8, 0.74, umbrella(GOLD)) +
      at(50, 42, 8, 0.74, umbrella(BLUE)) +
      glow(32, 13, 10, "#ffffff", 1) +
      path(
        "M32 3L34.5 10L42 13L34.5 16L32 23L29.5 16L22 13L29.5 10Z",
        "#fff",
        `stroke="${NIGHT}" stroke-width="1" stroke-linejoin="round"`,
      ),
  ),
  // A chain made of light.
  "chain-lightning": attack(
    "electric",
    storm,
    () =>
      glow(32, 32, 28, "#fff3b8", 0.8) +
      at(
        32,
        32,
        -45,
        0.88,
        [-27, 9].map((x) => at(x, 0, 0, 1, link(GOLD))).join("") +
          [-9, 27].map((x) => at(x, 0, 0, 1, link(BLUE))).join(""),
      ) +
      bolt("M13 14L20 18L16 23L24 27", "#ffe37a", GOLD.edge, 2.4) +
      bolt("M40 40L48 43L44 48L53 53", "#8fd0ff", BLUE.edge, 2.4),
  ),
  // Iron filings, all on end round a charge.
  "static-field": attack(
    "electric",
    () => storm(66),
    () => {
      const spines = (far: number, near: number, count: number, off: number) =>
        Array.from({ length: count }, (_, i) => {
          const turn = off + (i * 360) / count,
            long = far * (i % 3 ? 1 : 0.88);
          return `M${spot(32, 32, near, turn - 13).join(" ")}L${spot(32, 32, long, turn + 3).join(" ")}L${spot(32, 32, near, turn + 13).join(" ")}Z`;
        })
          .map((d) => solid(d, lin(STEEL), { edge: NIGHT, w: 0.9 }))
          .join("");
      return (
        glow(32, 32, 31, "#8fd0ff", 0.7) +
        spines(29.5, 13, 13, 0) +
        spines(22, 10, 11, 14) +
        solid(
          oval(32, 32, 11),
          rad(["#ffffff", "#ffe98a", "#f7a92c"], 0.4, 0.36),
          { edge: GOLD.edge, w: 1.2 },
        ) +
        bolt("M34 25L29.5 32H35L30 39", "#fff", GOLD.edge, 1.6)
      );
    },
  ),
  // Two skates' tracks, crossing in a spark.
  "twin-rush": attack(
    "electric",
    storm,
    () =>
      bolt(
        "M-3 60C12 54 24 44 32 34C38 27 42 23 45 21",
        "#ffd04e",
        GOLD.edge,
        4.6,
      ) +
      bolt(
        "M67 60C52 54 40 44 32 34C26 27 22 23 19 21",
        "#62b4ff",
        BLUE.edge,
        4.6,
      ) +
      at(49, 21, 24, 0.82, umbrella(GOLD)) +
      at(15, 21, -24, 0.82, umbrella(BLUE)) +
      path(
        "M32 24L34.8 33.2L44 36L34.8 38.8L32 48L29.2 38.8L20 36L29.2 33.2Z",
        "#fff",
        `stroke="${NIGHT}" stroke-width="1.2" stroke-linejoin="round"`,
      ),
  ),
  // Copper rings in a stack, a charge held in them.
  "mirror-charge": attack("electric", storm, () => {
    const ring = (y: number, rx: number) => {
      const back = `M${32 - rx} ${y}a${rx} ${rx * 0.3} 0 0 1 ${rx * 2} 0`,
        front = `M${32 - rx} ${y}a${rx} ${rx * 0.3} 0 0 0 ${rx * 2} 0`;
      const wire = (d: string, tone: string) =>
        stroke(d, COPPER_EDGE, 7.4) +
        stroke(d, tone, 5) +
        stroke(d, COPPER[0]!, 1.3);
      return { back: wire(back, COPPER[2]!), front: wire(front, COPPER[1]!) };
    };
    const rings = [ring(50, 24), ring(37, 20.5), ring(24, 17)];
    return (
      contact(32, 58, 25, 4) +
      rings.map((r) => r.back).join("") +
      glow(32, 30, 16, "#8fd0ff", 1) +
      bolt("M36 2L27 20H36L26 38H35L29 52", "#bfe6ff", BLUE.edge, 4) +
      rings.map((r) => r.front).join("")
    );
  }),
  // A fat cable, its rubber torn open.
  "short-circuit": attack("electric", storm, () => {
    const strands = [-7, -3.5, 0, 3.5, 7]
      .map((y, i) =>
        solid(
          band([
            [-15, y, 4.4],
            [0, y + (i % 2 ? 1.6 : -1.6), 4.4],
            [15, y, 4.4],
          ]),
          lin(COPPER),
          { edge: COPPER_EDGE, w: 0.8 },
        ),
      )
      .join("");
    const rubber = (flip: number) =>
      `<g transform="scale(${flip} 1)">${solid("M-44 -12H-13L-17 -7L-10 -4L-16 1L-9 5L-15 12H-44Z", lin(["#7382ac", "#3b466c", "#1c2340"], [0, 0, 0, 1]), { edge: "#0b0f22", w: 1.3, on: stroke("M-44 -7H-20", "#a9b8e0", 2) })}</g>`;
    return (
      glow(32, 32, 24, "#ffe98a", 0.9) +
      bolt("M28 26L20 17L27 14L21 3", "#ffe37a", GOLD.edge, 2.8) +
      bolt("M37 38L45 46L38 50L44 60", "#8fd0ff", BLUE.edge, 2.8) +
      at(32, 32, -24, 1, strands + rubber(1) + rubber(-1))
    );
  }),
  // A battery pulled in two.
  polarity: attack("electric", storm, () => {
    const half = (m: Matter, plus: boolean) =>
      solid(
        plus ? "M-5 -26H5V-20H-5Z" : "M-13 20H13V23H-13Z",
        lin(plus ? BRASS.tones : STEEL),
        { edge: m.edge, w: 1.1 },
      ) +
      solid(
        plus
          ? "M-14 -18C-14 -21 14 -21 14 -18V1L9 -2L4 3L-1 -2L-6 3L-10 -1L-14 2Z"
          : "M-14 2L-10 -1L-6 3L-1 -2L4 3L9 -2L14 1V19C14 22 -14 22 -14 19Z",
        lin(m.tones, [0, 0, 1, 0]),
        {
          edge: m.edge,
          w: 1.3,
          on: stroke(
            plus ? "M-10 -15V-4" : "M-10 5V16",
            "#fff",
            2.2,
            'opacity=".8"',
          ),
        },
      ) +
      at(
        1.5,
        plus ? -9.5 : 11,
        0,
        1,
        stroke(sign(plus, 5), m.edge, 6) + stroke(sign(plus, 5), "#fff", 3.2),
      );
    return (
      glow(32, 32, 20, "#ffffff", 0.9) +
      at(37, 27.5, 24, 1, half(GOLD, true)) +
      at(27, 36.5, 24, 1, half(BLUE, false)) +
      bolt(
        "M12 25L19 28L16 32L23 34M52 39L45 36L48 32L41 30",
        "#fff6c8",
        NIGHT,
        2,
      )
    );
  }),
  // A pair of cymbals, clapped.
  thunderclap: attack(
    "electric",
    storm,
    () =>
      glow(32, 30, 24, "#fff3b8", 0.9) +
      bolt("M32 13L27 6L33 4L30 -3", "#ffe37a", GOLD.edge, 2.6) +
      bolt("M32 50L37 56L31 59L34 66", "#8fd0ff", BLUE.edge, 2.6) +
      path(
        "M32 17L34.5 28L42 31.5L34.5 35L32 46L29.5 35L22 31.5L29.5 28Z",
        "#fff",
      ) +
      at(17.5, 32, -14, 1.04, cymbal()) +
      `<g transform="translate(46.5 32) rotate(14) scale(-1.04 1.04)">${cymbal()}</g>`,
  ),
};
