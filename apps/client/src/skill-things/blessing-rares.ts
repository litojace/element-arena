/**
 * The Spire's six golden blessings as things, each in the night with gold
 * light behind it. What each one shows is the owner's choice.
 */
import { GOLD, GOLD_EDGE, rareScene } from "./blessing-night";
import type { Thing } from "./kit";
import {
  at,
  band,
  contact,
  glow,
  lin,
  oval,
  path,
  rad,
  solid,
  stroke,
} from "./paint";

/** The Spire names them on its own branch (spire-rares.ts, SpireRareId). */
export type RareBlessing =
  "domino" | "streak" | "dancer" | "finish" | "overflow" | "buddy";

const IVORY_EDGE = "#5b4526";
/** A domino standing on its foot at (x, 55), tipped by `turn` degrees. */
const domino = (x: number, turn: number, pips: [number, number][], hot = 0) =>
  at(
    x,
    55,
    turn,
    0.95,
    // Its thickness, then its face.
    solid("M5 -34H9.500V0H5Z", "#a98d5c", { edge: IVORY_EDGE, turn }) +
      solid(
        "M-7.500 -33Q-7.500 -35 -5.500 -35H4.500Q6.500 -35 6.500 -33V-1.500Q6.500 0 5 0H-6Q-7.500 0 -7.500 -1.500Z",
        hot
          ? lin(["#fff6d2", "#ffdf93@50", "#f0a84a"])
          : lin(["#fffdf4", "#f6ebd2@55", "#d8c294"]),
        {
          edge: IVORY_EDGE,
          turn,
          on: stroke("M-5.700 -5V-32", "#ffffff", 1.4, 'opacity=".8"'),
        },
      ) +
      stroke("M-5.200 -17.500H4.200", "#a98d5c", 1.3) +
      path(oval(-0.5, -17.5, 1.3), "#d9a441") +
      pips.map(([px, py]) => path(oval(px, py, 1.75), "#3b2b1c")).join(""),
  );

/** A star of `n` rays, long and short by turns. */
function star(x: number, y: number, n: number, out: number, dip: number) {
  const points = Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / n) * Math.PI - Math.PI / 2;
    const r = i % 2 ? dip : i % 4 ? out * 0.8 : out;
    return `${(x + Math.cos(a) * r).toFixed(2)} ${(y + Math.sin(a) * r).toFixed(2)}`;
  });
  return `M${points.join("L")}Z`;
}
/** A four-pointed glint. */
const glint = (x: number, y: number, r: number) =>
  solid(star(x, y, 4, r, r * 0.3), "#fffbe6", {
    edge: "#c98a1e",
    w: 0.7,
  });

const LEATHER = lin(["#d07a4d", "#9c4a30@50", "#64261d"]);
const LEATHER_EDGE = "#35110c";
const PAW =
  "M0 -.5C3 -.5 6 3 5.500 5.500C5 8 2 7 0 7C-2 7 -5 8 -5.500 5.500C-6 3 -3 -.5 0 -.5Z" +
  oval(-6.4, -1.4, 2, 2.6) +
  oval(-2.3, -5, 2.1, 2.8) +
  oval(2.3, -5, 2.1, 2.8) +
  oval(6.4, -1.4, 2, 2.6);

const thing = (size: number, draw: () => string): Thing => ({
  el: "light",
  size,
  scene: rareScene,
  draw,
});

