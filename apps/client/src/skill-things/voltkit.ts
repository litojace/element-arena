/** Voltkit's skills as things: gold lightning, copper and porcelain. */
import type { Thing } from "./kit";
import { champion } from "./champion";
import {
  band,
  at,
  contact,
  energy,
  far,
  glow,
  lin,
  oval,
  path,
  rad,
  sky,
  solid,
  spark,
  stroke,
} from "./paint";

/** His evening: indigo, the light warm where the bolts are. */
const evening = (light = "#8d7bff", x = 14, y = 4, strength = 0.65) =>
  sky(["#3b3488", "#231d5c", "#120e33"], light, x, y, strength);
const cloudBank = (y: number, top: string, foot: string) =>
  far(
    `M-2 ${y + 6}Q2 ${y - 3} 10 ${y}Q15 ${y - 7} 24 ${y - 2}Q31 ${y - 6} 37 ${y + 1}Q45 ${y - 6} 53 ${y - 1}Q61 ${y - 4} 66 ${y + 4}V66H-2Z`,
    top,
    foot,
  );

const GOLD = lin(["#fff3a6", "#ffcf3a@35", "#ffab1f@70", "#f07c12"]);
const GOLD_EDGE = "#8a3f06";
const COPPER = lin(
  ["#ffd2a1", "#e08a4c@30", "#b0592a@68", "#d98a55"],
  [0, 0, 1, 0],
);
const COPPER_EDGE = "#4d1f0c";

/** The bolt he throws: a dart of lightning, its point to the right. */
const DART =
  "M30 0Q18 -4 7 -11Q9.500 -7 10.500 -3.200L-6 -6.800L-3 -1.400L-30 2L2 7.600L-1 2.800L12.500 3.800Q12 7.500 10 11Q20 5 30 0Z";
const dart = (turn: number) =>
  solid(DART, GOLD, {
    edge: GOLD_EDGE,
    turn,
    on:
      path(
        "M30 0Q18 -4 7 -11Q9.500 -7 10.500 -3.200L-6 -6.800L-3 -1.400L-30 2L0 .4L12 .3Z",
        "#fff3b0",
      ) +
      path(
        "M30 0Q20 5 10 11Q12 7.500 12.500 3.800L-1 2.800L2 7.600L-30 2L0 2L14 1.700Z",
        "#ee7412",
        'opacity=".72"',
      ) +
      path(
        "M27 0Q18 -2.300 12 -1.700L-1 -3L1 .2L-24 2L2 2.600L13 2.200Q19 2.200 27 0Z",
        "#fffef2",
      ),
  });
/** A streak of light left behind, gone at its far end. */
const wake = (from: number, y: number, length: number, width: number) =>
  path(
    band([
      [from - length, y, 0],
      [from - length * 0.4, y, width * 0.7],
      [from, y, width],
    ]),
    lin(["#ffb52e/0", "#ffe08a/.9"], [0, 0, 1, 0]),
  );

const insulator = (y: number) =>
  solid(
    oval(32, y, 8.6, 3.5),
    lin(["#ffffff", "#e8f1fb@38", "#a9bfdd@75", "#dbe9f7"], [0, 0, 1, 0.5]),
    {
      edge: "#33456b",
      w: 0.8,
      on:
        stroke(`M25.500 ${y - 1}Q28 ${y - 2.6} 32 ${y - 2.5}`, "#fff", 1.5) +
        stroke(
          `M36 ${y + 2}Q39 ${y + 1.4} 40 ${y}`,
          "#ffd27a",
          0.9,
          'opacity=".8"',
        ),
    },
  );

const leg = (d: string) =>
  solid(d, lin(["#f3ab70", "#b5602f@50", "#7d3a1a"]), {
    edge: COPPER_EDGE,
    w: 0.9,
  });

const puffs: readonly (readonly [number, number, number])[] = [
  [15, 24, 9.5],
  [49, 24, 10],
  [25, 16, 10.5],
  [39, 14.5, 11],
  [32, 25, 11],
];
const CLOUD =
  "M12 34Q4 33 4.500 25.500Q5 18 13 17Q14 8 23 7Q28 2 36 3.500Q46 4 49 13Q59 14 60 23.500Q60.500 32 52 34Q45 37 39 34.500Q32 38 25 34.500Q18 37 12 34Z";

const quiet = {
  halo: "#7fe9ff",
  body: lin(["#e6fdff", "#7fe4ff", "#35a8e6"]),
  edge: "#14567f",
  crisp: false,
};

