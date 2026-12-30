/**
 * The Spire's six golden blessings as things, each in the night with gold
 * light behind it. What each one shows is the owner's choice.
 */
import { GOLD, GOLD_EDGE, rareScene } from "./blessing-night";
import type { Thing } from "./kit";
import {
  at,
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
  streak: thing(0.94, () =>
    [
      contact(43, 58, 18, 3),
      glow(28, 32, 28, "#ff7a2a", 0.55),
      solid(
        "M42 12C31 13 22 12 14 3C15 11 11 13 3 11C8 17 9 22 2 26C8 28 10 31 5 37C11 37 13 41 9 48C16 46 20 51 26 57L44 54Z",
        lin(["#ff8a3c", "#ee4a26@50", "#b3231c"], [0, 0, 0.7, 1]),
        { edge: "#6b140c" },
      ),
      path(
        "M38 18C29 18 23 17 18 12.500C19 18 16 20 11 20C15 24.500 14 28 9 30.500C15 32 16 35.500 13 40C19 40 21 45 27 51L40 48Z",
        "#ffab2e",
      ),
      path(
        "M36 24C29 24 26 24 22 21.500C22.500 26 20 28.500 17.500 30C21.500 32.500 21.500 36 21 39C25.500 39 27.500 42 31 46L40 43Z",
        "#fff0b0",
      ),
      solid(
        "M33 19L43 15L53.500 18.500L60.500 28L61 39L56 50L46 56.500L35 55.500L26.500 48L23.500 37L26 26Z",
        "#8d7265",
        {
          edge: "#33201b",
          rim: "#ff9a4a",
          on:
            path(
              "M33 19L43 15L53.500 18.500L56 26L45 29.500L30 27.500Z",
              "#d9c4ae",
            ) +
            path("M22 26L30 27.500L45 29.500L42 42L25 40L22 38Z", "#ac9180") +
            path("M56 26L62 28V40L56 50L42 42L45 29.500Z", "#77604f") +
            path("M25 40L42 42L56 50L46 58L34 57L24 48Z", "#594238") +
            stroke("M36 20.500L43 18L49.500 20", "#fbf1e2", 1.4) +
            stroke(
              "M30 27.500L36 33.500L32 40.500L38 48.500L36 55M36 33.500L45 31L50.500 38L48 45L53 49",
              "#ff7a22",
              2.6,
            ) +
            stroke(
              "M30 27.500L36 33.500L32 40.500L38 48.500M36 33.500L45 31L50.500 38L48 45",
              "#ffe58c",
              1,
            ),
        },
      ),
    ].join(""),
  ),
  // A dancer's satin shoe, its ribbon in a bow, sparks behind the heel.
  dancer: thing(0.94, () => {
    const upper =
      "M9.500 45C8.500 37 11.500 32 13.500 25Q20 22 26.500 25C29 32 36 36 44 38C52.500 40 59 43 59 49Q59 51.500 56 51.500H31Q26 51.500 23.500 47.500Q22 45 19.500 45Z";
    return [
      contact(34, 57, 26, 3.2),
      stroke("M3 20H10M1.500 28H7.500M5 12H11.500", "#ffd65b", 2.2),
      solid(
        "M9.500 43.500H21.500Q20 50 19.500 56.500H12Q11.500 49 9.500 43.500Z",
        lin(["#8c62ea", "#5a34b4@50", "#351a80"], [0, 0, 1, 0]),
        { edge: "#1f0d52" },
      ),
      solid(
        "M20 46Q24.500 54.500 32 54.500H57Q60.500 54.500 59.500 49.500H31Q26 49.500 23.500 46Z",
        GOLD,
        { edge: GOLD_EDGE },
      ),
      solid(upper, lin(["#c9adff", "#8a5cf0@48", "#5a34b4"]), {
        edge: "#1f0d52",
        on:
          stroke("M14.500 42C14 36 17 32 18 28.500", "#efe4ff", 2) +
          stroke(
            "M35 38.500C41 41.500 47 41.500 52.500 44.500",
            "#efe4ff",
            1.8,
          ) +
          path("M24 50Q44 51 60 48V53H24Z", "#43249a", 'opacity=".55"'),
      }),
      solid(oval(20, 24.8, 6.6, 2.5), "#2a1263", { edge: "#1f0d52", w: 0.8 }),
      // The bow: tails, loops, knot.
      solid(
        "M27 32C31 34 32 39 30 43.500L27.300 41.200L24.500 43C26 39 25.500 35.500 25 32Z",
        lin(["#ffe27a", "#f2b233@50", "#c07f1d"]),
        { edge: GOLD_EDGE },
      ),
      solid(
        "M27 30.500C29 23.500 36.500 20.500 39 24.500C41 29 34 33.500 27 30.500Z",
        lin(["#fff3b8", "#ffd65b@45", "#d9952a"]),
        { edge: GOLD_EDGE },
      ),
      solid(
        "M26 30.500C20.500 27 13.500 28.500 13.500 33C14 37.500 22 36.500 26 30.500Z",
        lin(["#fff3b8", "#ffd65b@45", "#d9952a"]),
        { edge: GOLD_EDGE },
      ),
      solid(oval(26.6, 30.8, 2.9), GOLD, { edge: GOLD_EDGE }),
      glint(51, 21, 8.5),
      glint(41.5, 10, 4.5),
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
  // A goblet filled past its brim, the red running down its side.
  overflow: thing(0.94, () =>
    [
      contact(32, 59, 19, 3),
      glow(32, 16, 26, "#ff7a90", 0.45),
      solid(
        "M28 41H36V50C37 54 45 53 46.500 59H17.500C19 53 27 54 28 50Z",
        GOLD,
        {
          edge: GOLD_EDGE,
        },
      ),
      solid(oval(32, 46.5, 5.6, 2.6), GOLD, { edge: GOLD_EDGE }),
      solid(
        "M12 17H52C52 32 45 43.500 32 43.500C19 43.500 12 32 12 17Z",
        GOLD,
        {
          edge: GOLD_EDGE,
          on:
            stroke("M16.500 27C18 33 21 37 25.500 39.500", "#fffbe0", 2) +
            stroke("M14.500 33Q32 39 49.500 33", "#b8731f", 1.1),
        },
      ),
      solid(
        "M32 27.500L36 32L32 37L28 32Z",
        lin(["#c4e6ff", "#4a90e2", "#234c96"]),
        {
          edge: "#13295c",
          w: 0.8,
        },
      ),
      solid(
        "M9 17.500C9 11.500 16 12.500 18 8.500C20 4.500 27 4.500 29.500 8.500C32 3.500 41 3.500 42.500 9.500C47 7.500 55 10.500 55 17.500C55 21.500 52 22.500 51 27C50 31.500 46 31.500 46 27C46 24 44 21.500 41 21.500H23C21 21.500 20.500 25 20.500 31.500C20.500 36 15 36 15 31.500C15 25 9 23.500 9 17.500Z",
        lin(["#ff94a2", "#ee4560@45", "#a81e42"]),
        {
          edge: "#560c22",
          on:
            stroke("M12.500 16C14.500 12.500 19 14 20.500 10", "#ffe0e4", 1.8) +
            stroke("M32 11C34 7 38.500 7.500 39.500 11", "#ffe0e4", 1.8) +
            stroke("M17.500 24V31", "#ffb3c0", 1.4),
        },
      ),
      ...[
        [7.5, 34, 2.2],
        [56, 33.5, 1.8],
      ].map(([x, y, r]) =>
        solid(
          `M${x} ${y! - r! * 2}Q${x! + r! * 1.5} ${y} ${x! + r!} ${y! + r! * 0.8}Q${x} ${y! + r! * 1.8} ${x! - r!} ${y! + r! * 0.8}Q${x! - r! * 1.5} ${y} ${x} ${y! - r! * 2}Z`,
          "#ee4560",
          { edge: "#560c22", w: 0.7 },
        ),
      ),
    ].join(""),
  ),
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