export const RARE_THINGS: Record<RareBlessing, Thing> = {
  // Three dominoes mid-fall, the last one going off.
  domino: thing(0.94, () =>
    [
      contact(33, 56, 25, 3.4),
      glow(48, 16, 17, "#ffb02e", 0.7),
      solid(
        star(48.5, 16, 8, 14.5, 7),
        lin(["#ffd65b", "#ff9a2a@50", "#e6501f"]),
        { edge: "#7a230a" },
      ),
      domino(12.5, 33, [
        [-0.5, -26],
        [-0.5, -8.7],
      ]),
      domino(28, 19, [
        [-3.4, -29],
        [2.4, -23],
        [-3.4, -12],
        [2.4, -5.5],
      ]),
      domino(
        44.5,
        5,
        [
          [-3.4, -12.8],
          [-0.5, -8.8],
          [2.4, -4.8],
        ],
        1,
      ),
      // The blast has already taken its upper half.
      path(star(48.5, 17, 8, 9.5, 4.6), "#ffe27a"),
      path(star(48.5, 17, 8, 5.6, 2.8), "#fffbe6"),
    ].join(""),
  ),
  // A burning boulder at full roll: the longer it runs, the hotter it gets.
  streak: thing(0.94, () => {
    const tongues =
      "M50 14C42 8 35 9 29 2C29 8 27 10 21 8C24 12 23 15 18 16C12 17 8 14 3 15C8 18 10 22 7 26C5 29 3 30 1 33C7 32 11 34 11 39C11 44 7 47 4 50C11 50 15 50 18 53C21 56 21 59 22 62C28 58 36 60 46 57Z";
    return [
      contact(45, 58, 16, 3),
      glow(28, 33, 30, "#ff7a2a", 0.7),
      solid(
        tongues,
        lin(["#ff7a35", "#ea4524@50", "#b3231c"], [1, 0, 0, 0.6]),
        {
          edge: "#6b140c",
        },
      ),
      path(
        "M50 19C41 14 35 14 30 9.500C30 15 26 17 23 17C22 21 18 22 13 21.500C16 25 15 29 11.500 32C17 33 18 37 16.500 42C15 45 15 45 13.500 46.500C19 46 23 49 26 54C31 53 38 55 46 53Z",
        "#ffa62b",
      ),
      path(
        "M50 24C42 20 37 20 32 17C32 21 29 23 25.500 24C24 27 23 28 20.500 28C23 31 23 34 22 38C21.500 40 21.500 40 21 41.500C25 41.500 28 44 31 48L46 49Z",
        "#fff0b0",
      ),
      solid(
        "M37 21L46 17L55 20L61 28.500L61.500 39L57 49L48 55L38.500 54L31 47.500L28 37.500L30.500 27.500Z",
        "#8d7265",
        {
          edge: "#33201b",
          rim: "#ff9a4a",
          on:
            path("M37 21L46 17L55 20L57 27L47 30.500L33 28.500Z", "#d9c4ae") +
            path(
              "M27 27L33 28.500L47 30.500L44.500 41.500L29 40L27 38Z",
              "#ac9180",
            ) +
            path("M57 27L63 28V40L57 49L44.500 41.500L47 30.500Z", "#77604f") +
            path("M29 40L44.500 41.500L57 49L48 57L38 56L29 48Z", "#594238") +
            stroke("M39.500 22L46 19.500L51.500 21.500", "#fbf1e2", 1.3) +
            stroke(
              "M33 28.500L39 34L35.500 40.500L41 47.500L39.500 54M39 34L47.500 32L52 38L50 44.500L55 48",
              "#ff7a22",
              2.6,
            ) +
            stroke(
              "M33 28.500L39 34L35.500 40.500L41 47.500M39 34L47.500 32L52 38L50 44.500",
              "#ffe58c",
              1,
            ),
        },
      ),
    ].join("");
  }),
  // A dancing shoe springing off its toe, its ribbons flying behind.
  dancer: thing(0.96, () => {
    const turn = 16;
    const ribbon = lin(["#fff3b8", "#ffd65b@45", "#d9952a"], [1, 0, 0, 0.6]);
    const satin = lin(["#d6beff", "#9468f5@48", "#6039bd"]);
    const EDGE = "#1f0d52";
    const loop = (d: string) => solid(d, ribbon, { edge: GOLD_EDGE });
    return [
      contact(48, 58.5, 13, 2.4),
      loop(
        band([
          [20, 23, 3.2],
          [14, 16, 4.6],
          [15, 8, 4.4],
          [8, 4.5, 3.2],
          [3.5, 7.5, 0.8],
        ]),
      ),
      at(
        36,
        38,
        turn,
        0.92,
        at(
          -34,
          -39,
          0,
          1,
          // The far side of the opening, the heel, the sole, the near side.
          solid(
            "M13 23.500C24 23.500 36 29 44 38C32 41 18 35 13 23.500Z",
            "#3a1f86",
            {
              edge: EDGE,
              turn,
            },
          ) +
            solid(
              "M10.500 41H20Q17 49 16 58.500H12Q12 49 10.500 41Z",
              lin(["#8c62ea", "#5a34b4@50", "#351a80"], [0, 0, 1, 0]),
              { edge: EDGE, turn },
            ) +
            solid(
              "M18 43.500Q25 53.500 34 54H57.500Q61.500 53.500 61 49H34Q26 48.500 20.500 42.500Z",
              GOLD,
              { edge: GOLD_EDGE, turn },
            ) +
            solid(
              "M10 43C8 36 8.500 29 11 22.500Q14 20.500 16.500 22.500C18.500 31 27 36 37 36.500C48 37 61.500 41.500 61.500 48.500Q61.500 51 58 51H34Q26 50.500 20.500 44Q16 42.500 10 43Z",
              satin,
              {
                edge: EDGE,
                turn,
                on:
                  stroke(
                    "M12.500 38C11.500 33 12 29 13.500 25.500",
                    "#f3ebff",
                    1.7,
                  ) +
                  stroke(
                    "M41 39.500C48 40 54 42 57.500 45.500",
                    "#f3ebff",
                    1.8,
                  ),
              },
            ),
        ),
      ),
      loop(
        band([
          [21, 24.5, 3.4],
          [13, 24, 5],
          [8.5, 30, 4.8],
          [3.5, 30, 3.2],
          [1.5, 25.5, 0.8],
        ]),
      ),
      // The bow at the heel.
      loop("M20 23C20 16 27 11.500 30.500 14.500C33.500 18 27 24.500 20 23Z"),
      loop("M20 23C26 20.500 33 22 33 26C32.500 30 24.500 29 20 23Z"),
      solid(oval(20.3, 23, 2.9), GOLD, { edge: GOLD_EDGE }),
      stroke("M5 44H13M3 51.500H15M9 59H19", "#ffe9a0", 2.1),
      glint(50, 19, 9),
      glint(41, 9, 4.6),
    ].join("");
  }),
  // A knight's shield, gold round blue enamel, thrown up in a burst of light.
  finish: thing(0.92, () =>
    [
      glow(32, 31, 31, "#fff0b0", 0.6),
      solid(
        star(32, 31, 14, 31, 23),
        rad(["#fffdf0", "#ffeeb0", "#f7c55a"], 0.5, 0.5, 0.52),
        { edge: "#a8661a", w: 0.8 },
      ),
      solid(
        "M32 8C37 12 44 13.500 51 13C52.500 32 47 48 32 58C17 48 11.500 32 13 13C20 13.500 27 12 32 8Z",
        GOLD,
        {
          edge: GOLD_EDGE,
          on: stroke("M15 15.500C21 15.500 27 14.500 32 11", "#fffbe0", 1.6),
        },
      ),
      solid(
        "M32 15.500C36 18 40.500 19.300 45.300 19.500C45.500 32 41 42.500 32 50C23 42.500 18.500 32 18.700 19.500C23.500 19.300 28 18 32 15.500Z",
        lin(["#8fc4ff", "#3f7fd8@48", "#234c96"]),
        {
          edge: "#13295c",
          on:
            path("M32 14V52Q48 40 47 18Z", "#1f4690", 'opacity=".45"') +
            stroke("M21 22.500Q21 30 23.500 35", "#dcefff", 1.6),
        },
      ),
      solid(
        "M32 21.500L35 28L42 28.800L36.800 33.500L38.200 40.500L32 37L25.800 40.500L27.200 33.500L22 28.800L29 28Z",
        lin(["#ffffff", "#fff3cf@50", "#f0c767"]),
        { edge: "#5e3208" },
      ),
      ...[
        [16.8, 18.2],
        [47.3, 18.2],
        [32, 53.8],
      ].map(([x, y]) =>
        solid(oval(x!, y!, 1.5), "#fff3c4", { edge: GOLD_EDGE, w: 0.6 }),
      ),
    ].join(""),
  ),
  // A goblet brimming over with green, healing light.
  overflow: thing(0.94, () => {
    const cross = (x: number, y: number, r: number) =>
      solid(
        `M${x - r * 0.36} ${y - r}h${r * 0.72}v${r * 0.64}h${r * 0.64}v${r * 0.72}h${-r * 0.64}v${r * 0.64}h${-r * 0.72}v${-r * 0.64}h${-r * 0.64}v${-r * 0.72}h${r * 0.64}Z`,
        lin(["#ffffff", "#c9ffc0@50", "#6fe07f"]),
        { edge: "#17683a", w: 0.8 },
      );
    const light = lin(["#f4ffe0", "#a4f79a@45", "#4fce7c"], [0.2, 0, 0.6, 1]);
    return [
      contact(32, 59, 19, 3),
      glow(32, 18, 30, "#7dff9a", 0.75),
      solid(
        "M28 43H36V50C37 54 45 53 46.500 59H17.500C19 53 27 54 28 50Z",
        GOLD,
        { edge: GOLD_EDGE },
      ),
      solid(oval(32, 48, 5.4, 2.4), GOLD, { edge: GOLD_EDGE }),
      solid(
        "M13 23H51C51 37 44 45.500 32 45.500C20 45.500 13 37 13 23Z",
        GOLD,
        {
          edge: GOLD_EDGE,
          on:
            stroke("M17.500 32C19 37.500 22 41 26 42.500", "#fffbe0", 2) +
            stroke("M15 37.500Q32 43.500 49 37.500", "#b8731f", 1.1),
        },
      ),
      // The light: a pool level with the brim, and two streams over it.
      solid(
        "M10.500 23C10.500 18.500 20 15.500 32 15.500C44 15.500 53.500 18.500 53.500 23C53.500 26 52.500 29 52 34C51.500 39 47 39 46.500 34.500C46 31 46 29.500 43 29C36 30 30 30 24 29C21 29.500 21 33 20.500 40C20 45 15 45 14.500 40C14 33 10.500 28 10.500 23Z",
        light,
        {
          edge: "#17683a",
          on:
            stroke("M17.500 29V39", "#f4ffe6", 1.5) +
            stroke("M49.200 28.500V33", "#f4ffe6", 1.3),
        },
      ),
      path(oval(32, 21.5, 17, 3.6), "#f4ffe6"),
      path(oval(32, 21.8, 10, 1.9), "#ffffff"),
      cross(32, 7.5, 5),
      cross(17, 9.5, 3.4),
      cross(48, 11, 3.8),
      ...[
        [17.5, 50.5, 1.7],
        [49.5, 43.5, 1.5],
      ].map(([x, y, r]) =>
        solid(oval(x!, y!, r!), "#8df08d", { edge: "#17683a", w: 0.6 }),
      ),
    ].join("");
  }),
  // A leather collar and its brass tag, a paw stamped in it.
  buddy: thing(0.94, () =>
    [
      glow(32, 44, 24, "#ffd98a", 0.45),
      solid(
        "M7 16C7 8 18 4 32 4C46 4 57 8 57 16V20C57 28 46 32 32 32C18 32 7 28 7 20Z",
        LEATHER,
        {
          edge: LEATHER_EDGE,
          on:
            stroke(
              "M8 17.500C10 25 20 28 32 28C44 28 54 25 56 17.500",
              "#ffd9a8",
              1.2,
              'stroke-dasharray="2.600 2.600"',
            ) + stroke("M9.500 13Q14 7 26 5.800", "#f3b48a", 1.4),
        },
      ),
      solid(
        oval(32, 15, 19.5, 7.2),
        lin(["#2a0e0b", "#54231a"], [0, 0, 0, 1]),
        {
          edge: LEATHER_EDGE,
          on: stroke("M14 14Q20 9.500 32 9.500Q44 9.500 50 14", "#8a4532", 1.6),
        },
      ),
      ...[14.5, 49.5].map((x) =>
        solid(oval(x, 23.4, 2.2), GOLD, { edge: GOLD_EDGE, w: 0.7 }),
      ),
      stroke(oval(32, 30, 4.4), GOLD_EDGE, 3.8),
      stroke(oval(32, 30, 4.4), "#ffe08a", 1.9),
      solid(oval(32, 46, 14.2), GOLD, {
        edge: GOLD_EDGE,
        on:
          stroke(oval(32, 46, 11.8), "#b8731f", 1) +
          stroke("M21.500 42Q24 35.500 30 33.800", "#fffbe0", 1.8),
      }),
      at(32.4, 46.6, 0, 1.02, path(PAW, "#fff0b4", 'opacity=".8"')),
      at(32, 46, 0, 1.02, path(PAW, "#6a3b12")),
    ].join(""),
  ),
};
