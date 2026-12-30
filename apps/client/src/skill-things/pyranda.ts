/** Pyranda's skills, each as its fight draws it (skill-fx/pyranda). */
import { COALS } from "../fire/tones";
import { charcoal } from "../skill-fx/pyranda/charcoal";
import { burr, huskQuarter, roastedNut } from "../ultimate-fx/burr";
import { blaze, lick } from "./cindrake";
import { fought } from "./fight-pen";
import type { Thing } from "./kit";
import { at, band, contact, far, glow, lin, path, sky, stroke } from "./paint";

const COAL_EDGE = "#2a1216",
  HUSK_EDGE = "#4a2209",
  CLOTH_EDGE = "#4f100a",
  BAMBOO_EDGE = "#4a2c10";

/** Her autumn dusk: wine red, the light amber where the fire is. */
const dusk = (x = 14, y = 4, strength = 0.6, light = "#ffa552") =>
  sky(["#8c3b35", "#57222f", "#270f1f"], light, x, y, strength);
const hill = (d: string, top: string, foot: string) =>
  far(`M-2 66V${d}V66Z`, top, foot);

/** The fire in one crack of a coal, out from (0, 0) along +x to a point. */
const CRACK_TONES = [
  ["#c93018", 1],
  ["#ff7a22", 0.68],
  ["#ffeba6", 0.3],
] as const;
const CRACK = CRACK_TONES.map(([tone, share]) =>
  path(
    band(
      [
        [-2, 0, 9],
        [6, 1.4, 8],
        [12, -1.6, 6],
        [18.5, 0, 0.6],
      ],
      share,
    ),
    tone,
  ),
).join("");
/** One of her coals, broken as the fight breaks it, and the fire in three
 * cracks that run out from its top; `turn` (degrees) lays them round. */
const coal = (
  x: number,
  y: number,
  r: number,
  seed: number,
  turn = seed * 40,
) =>
  at(
    x,
    y,
    0,
    r / 24,
    fought(COAL_EDGE, (g) =>
      charcoal(
        g,
        { x: 0, y: 0, r: 24, turn: seed, seed, flat: 0.92 },
        0,
        0,
        COALS,
      ),
    ) +
      at(
        0,
        0,
        turn,
        1,
        [0, 128, 236].map((way) => at(0, 0, way, 1, CRACK)).join("") +
          `<circle r="2.200" fill="${CRACK_TONES[2]![0]}"/>`,
      ),
  );

/** The heap, from the back to the front: x, y, size. */
const HEAP: [number, number, number][] = [
  [32, 25, 9],
  [20, 35, 9.5],
  [43, 34, 10],
  [31, 38, 9.5],
  [12, 47, 9],
  [52, 47, 9],
  [24, 50, 10.5],
  [40, 50, 11],
];

/** Fire off a falling burr, up +(-y) from (0, 0) to its points. */
const TRAIL = at(
  0,
  0,
  0,
  "1.2 1.35",
  blaze(
    "M-14 0C-16 -9 -11 -13 -11 -21C-7 -19 -5 -16 -5 -13C-2 -19 -2 -26 -5 -33C4 -28 7 -20 6 -14C9 -16 10 -19 10 -23C15 -17 16 -8 14 0C10 9 -10 9 -14 0Z",
    "M-11 0C-12 -6 -9 -9 -9 -14C-6 -12 -5 -9 -4 -7C-1 -12 0 -18 -1 -23C4 -18 4 -12 4 -8C7 -9 8 -11 9 -14C11 -9 12 -5 11 0C8 6 -8 6 -11 0Z",
    "M-7 0C-8 -4 -7 -5 -6 -8C-4 -6 -3 -4 -2 -3C0 -6 1 -9 1 -13C4 -9 3 -6 3 -3C5 -4 6 -5 7 -7C8 -4 8 -2 7 0Z",
  ),
);
const fallingBurr = (x: number, y: number, r: number, turn: number) =>
  at(
    x,
    y,
    38,
    r / 13,
    TRAIL +
      at(
        0,
        0,
        -38,
        0.5,
        fought(HUSK_EDGE, (g) => burr(g, 0, 0, 25, turn, 0.2)),
      ),
  );

