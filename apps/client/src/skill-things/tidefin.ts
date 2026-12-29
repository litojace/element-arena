/** Tidefin's skills as things: water, and Tidefin himself where he is in it. */
import { INK, at, dim, ink, line, lit, shape, streak, type Thing } from "./kit";

const WATER = "#38b6e8";
const DEEP = "#1c77b8";
const LIT = "#a6ecff";
const FOAM = "#f4fdff";

/** What his head is drawn in: himself, or the water of his double. */
interface Skin {
  skin: string;
  shade: string;
  belly: string;
  gill: string;
  rib: string;
  band: string;
  shell: string;
}
const HIMSELF: Skin = {
  skin: "#4fcfe0",
  shade: "#2ba3bf",
  belly: "#c8f4f6",
  gill: "#ff8fb4",
  rib: "#e0608f",
  band: "#2b3566",
  shell: "#ffdcae",
};
const HIS_DOUBLE: Skin = {
  skin: "#6fd4f5",
  shade: "#38a4dc",
  belly: "#a6ecff",
  gill: "#a6ecff",
  rib: "#38a4dc",
  band: "#2f8fcb",
  shell: "#d8f7ff",
};

/** One frilled gill, rooted at (0, 0) and pointing left. */
const gill = (x: number, y: number, turn: number, scale: number, s: Skin) =>
  at(
    x,
    y,
    turn,
    scale,
    shape(
      "M2 -4Q-5 -8 -9 -6.500Q-14 -8 -15 -3.500Q-18 0 -15 3.500Q-14 8 -9 6.500Q-5 8 2 4Z",
      s.gill,
      ink(2.2 / scale),
    ) + line("M0 0H-11M-4 -.5L-8 -3.500M-4 .5L-8 3.500", s.rib, 1.7),
  );

/** His head from the front, about 44 wide with its gills, centred on (0, 0). */
const head = (s: Skin) =>
  gill(-11, -8, 34, 0.8, s) +
  gill(-14, 1, 4, 0.62, s) +
  gill(-12, 8, -24, 0.62, s) +
  at(
    0,
    0,
    0,
    1,
    `<g transform="scale(-1 1)">${gill(-11, -8, 34, 0.8, s)}${gill(-14, 1, 4, 0.62, s)}${gill(-12, 8, -24, 0.62, s)}</g>`,
  ) +
  shape(
    "M0 -14Q16 -14 16 0Q16 13 0 13Q-16 13 -16 0Q-16 -14 0 -14Z",
    s.skin,
    INK,
  ) +
  shape(
    "M14.700 0Q14.700 11.700 0 11.700Q-7 11.700 -11 8.700Q8 9 12 -8Q14.700 -5 14.700 0Z",
    s.shade,
  ) +
  shape("M-10 7Q0 2 10 7Q7 11.700 0 11.700Q-7 11.700 -10 7Z", s.belly) +
  shape(
    "M-15 -4.500Q-13 -13 0 -13Q13 -13 15 -4.500Q0 -10.500 -15 -4.500Z",
    s.band,
    ink(1.6),
  ) +
  shape(
    "M0 -6.500Q-5 -8.500 -4.500 -13Q-2 -16.500 0 -16.500Q2 -16.500 4.500 -13Q5 -8.500 0 -6.500Z",
    s.shell,
    ink(1.8),
  ) +
  `<ellipse cx="-7.500" cy="1.500" rx="3.300" ry="3.900" fill="#141a33"/><ellipse cx="7.500" cy="1.500" rx="3.300" ry="3.900" fill="#141a33"/><circle cx="-6.400" cy="0" r="1.300" fill="#fff"/><circle cx="8.600" cy="0" r="1.300" fill="#fff"/>` +
  line("M-3 6.500Q0 9 3 6.500", "#141a33", 1.7);

