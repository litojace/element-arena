/** Astrabun's skills, each the thing its fight draws (skill-fx/astrabun). */
import { CHARACTERS } from "@arena/shared";
import { doughTones, lump } from "../skill-fx/astrabun/dough";
import { flourTrail, mallet } from "../skill-fx/astrabun/mallet";
import { newMoon } from "../skill-fx/astrabun/moon-hop";
import { moonBall } from "../ultimate-fx/full-moon";
import { LEAPING_RABBIT, SITTING_RABBIT, egg, sign } from "./emblems";
import { fought, hex } from "./fight-pen";
import type { Thing } from "./kit";
import { at, contact, far, glow, lin, path, sky } from "./paint";

const WOOD_INK = "#4d2415";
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
/** The dough in flight: a soft bean on a slant, one strand of it still held by
 * the splat it left. */
const BEAN =
  "M23 30C17 21 22 10 33 8C40 7 42 11 48 11.500C57 12.500 62 20 59 29C55.500 39 46 36 40 38C33 40.500 27 36 23 30Z";
const STRAND =
  "M22 24L37 38.500C30 38 24 40 20.500 44C18.500 46.500 18 50 20 54L6 51C11 49 14.500 45.500 16.500 41.500C19.500 36 22.500 31 22 24Z";
const SPLAT =
  egg(13.5, 52, 9.5, 4.6, -8) + egg(6.5, 49.5, 3.6, 2.4) + egg(22, 55, 4, 2.4);
const DROPS = egg(15, 17, 3, 2.6, -30) + egg(9, 26, 2.1, 1.8, -30);

export const ASTRABUN: Record<string, Thing> = {
  // The mallet coming round, the flour it leaves hanging where it swung.
  "Mallet Bop": {
    el: "psychic",
    draw: () =>
      fought(DOUGH_EDGE, (g) =>
        flourTrail(
          g,
          (way, far) => ({
            x: Math.cos(way) * far,
            y: 72 + Math.sin(way) * far,
          }),
          -1.55,
          -0.98,
          57,
          0.6,
        ),
      ) +
      at(
        43,
        36,
        0,
        0.8,
        fought(WOOD_INK, (g) =>
          mallet(g, { x: -54, y: 45 }, HERE, 0.86, COLOR, 1),
        ),
      ),
    scene: () =>
      night(50, 8, 0.8) +
      far("M-2 48Q20 40 40 47T66 44V66H-2Z", "#6d3f85", "#241040") +
      far("M-2 57Q30 51 66 57V66H-2Z", "#4c2766", "#180a2b"),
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
  // The mallet down in the dough, its flour flying.
  "Mochi Pound": {
    el: "psychic",
    size: 0.9,
    draw: () =>
      contact(32, 57, 28, 4) +
      fought(DOUGH_EDGE, (g) => lump(g, { x: 32, y: 56 }, 25, 13, COLOR, 1)) +
      fought(WOOD_INK, (g) =>
        mallet(g, { x: 88, y: -2 }, { x: 31, y: 27 }, Math.PI / 2, COLOR, 1),
      ) +
      fought(DOUGH_EDGE, (g) => {
        // The rim of dough squeezed up round the barrel.
        for (const [x, y, r] of [
          [17, 47, 6],
          [27, 49.5, 6.5],
          [38, 49, 6.5],
          [46, 46.5, 5.5],
          [9, 35, 2.6],
          [54, 34, 2.4],
          [13, 25, 1.8],
        ] as const)
          lump(g, { x, y }, r, r * 0.95, COLOR, 1);
      }),
    scene: () =>
      night(12, 4, 0.75) +
      far("M-2 49H66V66H-2Z", "#8a5a6a", "#2c1330") +
      glow(32, 52, 30, "#ffc4ea", 0.3, 7),
  },
  // A lump of soft dough in flight, held back by a strand of itself.
  "Sticky Mochi": {
    el: "psychic",
    draw: () =>
      contact(15, 55, 15, 4) +
      sign(
        BEAN + STRAND + SPLAT + DROPS,
        tone.shade,
        DOUGH_EDGE,
        path(
          egg(37.5, 20.5, 12, 8, -4) +
            egg(48, 22.5, 7.5, 7) +
            egg(12.5, 51, 6.5, 2.4, -8),
          tone.top,
        ),
      ),
    scene: () =>
      night(12, 4, 0.75) +
      far("M-2 40Q32 34 66 40V66H-2Z", "#9a5598", "#3a1a50") +
      glow(40, 24, 26, "#ffc4ea", 0.4),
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