/** A length of bamboo, lit along its upper left (pyranda/noren.ts). */
const bamboo = (d: string, wide: number, dx: number, dy: number) =>
  stroke(d, BAMBOO_EDGE, wide + 2) +
  stroke(d, "#caa455", wide) +
  stroke(d, "#f6e3a4", wide * 0.32, `transform="translate(${dx} ${dy})"`);
/** What burns along a strip's hem, 16 wide, over (0, 0). */
const HEM_FIRE = blaze(
  "M-8 -1C-9 -6 -6.500 -8 -7 -13C-4.500 -11.500 -3.500 -9.500 -3.200 -7.500C-1 -11 -.5 -15 -2 -20C3 -16.500 4.500 -11 4 -7.500C5.500 -8.500 6.500 -10.500 6.500 -13C9 -9 9.500 -5 8 -1C5 3 -5 3 -8 -1Z",
  "M-6 -1.500C-6.500 -4.500 -5 -5.500 -5 -8C-3.500 -7 -2.500 -5.500 -2 -4C0 -7 .8 -10 .5 -13C3 -9.500 3 -6 2.800 -4C4.500 -5 5 -6 5.700 -7.500C7 -5 7 -3 6 -1C4 1.500 -4 1.500 -6 -1.500Z",
  "M-3.500 -1C-3.800 -2.500 -3 -3.500 -3 -4.500C-2 -4 -1.500 -3 -1 -2.500C.5 -4 1 -5.500 1.200 -7C2.500 -5 2.300 -3 2.200 -2C3 -2.500 3.500 -3 4 -4C4.600 -2.500 4.500 -1.500 4 -.5C2.500 1 -2.500 1 -3.500 -1Z",
);
/** A strip of the curtain, its hem burnt away: from x to x + 14. */
const strip = (x: number, long: number, sway: number) => {
  const hem = 14 + long,
    d = `M${x} 14H${x + 14}C${x + 14.5} ${14 + long * 0.6} ${x + 14 + sway} ${hem - 6} ${x + 14 + sway} ${hem - 1}L${x + 10.5 + sway} ${hem - 3.5}L${x + 7 + sway} ${hem + 1}L${x + 3.5 + sway} ${hem - 2.5}L${x + sway} ${hem}C${x + sway} ${hem - 8} ${x + 0.5} ${14 + long * 0.6} ${x} 14Z`;
  return (
    path(
      d,
      lin(["#d8452a", "#b02c18", "#7d1b12"], [0, 0, 0.5, 1]),
      `stroke="${CLOTH_EDGE}" stroke-width="1.7" stroke-linejoin="round"`,
    ) +
    path(`M${x + 0.8} 20H${x + 13.2}V25H${x + 0.8}Z`, "#ffe9c4") +
    path(
      `M${x + 9.5} 14.500H${x + 13.2}V36H${x + 9.8}Z`,
      CLOTH_EDGE,
      'opacity=".28"',
    ) +
    at(x + 7 + sway, hem, 0, "1 .74", HEM_FIRE)
  );
};

