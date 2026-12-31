/**
 * Snoozaku's attacks (boss-skills/snoozaku): a sleeping moon's bedroom in the
 * sky, night-blue satin, felt stars, soft cloud and what it dreams of.
 */
import {
  attack,
  type AttackTiles,
  type Matter,
  spot,
  starShape,
} from "./boss-parts";
import { egg } from "./emblems";
import {
  at,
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

const FELT: Matter = {
  tones: ["#fff0a8", "#ffd25a", "#e09a34"],
  edge: "#6e4212",
};
const SATIN = ["#6d7ff0", "#3f49b8", "#252a78"];
const SATIN_EDGE = "#141644";
const CLOUD = ["#ffffff", "#e2d9ff", "#a99be0"];
const CLOUD_EDGE = "#4b3f86";
const STORM = ["#a9a5dc", "#6d68ae", "#413c7c"];
const STORM_EDGE = "#1d1a48";
const MOON = ["#fff6d4", "#f7dca0", "#cf9f5c"];
const MOON_EDGE = "#6a4218";

/** Its temple in the clouds at night. */
const heights = (x = 14, line = 48) =>
  sky(["#5d6cc4", "#39418f", "#1d2058"], "#d7dcff", x, 8, 0.6) +
  path(
    [
      [8, 9, 1.9],
      [55, 7, 1.6],
      [58, 25, 1.4],
      [6, 28, 1.4],
      [44, 4, 1.1],
    ]
      .map(([sx, sy, r]) => starShape(sx!, sy!, r!))
      .join(""),
    "#fff0b8",
    'opacity=".75"',
  ) +
  far(
    `M-2 ${line}C4 ${line - 6} 12 ${line - 5} 16 ${line}C22 ${line - 7} 32 ${line - 6} 36 ${line}C42 ${line - 8} 54 ${line - 7} 58 ${line - 1}L66 ${line - 3}V66H-2Z`,
    "#7f86d6",
    "#343a86",
  );

/** Round lumps joined into one cloud. */
const lumps = (balls: readonly (readonly [number, number, number])[]) =>
  balls.map(([x, y, r]) => oval(x, y, r)).join("");
/** One cloud of them: the outline first, the lumps in one tone over it. */
const cloud = (
  balls: readonly (readonly [number, number, number])[],
  tones: readonly string[] = CLOUD,
  edge = CLOUD_EDGE,
) =>
  path(lumps(balls), edge, `stroke="${edge}" stroke-width="2.6"`) +
  path(lumps(balls), tones[1]!) +
  path(
    balls
      .map(([x, y, r]) => oval(x + r * 0.16, y + r * 0.42, r * 0.8, r * 0.56))
      .join(""),
    tones[2]!,
    'opacity=".55"',
  ) +
  path(
    balls
      .map(([x, y, r]) => oval(x - r * 0.12, y - r * 0.2, r * 0.76, r * 0.68))
      .join(""),
    tones[1]!,
  ) +
  path(
    balls
      .map(([x, y, r]) => oval(x - r * 0.26, y - r * 0.38, r * 0.48, r * 0.36))
      .join(""),
    tones[0]!,
  );

/** A star of stuffed felt, sewn round its rim. */
const felt = (x: number, y: number, r: number, turn = 0) =>
  solid(starShape(x, y, r, turn), lin(FELT.tones), {
    edge: FELT.edge,
    w: 1.2,
  }) +
  (r > 7
    ? stroke(
        starShape(x, y, r * 0.72, turn),
        "#b87420",
        r * 0.075,
        `stroke-dasharray="${(r * 0.17).toFixed(2)} ${(r * 0.17).toFixed(2)}"`,
      )
    : "");

/** A sheep asleep, `size` wide in units of 20, its middle at (0, 0). */
const sheep = () =>
  stroke("M-3.5 5V9M3 5V9", "#3a2f5c", 2.4) +
  path(
    lumps([
      [-5, 0, 4.4],
      [0, -3.4, 5],
      [5, 0, 4.6],
      [0, 2.4, 5],
    ]),
    "#4b3f86",
    'stroke="#4b3f86" stroke-width="1.8"',
  ) +
  path(
    lumps([
      [-5, 0, 4.4],
      [0, -3.4, 5],
      [5, 0, 4.6],
      [0, 2.4, 5],
    ]),
    "#fffaf0",
  ) +
  solid(egg(-8, 0.6, 3.6, 4.4, 20), "#5a4a80", { edge: "#2b2148", w: 0.7 }) +
  stroke("M-9.8 0.6Q-8.8 1.8 -7.8 0.9", "#fff", 0.8);

/** Its long nightcap, brim at (0, 0), the end thrown over to the right. */
const nightcap = () =>
  solid(
    "M-14 0C-15 -14 -9 -27 4 -32C16 -36 27 -30 31 -17C28 -21 24 -22 21 -20C16 -17 15 -8 14 0Z",
    lin(SATIN),
    {
      edge: SATIN_EDGE,
      w: 1.3,
      on:
        stroke("M-10 -4C-10 -14 -5 -22 3 -26", "#a9b5ff", 2.4) +
        path(
          starShape(3, -9, 5, 8) +
            starShape(9, -24, 4, -14) +
            starShape(-6, -17, 2.6, 20),
          "#ffd25a",
        ),
    },
  ) +
  solid(oval(31, -13, 6), rad(CLOUD, 0.35, 0.3), { edge: CLOUD_EDGE, w: 1.2 }) +
  solid(
    "M-16 -3C-19 -3 -20 5 -16 6C-6 9 7 9 16 6C20 5 19 -3 16 -3C6 0 -6 0 -16 -3Z",
    lin(CLOUD),
    {
      edge: CLOUD_EDGE,
      w: 1.2,
      on: stroke("M-9 1V5M-3 2V6M3 2V6M9 1V5", "#a99be0", 1.3),
    },
  );

/** Its own crescent face, asleep, open to the upper right. */
const sleeper = (tones: readonly string[], edge: string, lash: string) =>
  solid(
    "M-2 -17C-13 -14 -18 -3 -14 7C-10 17 2 20 11 14C16 11 18 6 18 2C13 7 5 7 0 2C-5 -4 -5 -11 -2 -17Z",
    lin(tones),
    { edge, w: 1.3 },
  ) +
  stroke(
    "M-11 1.5Q-8.5 5 -5.5 3M-1 7.5Q2 10.5 4.5 7.8",
    lash,
    1.5,
  ) +
  path(egg(-4.4, 10.4, 2.1, 1.7, 30), "#a34a4a");

/** A bubble of night with something asleep in it. */
const dream = (x: number, y: number, r: number, inside: string) =>
  solid(
    oval(x, y, r),
    rad(["#5a66c8/.75", "#4650b4/.8", "#a4b4ff/.95"], 0.5, 0.5, 0.56),
    {
      edge: "#20245e",
      w: 1.2,
    },
  ) +
  inside +
  stroke(
    `M${spot(x, y, r * 0.78, 188).join(" ")}A${r * 0.78} ${r * 0.78} 0 0 1 ${spot(x, y, r * 0.78, 246).join(" ")}`,
    "#ffffff",
    r * 0.13,
    'opacity=".9"',
  ) +
  path(
    egg(...spot(x, y, r * 0.76, 42), r * 0.13, r * 0.08, -48),
    "#fff",
    'opacity=".7"',
  );

/** A Z of cloud. */
const zed = (x: number, y: number, r: number, turn: number) => {
  const d = `M${-r} ${-r}H${r}L${-r} ${r}H${r}`;
  return at(
    x,
    y,
    turn,
    1,
    stroke(d, STORM_EDGE, r * 0.95 + 2.2) + stroke(d, "#fff4c4", r * 0.95),
  );
};

export const SNOOZAKU: AttackTiles = {
  // A line of music, notes riding on it.
  lullaby: attack("psychic", heights, () => {
    const stave = (lift: number) =>
      `M-3 ${42 + lift}C12 ${26 + lift} 22 ${26 + lift} 34 ${36 + lift}C44 ${44 + lift} 54 ${42 + lift} 67 ${30 + lift}`;
    const lines = [-10, -3.4, 3.2, 9.8].map(stave).join("");
    const note = "M-1.8 -1V-22L15 -26V-6";
    return (
      stroke(lines, SATIN_EDGE, 3.6) +
      stroke(lines, "#b9c4ff", 1.7) +
      at(
        25,
        44,
        4,
        1.24,
        stroke(note, FELT.edge, 5.4) +
          stroke("M-1.8 -20L15 -24", FELT.edge, 8.4) +
          solid(
            egg(-5.6, 0, 6, 4.6, -20) + egg(11.2, -5, 6, 4.6, -20),
            lin(FELT.tones),
            { edge: FELT.edge, w: 1.2 },
          ) +
          stroke(note, "#ffd25a", 3) +
          stroke("M-1.8 -20L15 -24", "#ffe38a", 6),
      )
    );
  }),
  // Its own nightcap, whipped down.
  "tail-splash": attack(
    "psychic",
    heights,
    () => contact(28, 57, 21, 4) + at(22, 48, -4, 1.02, nightcap()),
    0.98,
  ),
  // A sheep, a moon and a cake, each asleep in its bubble.
  "dream-bubbles": attack(
    "psychic",
    heights,
    () =>
      dream(
        47,
        17,
        11.5,
        at(47, 17.5, -14, 0.42, sleeper(MOON, MOON_EDGE, "#6a4218")),
      ) +
      dream(
        50,
        47,
        9.5,
        solid(
          "M44 50V46C44 43 56 43 56 46V50C54 52 46 52 44 50Z",
          lin(["#ffd3e2", "#f58fb4", "#b9527e"]),
          { edge: "#5b2342", w: 0.8 },
        ) +
          path(
            "M43.6 46C44 42.5 56 42.5 56.4 46C55.5 48.5 53 46.5 51.5 48.2C50 46.5 48 49 46.5 47C45.5 48 44 48 43.6 46Z",
            "#fffaf0",
          ) +
          path(oval(50, 42, 1.7), "#e0413a"),
      ) +
      dream(23, 36, 19.5, at(24, 36, -4, 1.32, sheep())),
  ),
  // A stuffed star, stuck in the floor by one point.
  "falling-stars": attack(
    "psychic",
    heights,
    () =>
      stroke(
        "M10 -2L20 14M26 -2L31 8M2 14L11 27",
        "#fff0b8",
        2.4,
        'opacity=".75"',
      ) +
      contact(39, 57, 17, 4) +
      felt(36, 35, 24, 20) +
      cloud([
        [27, 60, 4.4],
        [33, 58, 6],
        [41, 58, 7],
        [49, 59.5, 5.4],
        [55, 61, 3.4],
      ]),
  ),
  // A wall of storm cloud round one clear eye, a snore in it.
  "whale-song": attack("psychic", heights, () => {
    const wall = Array.from({ length: 11 }, (_, i) => {
      const [x, y] = spot(32, 32, 20.5, i * 32.7 - 90);
      return [x, y, i % 2 ? 7.4 : 8.8] as const;
    });
    return (
      glow(32, 32, 20, "#fff0b8", 0.95) +
      cloud(wall, STORM, STORM_EDGE) +
      stroke("M10 22L15 25L12 29L18 33M52 38L48 42L53 45L49 50", "#6e5410", 4) +
      stroke("M10 22L15 25L12 29L18 33M52 38L48 42L53 45L49 50", "#ffe98a", 2) +
      zed(28, 36, 5.4, -6) +
      zed(38, 25.5, 3.2, 8)
    );
  }),
  // Stars to step on in turn, joined by a thread.
  "dream-sequence": attack("psychic", heights, () => {
    const stops = [
      [12, 49, 7.4],
      [23, 27, 8.4],
      [42, 41, 9.4],
      [50, 15, 11.4],
    ] as const;
    const thread = `M${stops.map(([x, y]) => `${x} ${y}`).join("L")}`;
    return (
      stroke(thread, SATIN_EDGE, 4.2) +
      stroke(thread, "#fff6d0", 1.9, 'stroke-dasharray="3.4 2.6"') +
      stops.map(([x, y, r], i) => felt(x, y, r, i * 17 - 10)).join("")
    );
  }),
  // The moon and the dark twin it dreams up, back to back.
  "twin-dream": attack(
    "psychic",
    heights,
    () =>
      `<g transform="translate(44 39) rotate(-6) scale(-1.04 1.04)">${sleeper(["#8f86d8", "#574da4", "#2f2870"], "#140f3a", "#d9d2ff")}</g>` +
      at(23, 28, 6, 1.14, sleeper(MOON, MOON_EDGE, "#6a4218")) +
      cloud([
        [5, 61, 7],
        [14, 58, 8],
        [24, 60, 7],
        [34, 58.5, 8.4],
        [45, 60, 7.4],
        [55, 59, 7],
        [62, 62, 5],
      ]),
  ),
  // A sea of cloud rolling in from the wall.
  "dream-tide": attack(
    "psychic",
    () => heights(54, 54),
    () =>
      cloud([
        [47.5, 29, 4.6],
        [48.5, 21, 6.6],
        [41, 13.5, 8.4],
        [29, 11.5, 10],
        [17, 18, 12],
        [22, 30, 11],
        [6, 30, 14],
        [15, 43, 14],
      ]) +
      cloud([
        [56, 61, 6],
        [45, 58.5, 8.4],
        [32, 56, 10],
        [17, 56, 11.4],
        [2, 55, 13],
      ]),
  ),
};
