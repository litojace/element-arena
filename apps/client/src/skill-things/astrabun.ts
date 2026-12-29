/** Astrabun's skills, each the thing its fight draws (skill-fx/astrabun). */
import { INK, at, footShadow, ink, line, puff, shape, type Thing } from "./kit";
import { champion } from "./champion";
import {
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

const FLOUR = "#fffaf2",
  DOUGH_SHADE = "#dcc4e6",
  WOOD = "#c48a58",
  WOOD_LIT = "#e9bd88",
  WOOD_DARK = "#8a5638",
  BAND = "#b7568f",
  BAND_LIT = "#e58cc0";
/**
 * The mochi mallet, its barrel's middle at (0, 0) and lying along x, its
 * handle `long` down +y.
 */
const mallet = (long: number) =>
  line(`M0 6V${long}`, "#0d0d0f", 9) +
  line(`M0 6V${long}`, WOOD, 4.8) +
  line(`M-1.300 8V${long - 1}`, WOOD_LIT, 1.6) +
  shape(
    "M-17 -11H15Q20 -11 20 0Q20 11 15 11H-17Q-21 11 -21 0Q-21 -11 -17 -11Z",
    WOOD,
    INK,
  ) +
  shape("M-20.500 4H14V10H-17Q-20 10 -20.500 4Z", WOOD_DARK) +
  shape("M-17 -9.800H13V-6H-19.500Q-19 -9.800 -17 -9.800Z", WOOD_LIT) +
  shape("M-15 -11H-9.500V11H-15ZM4.500 -11H10V11H4.500Z", BAND, ink(1.6)) +
  shape("M-14 -9.500H-10.500V-5H-14ZM5.500 -9.500H9V-5H5.500Z", BAND_LIT) +
  `<ellipse cx="15.500" cy="0" rx="4.600" ry="10" fill="${WOOD_LIT}" ${ink(2)}/><ellipse cx="15.500" cy="0" rx="2" ry="5" fill="none" stroke="${WOOD_DARK}" stroke-width="1.300"/>`;
/** Her night: plum above, rose where the moon is. */
const night = (x = 14, y = 6, strength = 0.6) =>
  sky(["#4b2a72", "#331a55", "#190c2f"], "#ff9ede", x, y, strength);
const dune = (y: number, top: string, foot: string) =>
  far(`M-2 ${y + 3}Q14 ${y - 4} 30 ${y + 1}T66 ${y}V66H-2Z`, top, foot);
const MOON = rad(
  ["#fffef2", "#fff0b8@34", "#f7cf74@68", "#d9923c"],
  0.34,
  0.28,
  0.82,
);
const MOON_EDGE = "#7a4513";
const MOCHI = rad(
  ["#ffffff", "#fff7f2@36", "#f0dcf0@68", "#bd95cd"],
  0.36,
  0.26,
  0.84,
);
const MOCHI_EDGE = "#6a4079";
/** A crater: dark on the side of the light, lit on the far lip. */
const crater = (x: number, y: number, r: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.86}" fill="${lin(["#cf8f3f", "#f0c06a"])}"/>` +
  stroke(
    `M${x - r * 0.5} ${y + r * 0.8}Q${x + r * 0.8} ${y + r * 0.9} ${x + r} ${y - r * 0.1}`,
    "#fff3c4",
    0.6,
    'opacity=".9"',
  );

const stars = (points: [number, number, number][]) =>
  points
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe3f6"/>`)
    .join("");

export const ASTRABUN: Record<string, Thing> = {
  // The mallet swung down, its flour still hanging in the air.
  "Mallet Bop": {
    el: "psychic",
    draw: () =>
      line("M6 33Q7 13 24 5", FLOUR, 3.2) +
      line("M13 31Q14 20 22 14", DOUGH_SHADE, 2.4) +
      at(40, 25, 48, 0.98, mallet(43)) +
      puff(51, 47, 4.4, FLOUR, DOUGH_SHADE) +
      puff(40, 54, 3.8, FLOUR, DOUGH_SHADE),
    scene: () =>
      `<path d="M0 50H64V64H0Z" fill="#6d3f63"/><path d="M0 50H64" stroke="#c98ab8" stroke-width="1.600"/><path d="M0 57H64M18 50V57M46 50V57M30 57V64" stroke="#4a2743" stroke-width="1.200"/><g stroke="#ffd3f1" stroke-width="1.800" stroke-linecap="round" opacity=".6"><path d="M52 12L58 8M56 20L62 19"/></g>`,
  },
  // The rabbit stepping off a thin new moon.
  "Moon Hop": {
    el: "psychic",
    draw: () =>
      glow(30, 48, 28, "#ffd98a", 0.5, 14) +
      at(
        28,
        38,
        -9,
        0.76,
        solid(
          "M-27 2Q-24 25 1 25Q24 25 27 1Q19 13.500 0 13.500Q-18 13.500 -27 2Z",
          lin(
            ["#fffbe0", "#ffe08e@40", "#eba84a@80", "#c97a2c"],
            [0.2, 0, 0.6, 1],
          ),
          {
            edge: MOON_EDGE,
            turn: -9,
            rim: "#ff9ede",
            on:
              crater(9, 19.5, 2.3) +
              crater(-8, 20.5, 1.7) +
              crater(17, 14.5, 1.3) +
              stroke("M-23 8Q-14 16 0 15.500", "#fffef0", 1.5, 'opacity=".8"'),
          },
        ),
      ) +
      // The arc she leaves behind her.
      path(
        "M11 45Q12 34 22 28Q17 36 16.500 46Z",
        lin(["#ffe3f6/.75", "#ffd3f1/0"], [0.6, 0, 0.2, 1]),
      ) +
      // Herself in the leap, stretched out: the game's own drawing, turned
      // to the right. Far to near: tail, legs, body, arm, ears, head.
      at(
        33,
        28,
        -14,
        "-0.22 0.22",
        at(
          -118,
          -90,
          0,
          1,
          champion("astrabun", "left", [
            { part: "tail", move: "translate(50 -40)" },
            {
              part: "legR",
              move: "translate(170 128) rotate(-82) scale(1.15 2.1) translate(-110 -157)",
            },
            {
              part: "legL",
              move: "translate(160 146) rotate(-66) scale(1.15 2.1) translate(-90 -157)",
            },
            {
              part: "body",
              move: "translate(140 126) rotate(-64) scale(.86 1.220) translate(-100 -140)",
            },
            {
              part: "armR",
              move: "translate(144 139) rotate(24) scale(1.150) translate(-112 -126)",
            },
            { part: "earFar", move: "rotate(38 118 56)" },
            { part: "head" },
            { part: "eyes" },
            { part: "flame" },
          ]),
        ),
      ),
    scene: () =>
      night(46, 10, 0.75) +
      stars([
        [8, 12, 0.9],
        [18, 6, 0.6],
        [57, 38, 0.8],
        [56, 8, 0.7],
        [6, 30, 0.6],
        [26, 14, 0.5],
      ]) +
      dune(52, "#8a4a93", "#2f1547") +
      dune(58, "#5d2d6e", "#1c0c30"),
  },
  // The barrel end-on in the dough: squashed wide, sticking in strings.
  "Mochi Pound": {
    el: "psychic",
    draw: () =>
      footShadow(31, 57, 27, 3.6) +
      shape(
        "M4 50Q3 42 13 42Q17 38 23 41H39Q46 38 49 42Q59 42 58 50Q58 57 31 57Q4 57 4 50Z",
        FLOUR,
        INK,
      ) +
      shape(
        "M5.500 51Q18 54.500 31 54Q46 54.500 57 49Q57 55.700 31 55.700Q6 55.700 5.500 51Z",
        DOUGH_SHADE,
      ) +
      at(31, 25, 90, 0.94, mallet(6)) +
      line("M42 21L59 13", "#0d0d0f", 9) +
      line("M42 21L59 13", WOOD, 4.8) +
      line("M43 19.500L58 12.400", WOOD_LIT, 1.6) +
      shape(
        "M19 38Q23 42.500 31 42.500Q39 42.500 43 38Q46 45.500 40.500 45Q39 50 36.500 45.500Q31 47.500 26 45.500Q23 51 21.500 45Q16 45.500 19 38Z",
        FLOUR,
        ink(1.8),
      ) +
      line("M10 47Q12 45 16 45.500", "#fff", 2.4) +
      line("M7 34L3 29M14 30L12 24M53 34L58 30", "#ffd3f1", 2.6),
    scene: () =>
      `<path d="M0 54H64V64H0Z" fill="#8a5638"/><path d="M0 54H64" stroke="#e9bd88" stroke-width="1.600"/><path d="M0 60H64" stroke="#5b3522" stroke-width="1.200"/><path d="M0 44Q14 20 32 18Q50 20 64 44" fill="none" stroke="#ffd3f1" stroke-width="1.200" opacity=".35"/>`,
  },
  // The rice cake, landed: splatted flat, and drawn up where the mallet let go.
  "Sticky Mochi": {
    el: "psychic",
    size: 0.86,
    draw: () =>
      contact(33, 57, 31, 5) +
      solid(
        "M3 50Q2.500 45 9 44.500Q13 41 19 42H45Q51 41 55 44.500Q61.500 45 61 50Q60.500 54.500 54 54.300Q50 59 43 56.800Q36 60.500 30 57.300Q22 60.500 17.500 56.300Q10 58 8.500 54.300Q3.500 54 3 50Z",
        lin(["#fff8f4", "#ecd4ec@55", "#b48bc6"], [0.3, 0, 0.5, 1]),
        {
          edge: MOCHI_EDGE,
          rim: "#ffb4e4",
          on: stroke(
            "M6.500 48.500Q10 46.500 15 47M18 53.500Q24 56 30 54",
            "#fff",
            1.3,
          ),
        },
      ) +
      solid(
        "M9.500 40Q8.500 25 20.500 21Q28.500 18 29 9.500Q29 6 26.500 5.500Q28 2.500 33 2.800Q39.500 3.200 38.500 9.500Q37.500 17.500 43.500 21Q55.500 26 54.500 40Q53.500 48 32 48Q10.500 48 9.500 40Z",
        MOCHI,
        {
          edge: MOCHI_EDGE,
          rim: "#ffb4e4",
          on:
            glow(23, 27, 11, "#ffffff", 0.95, 8) +
            stroke("M15 32.500Q16.500 26.500 22 24.500", "#fff", 2.2) +
            stroke("M31.500 6.500Q32.500 12 30.500 16.500", "#fff", 1.5) +
            glow(20, 38.5, 5, "#ff7fbd", 0.75, 3.2) +
            glow(44, 38.5, 5, "#ff7fbd", 0.75, 3.2) +
            // Flour, dusted on.
            `<g fill="#fff"><circle cx="38" cy="26" r=".8"/><circle cx="42" cy="29" r=".6"/><circle cx="35" cy="22" r=".6"/><circle cx="47" cy="33" r=".7"/><circle cx="17" cy="43.500" r=".7"/></g>`,
        },
      ) +
      `<ellipse cx="25" cy="34" rx="2.500" ry="3.200" fill="${rad(["#7a4a9a", "#2b1540"], 0.5, 0.9, 0.8)}"/><ellipse cx="39" cy="34" rx="2.500" ry="3.200" fill="${rad(["#7a4a9a", "#2b1540"], 0.5, 0.9, 0.8)}"/><circle cx="24.200" cy="32.700" r="1" fill="#fff"/><circle cx="38.200" cy="32.700" r="1" fill="#fff"/>` +
      stroke("M29.700 37.300Q32 40 34.300 37.300", "#4a2560", 1.2),
    scene: () =>
      night(12, 4, 0.75) +
      far("M-2 40Q32 34 66 40V66H-2Z", "#9a5598", "#3a1a50") +
      glow(20, 44, 26, "#ffc4ea", 0.35, 6),
  },
  // The moon itself, breaking the floor it lands on.
  "Full Moon": {
    el: "psychic",
    size: 0.84,
    draw: () =>
      glow(32, 27, 34, "#ffe7a0", 0.7) +
      contact(32, 52, 30, 7) +
      solid(oval(32, 27, 22.5), MOON, {
        edge: MOON_EDGE,
        rim: "#ff9ede",
        on:
          crater(16.5, 30, 3) +
          crater(46, 15, 2.4) +
          crater(49, 28, 1.8) +
          crater(20, 15, 1.7) +
          crater(44, 42, 2) +
          // Its rabbit, a shade of the moon's own ground.
          path(
            "M23 37.500Q20 29.500 26.500 26.300Q24.500 23 26.800 20Q23 17 21.700 12.500Q22 8.500 25.500 10Q29 12.500 30.200 17.300Q29.700 12 31.300 8.500Q34 6 35.300 10Q36 14.500 34.600 18.800Q39.500 21 38 26Q45 29 43 37.500Q33 42.500 23 37.500Z",
            lin(["#e0a552", "#b9742c"]),
          ) +
          stroke(
            "M23 37.500Q20 29.500 26.500 26.300Q24.500 23 26.800 20",
            "#9a5a1e",
            0.7,
            'opacity=".6"',
          ) +
          stroke("M13.500 20Q17 11.500 25 8", "#fffef4", 1.9),
      }) +
      // The floor it breaks, in crisp facets.
      [
        [
          "M2 54L5 41L11 38L18 46L20 55L10 59Z",
          "M5 41L11 38L18 46L11.500 48.500Z",
          "M11.500 48.500L18 46L20 55L10 59Z",
        ],
        [
          "M45 57L47 46L54 38.500L60 42.500L62 54L55 58.500Z",
          "M47 46L54 38.500L60 42.500L54 49Z",
          "M54 49L60 42.500L62 54L55 58.500Z",
        ],
        [
          "M16 58L19 48.500L27 46.500L33 53.500L31 61L22 61.500Z",
          "M19 48.500L27 46.500L33 53.500L25 54Z",
          "M25 54L33 53.500L31 61L22 61.500Z",
        ],
        [
          "M31 61L34 50.500L42 47.500L48 54L46 60.500L38 62.500Z",
          "M34 50.500L42 47.500L48 54L40 55Z",
          "M40 55L48 54L46 60.500L38 62.500Z",
        ],
      ]
        .map(([edge, top, shade]) =>
          solid(edge!, lin(["#a07ab4", "#7a558f"]), {
            edge: "#2c1440",
            w: 0.9,
            on:
              path(top!, lin(["#ffe6bd", "#cba0d2"], [0.5, 0, 0.5, 1])) +
              path(shade!, lin(["#6a4682", "#472a60"])),
          }),
        )
        .join("") +
      `<g fill="#cba0d2" stroke="#2c1440" stroke-width=".7"><path d="M4 33L7 32L8 35L5.500 36Z"/><path d="M57 33L60 31.500L61 35L58 36Z"/></g>`,
    scene: () =>
      night(32, 22, 0.9) +
      stars([
        [6, 10, 0.8],
        [58, 8, 0.8],
        [10, 24, 0.5],
        [57, 26, 0.6],
      ]) +
      far("M-2 47Q32 41 66 47V66H-2Z", "#7c4390", "#23103a"),
  },
};