export const PYRANDA: Record<string, Thing> = {
  // A lump of charcoal on its way, the fire streaming off it.
  "Ember Lob": {
    el: "fire",
    scene: () =>
      dusk(48, 10, 0.75) +
      hill("46Q14 34 28 44T66 38", "#74303a", "#2f1222") +
      hill("56Q18 48 36 54T66 50", "#4a1c2b", "#1d0a18"),
    draw: () =>
      glow(40, 24, 24, "#ffb636", 0.5) +
      at(
        38,
        26,
        228,
        1.02,
        blaze(
          "M-14 0C-15 -9 -10 -13 -10 -20C-7 -18 -5 -15 -5 -12C-1 -19 -2 -30 -5 -41C5 -33 8 -22 6 -14C9 -16 10 -20 9 -26C15 -19 16 -8 14 0C10 9 -10 9 -14 0Z",
          "M-11 0C-11 -6 -8 -9 -8 -13C-6 -11 -5 -9 -4 -7C-1 -12 1 -20 0 -29C5 -20 4 -12 4 -8C7 -9 8 -11 9 -15C11 -9 12 -5 11 0C8 6 -8 6 -11 0Z",
          "M-7 0C-8 -4 -7 -5 -6 -8C-4 -6 -3 -4 -2 -3C0 -6 2 -11 2 -17C4 -11 3 -6 3 -3C5 -4 6 -5 7 -8C8 -4 8 -2 7 0Z",
        ),
      ) +
      coal(41, 23, 15.5, 4, 20),
  },
  // The burr cracked open where it came down, the nut in it roasted.
  "Chestnut Mortar": {
    el: "fire",
    scene: () =>
      dusk(32, 20, 0.8) +
      hill("44L12 32L24 42L38 28L52 42L66 34", "#74303a", "#2f1222") +
      hill("52Q32 46 66 52", "#4f1e2c", "#1d0a18"),
    draw: () =>
      contact(32, 55, 28, 6) +
      glow(32, 36, 28, "#ffb636", 0.5) +
      lick(14, 38, -14, 0.9) +
      lick(50, 38, 14, 0.9) +
      lick(32, 30, 0, 0.84) +
      at(
        32,
        46,
        0,
        0.62,
        fought(HUSK_EDGE, (g) => {
          huskQuarter(g, -6, 6, 42, Math.PI, 0.5, 0, 1);
          huskQuarter(g, 6, 6, 42, 0, 0.5, 0, 1);
          roastedNut(g, 0, -8, 24, 0.12, 1);
        }),
      ),
  },
  // Charcoal raked into a heap, glowing in every crack.
  "Hot Coals": {
    el: "fire",
    scene: () =>
      dusk(32, 34, 0.7, "#ff8a3c") +
      hill("48Q32 40 66 48", "#5e2430", "#1d0a18"),
    draw: () =>
      contact(32, 56, 31, 6) +
      glow(32, 38, 30, "#ff7a22", 0.6) +
      lick(24, 26, -8, 0.62) +
      lick(41, 25, 8, 0.7) +
      HEAP.map(([x, y, r], i) => coal(x, y, r, i * 3 + 2)).join(""),
  },
  // A shop's split curtain on its bamboo rod, burning up from the hem.
  "Ember Curtain": {
    el: "fire",
    size: 0.9,
    scene: () =>
      dusk(32, 50, 0.7, "#ff9a3c") +
      hill("40Q12 30 30 38T66 32", "#74303a", "#2f1222") +
      hill("57Q32 53 66 57", "#431a28", "#1a0915"),
    draw: () =>
      glow(32, 50, 28, "#ff9a3c", 0.55, 16) +
      bamboo("M8 56V11M56 56V11", 3, -0.7, 0) +
      strip(10.5, 36, -0.5) +
      strip(25, 31, 1) +
      strip(39.5, 37, 0.5) +
      bamboo("M4.500 13H59.500", 3.6, 0, -0.8),
  },
  // Burning burrs, one after the other out of the sky.
  "Chestnut Storm": {
    el: "fire",
    scene: () =>
      dusk(50, 6, 0.9) +
      hill("50Q16 42 32 49T66 44", "#74303a", "#2f1222") +
      hill("58Q32 53 66 58", "#431a28", "#1a0915"),
    draw: () =>
      glow(30, 34, 28, "#ff9a3c", 0.45) +
      fallingBurr(12, 21, 4.6, 1) +
      fallingBurr(50, 48, 4.6, 2) +
      fallingBurr(26, 41, 11.5, 0.4),
  },
};
