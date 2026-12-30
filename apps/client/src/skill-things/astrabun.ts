/** Astrabun's skills, each the thing its fight draws (skill-fx/astrabun). */
import { CHARACTERS } from "@arena/shared";
import { doughTones } from "../skill-fx/astrabun/dough";
import { newMoon } from "../skill-fx/astrabun/moon-hop";
import { moonBall } from "../ultimate-fx/full-moon";
import { LEAPING_RABBIT, SITTING_RABBIT, egg, sign } from "./emblems";
import { fought, hex } from "./fight-pen";
import { INK, at, footShadow, ink, line, puff, shape, type Thing } from "./kit";
import { contact, far, glow, lin, path, sky } from "./paint";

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
const stars = (points: [number, number, number][]) =>
  points
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe3f6"/>`)
    .join("");

const COLOR = CHARACTERS.astrabun.color;
const HERE = { x: 0, y: 0 };
const DOUGH_EDGE = "#5b3a72",
  MOON_INK = "#4a2b60";
const WHITE = lin(["#ffffff", "#fff8f2@55", "#dcc6ec"], [0.3, 0, 0.5, 1]);

/** The fight's own dough (skill-fx/astrabun/dough.ts). */
const dough = doughTones(COLOR);
const tone = { shade: hex(dough.shade), top: hex(dough.top) };
const CAKE = egg(32, 19, 15.5, 13);
const PUDDLE = egg(32, 51, 25, 6) + egg(14, 50, 8, 4.4) + egg(49, 53, 9, 4);
const STRINGS =
  "M19 24L28 29C25 37 23 43 25 51H9C16 44 19 35 19 24Z" +
  "M28.500 28H35.500C34.500 36 35 42 39 51H25C29 42 29.500 36 28.500 28Z" +
  "M36 29L45 24C45 35 48 44 55 51H39C41 43 39 37 36 29Z";
/** The light down the left of each string. */
const STRINGS_LIT =
  "M20.500 27L23.500 29C22 37 20 43 19 50H13C18 43 20.500 36 20.500 27Z" +
  "M30 29H32.500C32 37 32 43 33 50H28C30.500 42 30.500 36 30 29Z" +
  "M40 28.500L42 27.500C42.500 36 45 44 48.500 50H44C43.500 42 42 36 40 28.500Z";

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
  // A rabbit over the new moon it leaps off.
  "Moon Hop": {
    el: "psychic",
    draw: () =>
      at(
        32,
        36,
        0,
        0.95,
        fought(MOON_INK, (g) => newMoon(g, HERE, 25, -0.2, COLOR, 1)),
      ) +
      // The rabbit in its leap, white as in the moon's own tale.
      at(33, 25, -12, 1.02, sign(LEAPING_RABBIT, WHITE, MOON_INK)),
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
  // A round rice cake lifting off, held back by the strings of its own dough.
  "Sticky Mochi": {
    el: "psychic",
    draw: () =>
      contact(32, 54, 28, 5) +
      sign(
        CAKE + STRINGS + PUDDLE,
        tone.shade,
        DOUGH_EDGE,
        path(
          egg(29.5, 16.5, 11, 9) + STRINGS_LIT + egg(30, 50, 20, 3.6),
          tone.top,
        ),
      ),
    scene: () =>
      night(12, 4, 0.75) +
      far("M-2 40Q32 34 66 40V66H-2Z", "#9a5598", "#3a1a50") +
      glow(20, 44, 26, "#ffc4ea", 0.35, 6),
  },
  // The moon itself, come down.
  "Full Moon": {
    el: "psychic",
    draw: () =>
      contact(32, 53, 26, 6) +
      at(
        32,
        31,
        0,
        0.25,
        fought(MOON_INK, (g) => moonBall(g, HERE, 100, 0, COLOR)),
      ) +
      // Its rabbit, white on the moon's face.
      at(31, 32, 0, 0.92, sign(SITTING_RABBIT, WHITE, "#a87a9c")),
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
