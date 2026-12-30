/** Terradon's skills, each as its fight draws it (skill-fx/terradon). */
import { CHARACTERS } from "@arena/shared";
import { stoneOf } from "../fx-bits/stone";
import { furrow } from "../skill-fx/terradon/boulder-swipe";
import { SCUTES, standing } from "../skill-fx/terradon/shell-up";
import { RIDGE, peak } from "../ultimate-fx/mountain-wake";
import { egg, sign } from "./emblems";
import { fought } from "./fight-pen";
import type { Thing } from "./kit";
import { at, contact, far, glow, lin, path, sky, solid, stroke } from "./paint";

/** Its canyon in the last of the day. */
const canyon = (x = 14, y = 6, strength = 0.6) =>
  sky(["#93603f", "#5f3a2a", "#2b1916"], "#ffce7d", x, y, strength);
/** The canyon's floor from `y` down. */
const ground = (y: number, top = "#7d5136", foot = "#2e1b16") =>
  far(`M-2 ${y + 1}Q16 ${y - 3} 34 ${y}T66 ${y - 1}V66H-2Z`, top, foot);
/** Flat-topped rocks far off. */
const mesas = (y: number, top: string, foot: string) =>
  far(
    `M-2 ${y + 4}H5L8 ${y - 7}H20L24 ${y + 3}H39L42 ${y - 3}H52L55 ${y + 5}H66V66H-2Z`,
    top,
    foot,
  );

const STONE_EDGE = "#4a3222",
  SHELL_EDGE = "#4b2a14";
const STONE = { ...stoneOf(CHARACTERS.terradon.color), ink: 0x4a3222 };

/** The boulder's way round, from its left to its right (radians). */
const SWUNG = Array.from({ length: 19 }, (_, i) => {
  const a = Math.PI * (1.16 - (i / 18) * 0.94);
  return { x: Math.cos(a) * 62, y: Math.sin(a) * 50 };
});

/** Its shell from above, about 40 wide, round (0, 0). */
const SHELL_RIM =
    "M-20 1C-20 -10 -11 -16.500 0 -16.500S20 -10 20 1S11 17 0 17S-20 12 -20 1Z",
  SHELL_DOME =
    "M-16 0C-16 -8.500 -9 -13.500 0 -13.500S16 -8.500 16 0S9 13 0 13S-16 8.500 -16 0Z",
  SEAMS =
    "M-6.500 -5.500L6.500 -5.500L10 .5L6 6.500H-6L-10 .5ZM-6.500 -5.500L-9 -12M6.500 -5.500L9 -12M10 .5H17M-10 .5H-17M6 6.500L8.500 13M-6 6.500L-8.500 13";
const shell =
  solid(SHELL_RIM, lin(["#f7dba6", "#dfb272", "#a97743"]), {
    edge: SHELL_EDGE,
    w: 1.3,
  }) +
  stroke(
    "M-13.500 -11.500L-11 -9M13.500 -11.500L11 -9M-19.500 1H-16M19.500 1H16M-12.500 13L-10 10M12.500 13L10 10M0 -16V-13M0 16.500V13",
    "#8a5a2e",
    1.1,
  ) +
  solid(SHELL_DOME, lin(["#b07b48", "#875530", "#5c361f"]), {
    edge: SHELL_EDGE,
    w: 1,
    on:
      stroke(SEAMS, "#4b2a14", 2) +
      path("M-5.300 -4L5.300 -4L8 .5L5 5H-5L-8 .5Z", "#c08a54"),
  });

/** A star of stone chipped out of the wall. */
const CHIPPED =
  "M0 -12L2.600 -4.500L9 -8.500L5.500 -1.500L12.500 1L5 3.500L8 10L1.500 5.500L-2 12L-3 4.500L-10 7L-5.500 1L-12 -3L-4.500 -3.500L-6.500 -10L-1.500 -5Z";

/** A tortoise walking to the right, but for its back. */
const WALKING_TORTOISE =
  egg(-1, 6, 23, 8) +
  egg(-14.5, 14, 5.4, 7.5, 10) +
  egg(12, 14, 5.4, 7.5, -10) +
  egg(20.5, 3, 8, 5, -38) +
  egg(26, -4, 7, 6, -10) +
  egg(-24.5, 9.5, 5, 2, -28);

/** The boulder, its foot at (0, 0), 36 wide: one worn top, five sides. */
const BOULDER =
  "M-12 -1L-18 -10L-16.500 -23L-8 -33L6 -35.500L16 -28L19 -14L13 -2.500L1 0Z";
const boulder =
  solid(BOULDER, "#b39a78", {
    edge: STONE_EDGE,
    w: 1.4,
    on:
      path(
        "M-16.500 -23L-8 -33L6 -35.500L16 -28L7 -22L-7 -19.500Z",
        "#e6d3b0",
      ) +
      path("M-18 -10L-16.500 -23L-7 -19.500L-6 -6L-12 -1Z", "#c9b18c") +
      path("M16 -28L19 -14L13 -2.500L8.500 -8L7 -22Z", "#836a50") +
      path("M-12 -1L-6 -6L8.500 -8L13 -2.500L1 0Z", "#6f5742"),
  }) + stroke("M-1 -19L1.500 -14.500L-1 -11.500", "#836a50", 1.4);

/** Two leaves on a stem from (0, 0), one for each half of a heal. */
const LEAF = "M0 0C3 -7 9 -10 16 -9C15 -2 9 3 0 0Z";
const sprout =
  stroke("M0 9Q1 4 0 0", "#2c4a22", 3.6) +
  stroke("M0 9Q1 4 0 0", "#7fbf5c", 1.7) +
  solid(LEAF, lin(["#c5f59a", "#8ed468", "#5ca746"]), { edge: "#2c4a22" }) +
  at(
    0,
    0,
    0,
    "-1 1",
    solid(LEAF, lin(["#d6fbae", "#a5e47c", "#74bf55"]), { edge: "#2c4a22" }),
  );

