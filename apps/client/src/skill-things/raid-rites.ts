/**
 * The raid rites as things (what each does is in its card's words). The six
 * every boss offers, then the one of each boss.
 */
import type { RaidRite } from "../../../../packages/shared/src/raid";
import type { Thing } from "./kit";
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
  spark,
  stroke,
} from "./paint";
import { tile } from "./tile";

const LEATHER = lin(["#e9b27a", "#b06c38@50", "#70391a"]);
const LEATHER_EDGE = "#43200c";
const BRASS = lin(["#fff4be", "#f2bd4a@36", "#b97420@75", "#e3a648"]);
const BRASS_EDGE = "#5e3208";
const STEEL = lin(["#ffffff", "#c9d6e6@34", "#75869f@70", "#aebfd4"]);
const STEEL_EDGE = "#263347";

const beam = (color: string, d = "M4 -2H24L50 52H14Z") =>
  path(d, lin([`${color}/.42`, `${color}/0`], [0.2, 0, 0.7, 1]));

export const RAID_RITE_THINGS: Record<RaidRite, Thing> = {
  // An open umbrella, planted: whoever stands near is under it.
  shelter: {
    el: "light",
    size: 0.86,
    scene: () =>
      sky(["#2f7f74", "#1a5450", "#0a2a2c"], "#b8ffe2", 12, 2, 0.65) +
      far("M-2 38Q10 26 24 34T48 30T66 36V66H-2Z", "#2b746a", "#103c3b") +
      stroke(
        "M8 6L3 20M24 2L21 9M54 4L49 18M60 20L55 34M9 32L5 43",
        "#d8fff2",
        0.9,
        'opacity=".32"',
      ) +
      far("M-2 51Q32 46 66 51V66H-2Z", "#277062", "#0b2c2b") +
      glow(33, 55, 24, "#c9fff0", 0.4, 6),
    draw: () => {
      const canopy =
        "M4 34Q6 9 32 7.500Q58 9 60 34Q55.500 29.500 50.500 33.500Q46 28.500 41.500 33.500Q37 28.500 32 33.500Q27 28.500 22.500 33.500Q18 28.500 13.500 33.500Q8.500 29.500 4 34Z";
      const gore = (d: string, light: string, shade: string) =>
        path(d, lin([light, shade], [0.2, 0, 0.5, 1]));
      return (
        contact(35, 58, 15, 3) +
        path(
          "M9 33Q32 24 55 33Q50 40 32 40Q14 40 9 33Z",
          "#0c3a38",
          'opacity=".55"',
        ) +
        solid(
          "M30.600 26H33.400V52Q33.400 55.800 37 55.800Q40.600 55.800 40.600 51.500Q40.700 50 42.200 50Q43.700 50 43.600 51.600Q43.300 58.800 37 58.800Q30.600 58.600 30.600 52Z",
          LEATHER,
          {
            edge: LEATHER_EDGE,
            w: 0.85,
            on: stroke("M31.500 36V52Q31.800 57 36 57.600", "#ffdcae", 0.8),
          },
        ) +
        solid("M30.800 9L31.300 3.500Q32 2.300 32.700 3.500L33.200 9Z", BRASS, {
          edge: BRASS_EDGE,
          w: 0.8,
        }) +
        solid(canopy, "#2fae90", {
          edge: "#0b4742",
          on:
            gore("M4 36Q6 9 32 7.500Q15 15 13.500 36Z", "#7ff0cf", "#1f9079") +
            gore(
              "M13.500 36Q15 15 32 7.500Q22.500 17 22.500 36Z",
              "#ffffff",
              "#c3e8dc",
            ) +
            gore(
              "M22.500 36Q22.500 17 32 7.500Q41.500 17 41.500 36Z",
              "#4fd8b4",
              "#177a69",
            ) +
            gore(
              "M41.500 36Q41.500 17 32 7.500Q49 15 50.500 36Z",
              "#e6f8f1",
              "#86bfb2",
            ) +
            gore(
              "M50.500 36Q49 15 32 7.500Q58 9 60 36Z",
              "#27967f",
              "#0d5a50",
            ) +
            stroke(
              "M13.500 34Q15 15 32 7.500Q22.500 17 22.500 34M41.500 34Q41.500 17 32 7.500Q49 15 50.500 34",
              "#0b4742",
              0.7,
            ) +
            stroke("M8.500 26Q11 16 19 12.300", "#f2fffb", 1.7),
        })
      );
    },
  },
  // One jar of spark, two straws: it is drunk together.
  sharing: {
    el: "electric",
    size: 0.82,
    scene: () =>
      sky(["#56489c", "#332a6c", "#171235"], "#ffe39a", 12, 4, 0.6) +
      glow(52, 14, 10, "#ffd98a", 0.4) +
      glow(8, 30, 7, "#ffb3c8", 0.3) +
      far("M-2 50Q32 46 66 50V66H-2Z", "#8a5a48", "#3a1f2c") +
      glow(32, 56, 28, "#ffc23a", 0.6, 7),
    draw: () => {
      const straw = (
        d: string,
        light: string,
        main: string,
        dark: string,
        marks: string,
      ) =>
        stroke(d, dark, 5) +
        stroke(d, main, 3.5) +
        stroke(d, light, 1.2, 'transform="translate(-.7 -.3)"') +
        stroke(marks, "#fff8ee", 1.5);
      const glass =
        "M15 25H49V29Q53.500 32 53.500 38V50Q53.500 58 46 58H18Q10.500 58 10.500 50V38Q10.500 32 15 29Z";
      return (
        contact(33, 58.5, 25, 3.4) +
        straw(
          "M27.500 30L20.500 9L10.500 6.500",
          "#ffc9d3",
          "#ff6d86",
          "#8e1f3c",
          "M25.700 21.500L24.300 21.800M23.500 15L22 15.400M16.500 7.200L16 8.800",
        ) +
        straw(
          "M36.500 30L43.500 9L53.500 6.500",
          "#d8f6ff",
          "#4fbdf2",
          "#12527f",
          "M39.700 21.800L38.300 21.500M42 15.400L40.500 15M48 8.800L47.500 7.200",
        ) +
        solid(glass, lin(["#eafaff/.75", "#9fd2f0/.6", "#5a86c4/.75"]), {
          edge: "#1f3a63",
          on:
            path(
              "M8 37Q20 33.500 31 36.500Q42 39.500 56 35.500V60H8Z",
              lin(
                ["#fff2a0", "#ffc72e@34", "#ff9a17@75", "#d9620c"],
                [0.2, 0, 0.6, 1],
              ),
            ) +
            stroke(
              "M11 37Q20 33.500 31 36.500Q42 39.500 53 35.700",
              "#fffbdc",
              1,
            ) +
            `<g fill="#fff8d0" stroke="#e08a14" stroke-width=".5"><circle cx="18" cy="43" r="1.500"/><circle cx="21" cy="52" r="1.100"/><circle cx="45" cy="43.500" r="1.200"/><circle cx="43.500" cy="52" r="1.700"/><circle cx="48" cy="48" r=".9"/></g>`,
        }) +
        solid(
          "M34 38L24.500 48H30.500L28 56L39 45.500H32.500Z",
          lin(["#ffffff", "#fff0a0"]),
          { edge: "#a8500a", w: 0.7 },
        ) +
        stroke("M14.500 34.500Q13 38 13.200 48", "#fff", 1.6, 'opacity=".75"') +
        solid(
          "M13 21.500Q32 19.500 51 21.500V27.500Q32 29.500 13 27.500Z",
          LEATHER,
          {
            edge: LEATHER_EDGE,
            w: 0.85,
            on:
              stroke("M14 23Q32 21 50 23", "#ffe3bd", 1) +
              stroke("M20 24.500H26M36 25.500H43", "#7a4020", 0.6),
          },
        )
      );
    },
  },
  // A pick in the rock, its heart laid bare.
  core: {
    el: "fire",
    size: 0.84,
    scene: () =>
      sky(["#6d3a30", "#43201f", "#1c0d12"], "#ffb56a", 10, 4, 0.55) +
      far(
        "M-2 -2H66V8L58 16L50 8L40 13L30 6L18 12L8 7L-2 14Z",
        "#2b1518",
        "#3d2020",
      ) +
      far(
        "M-2 40L8 30L15 38L24 32L40 40L54 28L66 38V66H-2Z",
        "#5b2d29",
        "#22100f",
      ) +
      far("M-2 52Q32 47 66 52V66H-2Z", "#6b3529", "#200e0d") +
      glow(30, 50, 30, "#ff8a2b", 0.55, 12),
    draw: () => {
      const rock = "M5 47L10 32L21 22L37 21L51 30L57 44L51 56L30 59L11 56Z";
      return (
        contact(32, 58, 30, 4) +
        solid(rock, "#7a6672", {
          edge: "#23151c",
          on:
            path(
              "M10 32L21 22L37 21L33 28L20 33Z",
              lin(["#e9d9d8", "#a18d95"]),
            ) +
            path("M5 47L10 32L20 33L17 45L9 50Z", lin(["#b9a4aa", "#7d6872"])) +
            path("M37 21L51 30L45 34L33 28Z", lin(["#a8939b", "#77636e"])) +
            path(
              "M51 30L57 44L51 56L42 50L45 34Z",
              lin(["#64505c", "#3d2b37"]),
            ) +
            path(
              "M9 50L17 45L25 52L42 50L51 56L30 59L11 56Z",
              lin(["#56424d", "#32212b"]),
            ) +
            stroke(
              "M20 33L15 28M45 43L51.500 45.500M25 52L21 57M43 33L47 28.500M36 51L38 57",
              "#ff9a3a",
              0.9,
            ) +
            glow(31, 41, 21, "#ff7a1e", 0.75),
        }) +
        solid(
          "M17 45L20 34L31 28L42 33L45 43L38 51L25 52Z",
          rad(["#7a2412", "#2a0d0c"], 0.5, 0.5, 0.6),
          { edge: "#1c0a0a", w: 0.6 },
        ) +
        solid(
          "M20 44L23 35.500L31 31L39.500 35L42 42.500L36.500 48.500L26 49.500Z",
          "#ff9a2e",
          {
            edge: "#a8320a",
            w: 0.7,
            on:
              path("M20 44L23 35.500L31 31L29.500 38Z", "#ffdf78") +
              path("M31 31L39.500 35L34 39.500L29.500 38Z", "#ffc046") +
              path("M39.500 35L42 42.500L36.500 48.500L34 39.500Z", "#f0641a") +
              path("M20 44L29.500 38L28 44.500L26 49.500Z", "#ffb23a") +
              path("M26 49.500L28 44.500L34 39.500L36.500 48.500Z", "#ff7e1e") +
              glow(30.5, 40, 8, "#fffbe0", 0.5),
          },
        ) +
        solid(
          band([
            [38, 15, 3],
            [46, 25, 3.4],
            [58.5, 41, 4.2],
          ]),
          LEATHER,
          {
            edge: LEATHER_EDGE,
            w: 0.85,
            on: stroke("M39 14.500L58 38.500", "#ffdcae", 0.9),
          },
        ) +
        solid(
          "M30.500 41Q21.500 15 37.500 7.500Q47 3 59.500 5.500Q47.500 9.500 42 16.500Q34 26 30.500 41Z",
          STEEL,
          {
            edge: STEEL_EDGE,
            on:
              path(
                "M30.500 41Q27 23 37.500 13.500Q45 7.500 59.500 5.500Q47.500 9.500 42 16.500Q34 26 30.500 41Z",
                lin(["#8fa0b8", "#4d5d75"]),
              ) +
              stroke(
                "M28 25Q28.500 14 38 9.500Q44 6.600 51 5.900",
                "#fff",
                1.1,
              ),
          },
        ) +
        solid("M33.500 11.500L37 8L43.500 15.500L39.500 19Z", BRASS, {
          edge: BRASS_EDGE,
          w: 0.7,
        })
      );
    },
  },
  // The first-aid satchel, a paw on its flap.
  rescue: {
    el: "water",
    size: 0.8,
    scene: () =>
      sky(["#3f86b4", "#225a86", "#0d2c4a"], "#e6fbff", 12, 4, 0.7) +
      beam("#dffaff") +
      far("M-2 40Q14 32 30 38T66 35V66H-2Z", "#2f6f9c", "#123a5c") +
      far("M-2 51Q32 46 66 51V66H-2Z", "#2a6590", "#0b2741"),
    draw: () => {
      const flap =
        "M7.500 22Q7.500 19 11 19H53Q56.500 19 56.500 22L57 32Q47 45 32 45Q17 45 7 32Z";
      const paw = (more = "") =>
        `<g ${more}><path d="M32 29.500C35.800 29.500 38.500 33 38 36C37.600 38.800 34.700 37.900 32 37.900C29.300 37.900 26.400 38.800 26 36C25.500 33 28.200 29.500 32 29.500Z"/><ellipse cx="25.300" cy="28.600" rx="2" ry="2.700" transform="rotate(-24 25.300 28.600)"/><ellipse cx="29.700" cy="25.200" rx="2.100" ry="2.900"/><ellipse cx="34.300" cy="25.200" rx="2.100" ry="2.900"/><ellipse cx="38.700" cy="28.600" rx="2" ry="2.700" transform="rotate(24 38.700 28.600)"/></g>`;
      return (
        contact(33, 58.5, 29, 3.6) +
        solid(
          "M16.500 21Q16.500 5.500 32 5.500Q47.500 5.500 47.500 21H44Q44 9 32 9Q20 9 20 21Z",
          LEATHER,
          {
            edge: LEATHER_EDGE,
            w: 0.9,
            on: stroke("M17.700 19Q18.500 7.500 31 6.700", "#ffdcae", 0.9),
          },
        ) +
        at(
          44,
          19,
          12,
          1,
          solid(
            "M-5.500 -7.500Q0 -9 5.500 -7.500V8H-5.500Z",
            lin(["#ffffff", "#e9ddcd"]),
            {
              edge: "#6d5a48",
              w: 0.75,
              on: stroke(
                "M-5.500 -4.500H5.500M-5.500 -1.500H5.500",
                "#d3c2ad",
                0.7,
              ),
            },
          ),
        ) +
        solid(
          "M8 23Q8 20 11 20H53Q56 20 56 23L58 51Q58.300 58 52 58H12Q5.700 58 6 51Z",
          lin(["#7cc4f5", "#3d8bd0@45", "#1d5592"]),
          {
            edge: "#0c2c50",
            on:
              path(
                "M4 33Q18 48 32 48Q46 48 60 33L58 39Q46 52 32 52Q18 52 6 39Z",
                "#0c2c50",
                'opacity=".4"',
              ) +
              stroke(
                "M9 53Q32 57 55 53",
                "#a8dcff",
                0.7,
                'stroke-dasharray="1.800 1.600"',
              ) +
              stroke("M9 43L8.500 50", "#dff4ff", 1.4),
          },
        ) +
        solid(flap, lin(["#ffffff", "#eef6fd@45", "#a9c6e2"]), {
          edge: "#17395f",
          w: 0.95,
          on: stroke(
            "M9.700 31Q19 42.200 32 42.200Q45 42.200 54.300 31",
            "#86a9cb",
            0.7,
            'stroke-dasharray="1.800 1.600"',
          ),
        }) +
        at(0, 0.7, 0, 1, paw('fill="#8e2348" opacity=".55"')) +
        paw(`fill="${lin(["#ff9fb0", "#f2476d"])}"`) +
        `<path d="M28.500 32.500Q30 31 32 31" stroke="#ffe0e6" stroke-width=".9" stroke-linecap="round" fill="none"/>` +
        solid(oval(32, 46.5, 3.3), rad(["#fffbe0", "#f5c04c@40", "#a8641a"]), {
          edge: BRASS_EDGE,
          w: 0.8,
          on: `<circle cx="31" cy="45.300" r=".9" fill="#fff"/>`,
        })
      );
    },
  },
  // A candle burnt down to its stub, its flame the tallest it has been.
  courage: {
    el: "psychic",
    size: 0.84,
    scene: () =>
      sky(["#5a2a5c", "#371840", "#160a20"], "#ff9f7a", 32, 24, 0.75) +
      far(
        "M-2 -2H14V40Q14 46 10 50H-2ZM66 -2H50V40Q50 46 54 50H66Z",
        "#4a2250",
        "#1f0e2a",
        'opacity=".75"',
      ) +
      far("M-2 50Q32 46 66 50V66H-2Z", "#74375a", "#210e24") +
      glow(32, 55, 32, "#ffab5a", 0.55, 8),
    draw: () => {
      const flame =
        "M33 1.500Q31 9 38 15Q46 22 45 30Q43.500 39.500 32 39.500Q20 39.500 19 29.500Q18.500 22 24 16.500Q24.300 20.500 27 21Q26.500 9.500 33 1.500Z";
      return (
        contact(33, 58.5, 27, 3.6) +
        glow(32, 25, 28, "#ffb25a", 0.4) +
        solid(oval(57, 47.5, 4), "#7a3a14", { edge: BRASS_EDGE, w: 0.6 }) +
        `<circle cx="57" cy="47.500" r="4" fill="none" stroke="${BRASS}" stroke-width="2"/><circle cx="57" cy="47.500" r="2.800" fill="#3a1830"/>` +
        solid(
          "M7 53Q7 48.500 32 48.500Q57 48.500 57 53Q57 58.700 32 58.700Q7 58.700 7 53Z",
          BRASS,
          {
            edge: BRASS_EDGE,
            on:
              `<ellipse cx="32" cy="52.500" rx="21.500" ry="3" fill="${lin(["#8a4a12", "#d9983a"])}"/>` +
              stroke("M9.500 52Q12 49.800 20 49.300", "#fffbe0", 1.1),
          },
        ) +
        solid(
          "M20 42Q20 38.800 32 38.800Q44 38.800 44 42L44.300 46Q45 49 44.500 51Q43.500 53 42 51Q41 54 32 54Q23.500 54 22.500 51.500Q20 52.500 19.500 49.500Q19.300 47 20 45Z",
          lin(["#fffdf2", "#ffe9cc@45", "#d59f94"], [0, 0, 1, 0.5]),
          {
            edge: "#6b2f38",
            w: 0.9,
            on:
              `<ellipse cx="32" cy="41.500" rx="10.500" ry="2.400" fill="${rad(["#fffbe0", "#ffc06a"], 0.5, 0.5, 0.6)}"/>` +
              stroke("M39 45V50", "#e9bba8", 1.3),
          },
        ) +
        solid(
          flame,
          lin(["#ff8a3a", "#ff5a4a@50", "#e8306a"], [0.4, 0, 0.6, 1]),
          {
            edge: "#8e1a3c",
            w: 0.9,
            on:
              path(
                "M34 10Q33.500 16 38 21Q42 26 41 31Q39.500 38 32 38Q24.500 38 23.300 31Q23.300 26.500 26 24Q28 26 30 24.500Q29.500 16 34 10Z",
                lin(["#ffb23a", "#ffd65b"], [0.5, 0, 0.5, 1]),
              ) +
              path(
                "M33.500 20Q34 24 36.500 27.500Q38 31.500 36 34.500Q34.500 36.700 32 36.700Q28.500 36.500 27.700 33Q27.500 30.500 29.500 29Q32.500 26 33.500 20Z",
                lin(["#fff3b0", "#fffdf2"], [0.5, 0, 0.5, 1]),
              ) +
              glow(32, 36, 5, "#7fb8ff", 0.5, 3),
          },
        ) +
        stroke("M32 42Q31.500 38 32.500 34.500", "#3a1420", 1.5) +
        `<circle cx="32.500" cy="34.500" r="1" fill="#ff8a3a"/>` +
        `<g fill="#ffe08a"><circle cx="46" cy="14" r="1"/><circle cx="20" cy="8" r=".9"/><circle cx="42" cy="6" r=".7"/><circle cx="16" cy="19" r=".7"/></g>`
      );
    },
  },
  // A cloth heart, its tear sewn shut, the needle still in it.
  mending: {
    el: "nature",
    size: 0.74,
    scene: () =>
      sky(["#4f8a48", "#2c5c36", "#12301f"], "#f0ffc0", 12, 4, 0.65) +
      beam("#f4ffd0") +
      glow(54, 20, 12, "#c8ff9a", 0.28) +
      far("M-2 44Q14 34 32 42T66 38V66H-2Z", "#37733f", "#164026") +
      far("M-2 54Q32 49 66 54V66H-2Z", "#2d6638", "#0d2a19"),
    draw: () => {
      const heart =
        "M32 57Q6 41.500 5.500 23Q5.500 8.500 18 7.500Q28 7.300 32 17Q36 7.300 46 7.500Q58.500 8.500 58.500 23Q58 41.500 32 57Z";
      const thread = (d: string, width = 1.5) =>
        stroke(d, "#2e5c1e", width + 1) + stroke(d, "#d3ff9e", width);
      return (
        contact(33, 59, 18, 3) +
        solid(
          heart,
          rad(
            ["#ffb3c0", "#fb7490@34", "#d93b66@70", "#8f1f4a"],
            0.3,
            0.24,
            0.86,
          ),
          {
            edge: "#5e0f30",
            on:
              stroke(
                "M8.300 23Q8.800 12 18 10.200Q26 10 29.500 18",
                "#ffd3dc",
                0.7,
                'stroke-dasharray="2 1.700"',
              ) +
              stroke(
                "M55.800 23Q55 38.500 34 52",
                "#ffa3b8",
                0.7,
                'stroke-dasharray="2 1.700" opacity=".7"',
              ) +
              stroke(
                "M27 20Q24 24 24.500 28M40 11Q38 14 38.300 17",
                "#a8274f",
                0.8,
                'opacity=".55"',
              ),
          },
        ) +
        solid(
          "M35.500 24.500L51 20.500L54 36L38.500 40Z",
          lin(["#c8f59a", "#7cc956@50", "#3f8a34"]),
          {
            edge: "#1e4a1a",
            w: 0.8,
            on: stroke(
              "M34 29L54 24M35 34L55 29M36 39L56 34M40 22L44 40M45 20L49 38",
              "#a8e07a",
              0.7,
              'opacity=".7"',
            ),
          },
        ) +
        stroke(
          "M37.700 26.500L40 25.900M43 25.200L45.300 24.600M48 23.900L49.700 23.500M50.900 26.500L51.300 28.600M52 32L52.400 34M37.900 29.500L38.300 31.500M39 35L39.500 37M42 37.300L44.300 36.700M47.500 35.900L49.800 35.300",
          "#f8ffe6",
          1.1,
        ) +
        stroke("M13.500 22.500Q21 29 29.500 41.500", "#6a1236", 1.7) +
        thread("M13.500 28.500L20 23.500") +
        thread("M17.700 33.500L24.500 28.300") +
        thread("M22 39.300L29 33.700") +
        thread("M29.500 41Q36 51 44.500 46Q50 42.500 52.300 46.500", 1.3) +
        at(
          56,
          51.5,
          -32,
          1,
          solid(
            "M-1.400 -9Q0 -10.500 1.400 -9L1 5Q.5 9 0 10Q-.5 9 -1 5Z",
            STEEL,
            {
              edge: STEEL_EDGE,
              w: 0.7,
              on: `<ellipse cx="0" cy="-6.500" rx=".5" ry="1.600" fill="#263347"/>`,
            },
          ),
        )
      );
    },
  },
  // A rubber boot: the bolt that strikes it runs off under its sole.
  grounded: {
    el: "electric",
    size: 0.86,
    scene: () =>
      sky(["#3f4f8f", "#263061", "#10142e"], "#bfe4ff", 50, 4, 0.6) +
      far("M-2 40L12 33L24 39L40 30L54 38L66 33V66H-2Z", "#34427f", "#171c42") +
      far("M-2 52Q32 47 66 52V66H-2Z", "#3a4a86", "#12162f"),
    draw: () => {
      const boot =
        "M17 6Q26 3.500 36 6L37 33Q38 38 45 39.500Q57 42 58 49V52H16Q14 40 15.500 28Z";
      const worn =
        solid(boot, lin(["#ffe27a", "#f7b733@45", "#c87a12"]), {
          edge: "#6a3706",
          on:
            path(
              "M33 4H40V34Q44 40 58 45V54H40Q32 40 33 4Z",
              "#c87a12",
              'opacity=".45"',
            ) +
            stroke("M20.500 14Q19 28 19.800 40", "#fff3c0", 1.8) +
            stroke("M15 45Q30 42.500 46 46", "#a35c0a", 1),
        }) +
        solid("M15 4Q26 1.500 38 4V11Q26 8.500 15 11Z", "#fff0c4", {
          edge: "#6a3706",
        }) +
        solid(
          "M14 51H59.500V57H52L50 55.500H46L44 57H34L32 55.500H28L26 57H14Z",
          lin(["#5a6690", "#333d63@50", "#1f2745"]),
          { edge: "#12172e" },
        );
      return (
        glow(38, 10, 18, "#ffe27a", 0.45) +
        // It strikes the boot, and runs out flat under the sole.
        glow(32, 59, 34, "#ffe27a", 0.55, 6) +
        spark([
          [30, 58.5, 2.6],
          [20, 59.5, 2.6],
          [14, 57.8, 2.2],
          [7, 60, 1.6],
          [0, 58.6, 0.4],
        ]) +
        spark([
          [34, 58.5, 2.6],
          [44, 59.8, 2.6],
          [51, 57.8, 2.2],
          [58, 60, 1.6],
          [65, 58.6, 0.4],
        ]) +
        spark([
          [47, -4, 5],
          [38, 5, 4.6],
          [43, 7, 4.2],
          [31, 18, 1.2],
        ]) +
        at(7.5, 14, 0, 0.76, worn)
      );
    },
  },
  // A fire crew's helmet, the fire behind it.
  fireproof: {
    el: "fire",
    size: 0.88,
    scene: () =>
      sky(["#7a3a26", "#4a1f1c", "#1d0c10"], "#ffb15a", 32, 20, 0.7) +
      far(
        "M-2 44Q8 30 14 38Q20 22 28 36Q34 20 42 35Q48 24 54 38Q60 30 66 42V66H-2Z",
        "#d9552a",
        "#5a1d18",
        'opacity=".55"',
      ) +
      far("M-2 53Q32 48 66 53V66H-2Z", "#5d2a22", "#1c0b0c"),
    draw: () =>
      contact(33, 55, 28, 4) +
      solid(
        "M3 45Q8 37 15 36H49Q56 37 61 45Q62 52 54 51.500Q32 46 10 51.500Q2 52 3 45Z",
        lin(["#ff8a5a", "#d9402e@45", "#8e1c24"], [0, 0, 0, 1]),
        { edge: "#4a0c14" },
      ) +
      solid(
        "M11 40Q10 12 32 11Q54 12 53 40Q32 34 11 40Z",
        lin(["#ff9a66", "#e2492f@42", "#9c2026"]),
        {
          edge: "#4a0c14",
          on:
            stroke(
              "M17 38Q17 20 26 13.500M47 38Q47 20 38 13.500",
              "#8e1c24",
              1.2,
            ) + stroke("M14.500 30Q16 21 21 17", "#ffd0b0", 1.8),
        },
      ) +
      solid("M28.500 13Q28 5 32 5Q36 5 35.500 13L35 24H29Z", BRASS, {
        edge: BRASS_EDGE,
      }) +
      solid(
        "M32 17.500L42 21.500V30Q41 37.500 32 41.500Q23 37.500 22 30V21.500Z",
        BRASS,
        { edge: BRASS_EDGE },
      ) +
      path(
        "M32.500 22Q37 26.500 37 31Q36.500 36 32 36Q27.500 36 27 31.500Q27 28.500 29.500 27Q30 29 31.500 29Q31 25 32.500 22Z",
        "#b3341f",
      ),
  },
  // A hand mirror polished bright, throwing the sun on.
  polished: {
    el: "aura",
    size: 0.9,
    scene: () =>
      sky(["#4f7a96", "#2e4c6c", "#13213a"], "#ffe9a6", 8, 6, 0.9) +
      far("M-2 44L14 34L30 43L48 32L66 42V66H-2Z", "#3f6484", "#1a2c48") +
      far("M-2 54Q32 49 66 54V66H-2Z", "#335472", "#101c31"),
    draw: () =>
      // The light it throws on.
      path(
        "M28 20L36 32L70 8V-14Z",
        lin(["#ffe58a/.35", "#fff3b8/.95"], [0, 1, 1, 0]),
      ) +
      at(
        30,
        28,
        22,
        1,
        solid(
          "M-2.800 17H2.800Q2.500 25 4.500 31Q5 36.500 0 36.500Q-5 36.500 -4.500 31Q-2.500 25 -2.800 17Z",
          BRASS,
          { edge: BRASS_EDGE, turn: 22 },
        ) +
          // Its frame, a small knob at its head.
          solid(oval(0, -24.5, 2.6), BRASS, { edge: BRASS_EDGE, turn: 22 }) +
          solid(oval(0, -2, 16.5, 21), BRASS, { edge: BRASS_EDGE, turn: 22 }) +
          solid(
            oval(0, -2, 12.5, 17),
            lin(["#ffffff", "#c4e9f2@45", "#7fb6cf"], [0.2, 0, 0.6, 1]),
            {
              edge: "#5e3208",
              w: 0.8,
              turn: 22,
            },
          ),
      ) +
      // Where the sun strikes it.
      solid(
        "M33 8Q34 20 45 22Q34 24 33 36Q32 24 21 22Q32 20 33 8Z",
        "#fffbe0",
        { edge: "#d9982e", w: 0.7 },
      ),
  },
  // An alarm clock: nobody dozes off in a dream it rings in.
  lucid: {
    el: "psychic",
    size: 0.88,
    scene: () =>
      sky(["#5a4596", "#372a6b", "#171232"], "#dcc4ff", 52, 8, 0.7) +
      far(
        "M-2 42Q8 34 16 39Q24 30 34 38Q46 31 52 39Q60 35 66 42V66H-2Z",
        "#6a55a8",
        "#2a2057",
      ) +
      far("M-2 53Q32 48 66 53V66H-2Z", "#4b3a86", "#1a143a"),
    draw: () => {
      const bell = "M-10 3Q-10 -8 0 -8Q10 -8 10 3Q0 0.500 -10 3Z";
      const purple = lin(["#d9b8ff", "#9a6be0@45", "#5f3aa6"]);
      return (
        contact(33, 58, 21, 3.4) +
        solid(
          "M18 48L12 57.500H17L23.500 51ZM46 48L52 57.500H47L40.500 51Z",
          purple,
          { edge: "#2f1a5e" },
        ) +
        solid("M30.500 8H33.500V17H30.500Z", BRASS, {
          edge: BRASS_EDGE,
          w: 0.8,
        }) +
        at(
          18.5,
          14.5,
          -34,
          1,
          solid(bell, BRASS, { edge: BRASS_EDGE, turn: -34 }),
        ) +
        at(
          45.5,
          14.5,
          34,
          1,
          solid(bell, BRASS, { edge: BRASS_EDGE, turn: 34 }),
        ) +
        solid(oval(32, 35, 20.5), purple, { edge: "#2f1a5e" }) +
        solid(oval(32, 35, 15.5), lin(["#ffffff", "#fff4e2@55", "#e2d0ee"]), {
          edge: "#2f1a5e",
          w: 0.8,
        }) +
        stroke(
          "M32 22.500V24.500M32 45.500V47.500M19.500 35H21.500M42.500 35H44.500",
          "#5f3aa6",
          1.8,
        ) +
        stroke("M32 35V26.500M32 35L38.500 39", "#3a1f6e", 2.6) +
        `<circle cx="32" cy="35" r="2" fill="#e25a6d"/>` +
        // It rings.
        stroke(
          "M5 22Q3.500 17 5.500 12M59 22Q60.500 17 58.500 12",
          "#ffe9b0",
          2,
        )
      );
    },
  },
  // A pair of swim fins, quick in the water.
  footing: {
    el: "water",
    size: 0.86,
    scene: () =>
      sky(["#2f8fb0", "#1c5f86", "#0b2745"], "#d6fbff", 12, 4, 0.7) +
      far("M-2 40Q6 35 14 40T30 40T46 40T66 39V66H-2Z", "#3aa3c2", "#15507a") +
      far(
        "M-2 51Q6 46.500 14 51T30 51T46 51T66 50V66H-2Z",
        "#2a83a8",
        "#0c3052",
      ),
    draw: () => {
      /** A foot's pocket and its strap, the blade opening like a fan. */
      const fin = (turn: number) =>
        stroke("M-5 -19Q-6 -30 0 -30Q6 -30 5 -19", "#7a3208", 4.4) +
        stroke("M-5 -19Q-6 -30 0 -30Q6 -30 5 -19", "#3f7fa6", 2.2) +
        solid(
          "M-6 -21Q0 -24 6 -21L6.500 -10Q8 0 16.500 18Q17 21.500 13 21Q10 20 8 23Q5 26 0 23Q-5 26 -8 23Q-10 20 -13 21Q-17 21.500 -16.500 18Q-8 0 -6.500 -10Z",
          lin(["#ffe7a8", "#ffbb4e@45", "#e07f22"]),
          {
            edge: "#7a3208",
            turn,
            on:
              stroke("M-4 -5L-11 18M4 -5L11 18M0 -5V20", "#b65a12", 1.7) +
              path(
                "M-4 -18.500Q0 -20.500 4 -18.500L4.500 -11Q0 -8.500 -4.500 -11Z",
                "#7a3208",
              ),
          },
        );
      return (
        at(44.5, 34, -9, 0.88, fin(-9)) +
        at(19.5, 32, 9, 0.88, fin(9)) +
        // Water kicked up.
        `<g fill="#e6fbff"><circle cx="32" cy="9" r="2"/><circle cx="59" cy="20" r="1.700"/><circle cx="6" cy="22" r="1.600"/></g>`
      );
    },
  },
  // A hand lantern, the flame in it shaped like a heart.
  lamplighter: {
    el: "shadow",
    size: 0.86,
    scene: () =>
      sky(["#46406f", "#29254c", "#100e24"], "#ffcf7a", 32, 34, 0.75) +
      far("M-2 40Q12 30 26 37T50 35T66 38V66H-2Z", "#3d3768", "#1d1a3a") +
      far("M-2 52Q32 47 66 52V66H-2Z", "#4f4775", "#151229") +
      glow(32, 56, 28, "#ffc45a", 0.5, 6),
    draw: () => {
      const iron = lin(["#8f9abf", "#56608a@45", "#2f365a"]);
      const edge = "#161a33";
      return (
        contact(33, 59, 19, 3) +
        stroke("M20 20Q20 4 32 4Q44 4 44 20", edge, 4.6) +
        stroke("M20 20Q20 4 32 4Q44 4 44 20", "#7d88b0", 2.4) +
        solid(
          "M16 25H48L45 52H19Z",
          lin(["#fff6cf", "#ffdb7a@50", "#f7ad3e"], [0.3, 0, 0.5, 1]),
          { edge },
        ) +
        glow(32, 40, 15, "#fffbe0", 0.9) +
        solid(
          "M32 49Q19.500 41 20.500 34.500Q21.500 29.500 26.500 30Q30.500 30.500 32 35Q33.500 30.500 37.500 30Q42.500 29.500 43.500 34.500Q44.500 41 32 49Z",
          lin(["#ff9a7a", "#f2505a@50", "#c22a50"]),
          { edge: "#7a1236", w: 0.9 },
        ) +
        stroke("M17.500 25L20.500 52M46.500 25L43.500 52", edge, 2.6) +
        solid("M13 25Q17 15 32 15Q47 15 51 25Z", iron, { edge }) +
        solid("M15 51H49L51 57.500H13Z", iron, { edge })
      );
    },
  },
};

/** A raid rite's thing in its place. */
export function raidRiteTile(id: RaidRite) {
  return tile(id, RAID_RITE_THINGS[id]);
}