export const TIDEFIN: Record<string, Thing> = {
  // A squirt of real water: a heavy head, a neck, and two beads let go.
  "Tide Needle": {
    el: "water",
    draw: () =>
      shape(
        "M57 7Q61 21 50 30Q42 36 35 33Q28 38 16 48Q25 35 31 29Q28 21 35 14Q43 6 57 7Z",
        WATER,
        INK,
      ) +
      shape(
        "M56 10Q59 21 49 28.500Q41 34 35 31Q46 28 51 19Q53 14 56 10Z",
        DEEP,
      ) +
      line("M36 22Q38 15 45 12.500", FOAM, 4) +
      `<circle cx="16" cy="52" r="5.200" fill="${WATER}" ${INK}/><circle cx="14.600" cy="50.400" r="1.700" fill="${FOAM}"/><circle cx="33" cy="47" r="3.800" fill="${WATER}" ${ink(2.2)}/><circle cx="32" cy="46" r="1.200" fill="${FOAM}"/>`,
    scene: () => streak("M44 60L62 42M4 30L22 12M8 40L14 34", 2.4),
  },
  // A hose of water from his gill, a gulp in it, foam where it sucks.
  "Gill Siphon": {
    el: "water",
    draw: () =>
      line("M14 17Q14 49 32 47Q44 45 45 36", "#0d0d0f", 14.5) +
      line("M14 17Q14 49 32 47Q44 45 45 36", WATER, 9.6) +
      `<ellipse cx="24" cy="44" rx="11" ry="9" transform="rotate(34 24 44)" fill="${WATER}" ${INK}/>` +
      line("M20 48Q31 53.500 40 46", DEEP, 3) +
      line("M11.500 22Q12 30 14 36M20 39Q23 38 25 39.500", LIT, 2.8) +
      at(16, 15, 44, 1.2, gill(3, 0, 0, 1, HIMSELF)) +
      // The foam it sucks with, and the life it takes.
      shape(
        "M33 33Q31 28 36 27Q38 22 43 25Q47 21 51 25Q56 23 57 28Q61 30 58 34Q58 39 52 38Q48 42 43 39Q36 41 33 33Z",
        FOAM,
        INK,
      ) +
      `<ellipse cx="46" cy="31.500" rx="7.600" ry="4.300" fill="${DEEP}" ${ink(1.8)}/>` +
      shape(
        "M46 28Q35 20 37 12Q39 6.500 44 8.500Q46 9.500 46.500 12Q48 7.500 52.500 8Q58 9.500 56.500 16Q54.500 22.500 46 28Z",
        "#ff6f86",
        INK,
      ) +
      line("M40.500 14Q40.500 11.500 42.500 11.300", "#ffd3da", 2.4),
    scene: () =>
      lit("M8 0H20L10 64H-8ZM34 0H42L38 64H24Z", 0.08) +
      dim("M0 58Q12 53 24 57T48 56T64 58V64H0Z"),
  },
  // He goes as a boat does, the river folding back from his chest.
  "River Dash": {
    el: "water",
    draw: () =>
      at(32, 25, 0, 1.08, head(HIMSELF)) +
      shape(
        "M32 41Q22 38 14 31Q7 26 3 34Q9 34 10 39Q5 42 5 49Q14 58 32 59Q50 58 59 49Q59 42 54 39Q55 34 61 34Q57 26 50 31Q42 38 32 41Z",
        WATER,
        INK,
      ) +
      shape(
        "M32 46Q44 45 53 39Q58 42 57.500 48.500Q49 57 32 57.600Q24 57 17 54.500Q34 55 32 46Z",
        DEEP,
      ) +
      line("M32 44Q21 42 12 34M32 44Q43 42 52 34", FOAM, 3.6) +
      line("M10 46Q15 51 23 53M20 45Q23 47 27 48", LIT, 2.4),
    scene: () =>
      streak("M0 18H10M54 18H64M0 27H6M58 27H64") +
      dim("M0 42Q32 36 64 42V64H0Z"),
  },
  // Himself, in water, standing out of a puddle.
  "Tide Double": {
    el: "water",
    draw: () =>
      `<ellipse cx="32" cy="54" rx="26" ry="7" fill="${DEEP}" ${INK}/><path d="M12 52.500Q20 49 30 49" stroke="${LIT}" stroke-width="2.200" fill="none" stroke-linecap="round"/>` +
      shape(
        "M23 35H41Q46 46 45 54Q38 57.500 32 57.500Q26 57.500 19 54Q18 46 23 35Z",
        HIS_DOUBLE.skin,
        INK,
      ) +
      shape(
        "M38 36H40.500Q45 47 44 53.300Q38 56.300 32 56.300Q30 56.300 28 56Q38 53 38 36Z",
        HIS_DOUBLE.shade,
      ) +
      line("M24 44V49M29 47V51", FOAM, 2.4) +
      at(32, 23, 0, 1.08, head(HIS_DOUBLE)) +
      line("M21 21Q22 13.500 28 12.500", FOAM, 2.6) +
      `<circle cx="9" cy="44" r="2.400" fill="${LIT}" ${ink(1.8)}/><circle cx="55" cy="43" r="2.400" fill="${LIT}" ${ink(1.8)}/>`,
    scene: () =>
      lit("M0 40Q10 36 20 40T40 40T64 39V42Q50 44 40 42T20 42T0 42Z", 0.2) +
      dim("M0 41H64V64H0Z", 0.22),
  },
  // A wall of water, rearing up and throwing its lip over.
  "Riptide Wave": {
    el: "water",
    draw: () =>
      shape(
        "M3 55Q4 30 17 16Q29 3 45 7Q57 11 60 24Q53 18 46 21Q38 25 39 34Q41 45 61 48Q61 56 54 58H8Q3 58 3 55Z",
        WATER,
        INK,
      ) +
      shape(
        "M39 34Q38 25 46 21Q41 16 34 19Q23 25 25 40Q27 51 40 57H54Q60 56 60 49Q41 46 39 34Z",
        DEEP,
      ) +
      line("M12 50Q12 34 22 22M19 53Q17 40 24 29", LIT, 3) +
      shape(
        "M16 15Q17 9 23 9.500Q26 4 32 6Q38 2 43 5.500Q50 4 53 10Q60 12 59.500 18Q63 23 60 28Q57 30 55 26Q51 27 49.500 22.500Q45 23 43.500 18.500Q38 19 35.500 14.500Q30 17 27 14Q23 19 19 17.500Q16 18 16 15Z",
        FOAM,
        INK,
      ) +
      line("M24 12Q28 9.500 32 10M42 10Q48 10 50 14", "#bfe6f5", 2.2) +
      shape(
        "M3 55Q5 48 11 50Q15 45 21 49Q27 46 31 50.500Q37 47 42 51Q49 48 53 52Q59 50 61 54Q60 60 54 60H8Q3 60 3 55Z",
        FOAM,
        INK,
      ) +
      line("M10 55.500H20M28 56H38M46 56.500H53", "#bfe6f5", 2.2),
    scene: () =>
      lit("M52 14A9 9 0 1 1 51.900 14Z", 0.16) + dim("M0 46H64V64H0Z"),
  },
};