/** Its shell as it sits, seen from behind: 40 wide, its foot at (0, 0). */
const SITTING = "M-20 0C-21 -15 -13 -25 0 -25S21 -15 20 0Q0 5 -20 0Z";
const sitting = solid(SITTING, lin(["#c08a54", "#8f5c35", "#5c361f"]), {
  edge: SHELL_EDGE,
  w: 1.2,
  on: stroke(
    "M-6 -18.500H6L10.500 -10L7 -2H-7L-10.500 -10ZM-6 -18.500L-10 -25M6 -18.500L10 -25M10.500 -10H22M-10.500 -10H-22",
    SHELL_EDGE,
    2,
  ),
});

/** Scutes of stone as they stand round it. */
const stand = (scutes: typeof SCUTES) =>
  at(
    32,
    46,
    0,
    0.58,
    fought(STONE_EDGE, (g) => {
      for (const s of scutes) {
        const foot = { x: Math.cos(s.a) * 37, y: Math.sin(s.a) * 19 };
        standing(g, foot, s, 1, STONE, 1);
      }
    }),
  );

export const TERRADON: Record<string, Thing> = {
  // The boulder dragged round, the floor ploughed up behind it.
  "Boulder Swipe": {
    el: "earth",
    scene: () =>
      canyon(50, 4, 0.7) + mesas(20, "#8a5a40/.8", "#3d251d") + ground(26),
    draw: () =>
      at(
        30,
        18,
        0,
        0.56,
        fought(STONE_EDGE, (_, fx) =>
          furrow(fx, SWUNG, { x: 0, y: 0 }, STONE, 1),
        ),
      ) +
      contact(43, 50, 18, 4) +
      at(41, 50, 6, 1.04, boulder),
  },
  // Its shell off the wall, a star chipped out where it struck.
  "Shell Ricochet": {
    el: "earth",
    scene: () =>
      canyon(8, 6, 0.7) +
      ground(40) +
      far("M55 -2H66V66H50L53 40Z", "#a87a58", "#4a2d22"),
    draw: () =>
      path(
        "M4 60L51 45L46 40Z",
        lin(["#ffe2a8/0", "#ffe2a8/.85"], [0, 0, 1, 0]),
      ) +
      path(
        "M52 45L34 36L42 24Z",
        lin(["#ffe2a8/.9", "#ffe2a8/.3"], [1, 1, 0, 0]),
      ) +
      at(
        52,
        44,
        0,
        0.8,
        solid(CHIPPED, "#fff0cf", { edge: STONE_EDGE, w: 1.2 }),
      ) +
      at(27, 25, 24, 1.05, shell),
  },
  // Stone scutes shut round it, moss on their tops, a sprout for each heal.
  "Shell Up": {
    el: "earth",
    scene: () =>
      canyon(32, 10, 0.85) + ground(44) + glow(32, 34, 26, "#d8f09a", 0.3),
    draw: () =>
      contact(32, 54, 27, 5) +
      stand(SCUTES.filter((s) => !s.front)) +
      at(32, 50, 0, 0.9, sitting) +
      stand(SCUTES.filter((s) => s.front)) +
      at(32, 18, 0, 0.92, sprout),
  },
  // One plate of the floor thrown up out of its hole, the rest cracked.
  Aftershock: {
    el: "earth",
    scene: () =>
      canyon(14, 4, 0.7) +
      mesas(16, "#8a5a40/.8", "#3d251d") +
      ground(20, "#c2925f", "#6b4630"),
    draw: () =>
      stroke(
        "M14 45L4 40L-2 43M4 40L8 29L17 27M23 59L18 66M45 57L52 66M52 45L61 49L66 46M61 49L58 60M43 37L52 31L66 34M52 31L48 23M17 27L22 22M8 29L-2 26M12 53L2 57",
        "#3a2016",
        2.2,
      ) +
      path(
        "M13 46L24 36H43L53 44L45 57L23 59Z",
        "#24130e",
        'stroke="#3a2016" stroke-width="1.500" stroke-linejoin="round"',
      ) +
      at(
        32,
        27,
        -9,
        1,
        solid(
          "M-22 1L-10 11.500L11 10L22 -2V6L11 19L-10 20.500L-22 9Z",
          lin(["#8d6846", "#6d4c34", "#4d3324"]),
          { edge: STONE_EDGE, w: 1.2 },
        ) +
          stroke("M-10 11.500V20.500M11 10V19", STONE_EDGE, 1.1) +
          solid(
            "M-22 1L-12 -11L9 -12L22 -2L11 10L-10 11.500Z",
            lin(["#f0d3a0", "#d9b27c", "#b58a5a"]),
            { edge: STONE_EDGE, w: 1.2 },
          ),
      ),
  },
  // The walking mountain: a tortoise with snow-capped peaks for a back.
  "Mountain Wake": {
    el: "earth",
    scene: () =>
      canyon(48, 8, 0.8) + mesas(42, "#7d4f39/.8", "#33201a") + ground(52),
    draw: () =>
      contact(31, 56, 25, 4) +
      at(
        29,
        39,
        0,
        0.92,
        sign(
          WALKING_TORTOISE,
          lin(["#ffe9bd", "#f0c98a", "#d09a58"], [0, 0, 0.3, 1]),
          SHELL_EDGE,
        ),
      ) +
      at(
        26,
        47,
        0,
        0.325,
        fought(STONE_EDGE, (g) =>
          RIDGE.forEach((p) => peak(g, { x: 0, y: 0 }, p, 1, 1, 1)),
        ),
      ),
  },
};