export const VOLTKIT: Record<string, Thing> = {
  // One bolt, cut like a gem, two sparks shed from it.
  "Spark Dart": {
    el: "electric",
    scene: () =>
      evening("#8d7bff", 52, 6, 0.75) +
      cloudBank(48, "#4a3f9e", "#231c5a") +
      cloudBank(56, "#2f2870", "#150f3c"),
    draw: () =>
      glow(36, 28, 28, "#ffc94a", 0.55) +
      at(
        36,
        28,
        -40,
        0.82,
        wake(4, -6.5, 30, 2.2) +
          wake(-6, 1.5, 34, 3.4) +
          wake(4, 8, 27, 2.2) +
          dart(-40),
      ),
  },
  // A lance of light, brightest at its core, a quieter arc wound round it.
  "Static Lance": {
    el: "electric",
    size: 0.82,
    scene: () =>
      evening("#9a86ff", 50, 8, 0.7) +
      far(
        "M-2 46L8 36L16 42L27 30L38 43L48 35L66 47V66H-2Z",
        "#443a96",
        "#221b58",
      ) +
      far("M-2 56Q16 47 34 54T66 52V66H-2Z", "#2b2468", "#130e38"),
    draw: () => {
      const behind =
        energy(
          [
            [22, 33, 1.5],
            [20.5, 39, 3],
            [26, 40, 3],
          ],
          quiet,
        ) +
        energy(
          [
            [37, 17, 1.5],
            [35, 23, 3],
            [40, 25.5, 3],
          ],
          quiet,
        );
      const front =
        energy(
          [
            [18.5, 34.5, 0.6],
            [22, 33, 2.6],
            [27, 36.5, 3.4],
            [31, 41, 3],
            [35.5, 41, 0.6],
          ],
          quiet,
        ) +
        energy(
          [
            [32, 19.5, 0.6],
            [36, 17.5, 2.6],
            [41.5, 21, 3.6],
            [46, 26, 3],
            [50.5, 25.5, 0.6],
          ],
          quiet,
        );
      return (
        glow(36, 28, 30, "#ffd24a", 0.5) +
        behind +
        at(
          32,
          32,
          -47,
          1,
          solid(
            "M36 0Q27 -4 17 -9.500Q19 -5 18.500 -3.600Q-6 -3.800 -34 0Q-6 3.800 18.500 3.600Q19 5 17 9.500Q27 4 36 0Z",
            GOLD,
            {
              edge: GOLD_EDGE,
              turn: -47,
              on:
                path(
                  "M36 0Q27 4 17 9.500Q19 5 18.500 3.600Q-6 3.800 -34 0Z",
                  "#e8650e",
                  'opacity=".62"',
                ) +
                path(
                  "M36 0Q27 -4 17 -9.500Q19 -5 18.500 -3.600L21 -1.500Z",
                  "#fff6bd",
                ) +
                path("M33 0Q12 -2.600 -31 0Q12 1.900 33 0Z", "#fffef2"),
            },
          ),
        ) +
        front
      );
    },
  },
  // Copper and porcelain on three feet, an arc coming home to its ball.
  "Lightning Rod": {
    el: "electric",
    size: 0.9,
    scene: () =>
      evening("#8d7bff", 12, 6, 0.8) +
      cloudBank(20, "#4d43a3/.75", "#2a2368/.2") +
      far("M-2 50Q14 43 32 46T66 45V66H-2Z", "#3f3690", "#17113f") +
      glow(32, 55, 24, "#ffb84a", 0.4, 7),
    draw: () =>
      contact(33, 57.5, 20, 3.6) +
      glow(32, 14, 22, "#ffcf5a", 0.6) +
      leg("M31 44Q33 50 32.700 58.500Q31 60 30.300 58Q29.500 50 29 45Z") +
      solid("M28.500 14H35.500L36.500 46H27.500Z", COPPER, {
        edge: COPPER_EDGE,
        w: 0.9,
      }) +
      leg(
        "M28 41Q24 50 14 56.500Q11 59 13 60Q16 60.500 19 57.500Q29 52 33 44Z",
      ) +
      leg(
        "M36 41Q40 50 50 56.500Q53 59 51 60Q48 60.500 45 57.500Q35 52 31 44Z",
      ) +
      solid("M26.500 40Q32 38 37.500 40L36.500 46Q32 48 27.500 46Z", COPPER, {
        edge: COPPER_EDGE,
        w: 0.8,
      }) +
      insulator(36.5) +
      insulator(30) +
      insulator(23.5) +
      solid(
        oval(32, 13, 7.6),
        rad(["#ffe6c4", "#ee9a5a@30", "#b45a2a@66", "#6d2c10"]),
        {
          edge: COPPER_EDGE,
          on:
            `<ellipse cx="29.200" cy="9.600" rx="2.300" ry="1.600" transform="rotate(-30 29.200 9.600)" fill="#fffaf0"/>` +
            stroke("M34 19Q38 17.500 38.700 13", "#ffd08a", 1.3),
        },
      ) +
      spark([
        [2, 38, 0.5],
        [9, 25, 4],
        [12, 29.5, 4.2],
        [17, 14.5, 3.6],
        [20, 18, 3.4],
        [26, 11.5, 1.5],
      ]) +
      spark([
        [39, 9, 1],
        [44, 4, 2.2],
        [45, 7, 2],
        [50, 4.5, 0.3],
      ]) +
      spark([
        [40.5, 15, 1],
        [47, 15.5, 2.2],
        [47, 18, 2],
        [53, 20, 0.3],
      ]),
  },
  // Himself, his membranes spread, riding the pop that threw him up.
  "Static Glide": {
    el: "electric",
    scene: () =>
      evening("#a99bff", 50, 8, 0.7) +
      `<circle cx="50" cy="12" r="6.500" fill="${rad(["#fdf6ff", "#cfc4ff"])}" opacity=".75"/>` +
      cloudBank(48, "#6a5fc4", "#2c2570") +
      cloudBank(56, "#3b338a", "#17113f"),
    draw: () =>
      glow(32, 50, 24, "#ffd24a", 0.55, 11) +
      at(
        31.5,
        30.5,
        -6,
        0.315,
        at(
          -100,
          -92,
          0,
          1,
          champion("voltkit", "down", [
            { part: "tail", move: "rotate(30 126 164) translate(-14 0)" },
            {
              part: "wings",
              move: "translate(100 128) scale(1.46 1.5) translate(-100 -143)",
            },
            { part: "legL", move: "rotate(16 84 165) translate(-3 3)" },
            { part: "legR", move: "rotate(-16 116 165) translate(3 3)" },
            { part: "body" },
            {
              part: "armL",
              move: "translate(82 137) rotate(80) scale(1.1 1.25) translate(-82 -127)",
            },
            {
              part: "armR",
              move: "translate(118 137) rotate(-80) scale(1.1 1.25) translate(-118 -127)",
            },
            { part: "earFar" },
            { part: "scarf" },
            { part: "head" },
            { part: "ears" },
            { part: "eyes" },
            { part: "flame" },
          ]),
        ),
      ) +
      spark([
        [15, 51.5, 0.4],
        [17.5, 54.5, 1.8],
        [19.2, 54, 1.8],
        [20.5, 59, 0.4],
      ]) +
      spark([
        [49, 50, 0.4],
        [46.8, 53.5, 1.8],
        [45, 53, 1.8],
        [44, 58.5, 0.4],
      ]),
  },
  // The cloud he calls, three bolts out of its lit belly.
  Thunderstorm: {
    el: "electric",
    size: 0.86,
    scene: () =>
      evening("#8d7bff", 14, 4, 0.7) +
      far("M-2 54Q18 48 34 51T66 50V66H-2Z", "#3f3690", "#140f3a") +
      glow(32, 57, 27, "#ffc24a", 0.65, 7),
    draw: () =>
      spark([
        [16, 32, 4.5],
        [13, 41, 4],
        [18, 42, 4],
        [12, 55, 0.3],
      ]) +
      spark([
        [49, 32, 4.5],
        [46, 41, 4],
        [51, 42, 4],
        [47, 55, 0.3],
      ]) +
      spark([
        [33, 32, 7],
        [28, 44, 6],
        [36, 45.5, 6],
        [29.5, 62, 0.3],
      ]) +
      solid(CLOUD, "#5b549f", {
        edge: "#1b1547",
        rim: "#ffcf6a",
        on:
          puffs
            .map(
              ([x, y, r]) =>
                `<circle cx="${x}" cy="${y}" r="${r}" fill="${rad(["#d9d3ff", "#a59de0@32", "#6f67b6@66", "#4a4390"])}"/>`,
            )
            .join("") +
          path(
            "M2 30Q12 26 20 31Q27 25 35 30Q44 25 50 29Q57 26 62 28V40H2Z",
            lin(["#4a4390/0", "#2e276c"], [0, 0, 0, 1]),
          ) +
          glow(32, 37, 16, "#ffc24a", 0.75, 7) +
          glow(14, 36, 8, "#ffc24a", 0.5, 5) +
          glow(50, 36, 8, "#ffc24a", 0.5, 5) +
          stroke(
            "M9 21Q10.500 18.500 14 18.500M18.500 11.500Q20.500 9 24 8.700M33 6Q38 5 42 7.500",
            "#fff",
            1.3,
            'opacity=".85"',
          ),
      }),
  },
};
