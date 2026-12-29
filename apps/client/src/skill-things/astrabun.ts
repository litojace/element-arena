/** Astrabun's skills, each the thing its fight draws (skill-fx/astrabun). */
import { INK, at, footShadow, ink, line, puff, shape, type Thing } from "./kit";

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
const stars = (points: [number, number, number][]) =>
  points
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe3f6"/>`)
    .join("");
const FULL_MOON = "#ffe9a8";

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
      at(
        2.6,
        3.4,
        0,
        0.92,
        at(
          32,
          34,
          -14,
          1,
          shape(
            "M-27 3Q-25 25 0 25Q25 25 27 3Q19 14 0 14Q-19 14 -27 3Z",
            FULL_MOON,
            INK,
          ) +
            shape(
              "M-22 13Q-13 23.500 0 23.500Q21 23.500 26 6Q19 18.500 0 19Q-13 19 -22 13Z",
              "#e0a94e",
            ) +
            line("M-20 11Q-12 16.300 -3 16.600", "#fffbe6", 2) +
            `<circle cx="10" cy="19" r="1.700" fill="#c98d3c"/><circle cx="-6" cy="20.500" r="1.300" fill="#c98d3c"/>`,
        ) +
          // Far ear, tail, hind leg, body, near ear, head, fore paws.
          at(
            33,
            14,
            -62,
            1,
            `<ellipse rx="3.800" ry="10.500" fill="#a88fdb" ${ink(2)}/>`,
          ) +
          `<circle cx="17" cy="32" r="4" fill="#fffdff" ${ink(2)}/>` +
          shape(
            "M22 34Q16 41 10 41Q7.500 44.500 13 45Q22 45 29 38Z",
            "#cbb2f5",
            ink(2),
          ) +
          shape(
            "M19 31Q20 22 32 21Q42 21 42 28Q41 37 30 38Q20 39 19 31Z",
            "#cbb2f5",
            ink(2),
          ) +
          shape(
            "M21 33Q29 36 40.500 30Q38 36.500 30 36.800Q22.500 37.300 21 33Z",
            "#a88fdb",
          ) +
          line("M40 32L48 35", "#0d0d0f", 7) +
          line("M40 32L48 35", "#fffdff", 3.6) +
          at(
            36,
            9.5,
            -40,
            1,
            `<ellipse rx="4.200" ry="11" fill="#cbb2f5" ${ink(2)}/><ellipse cx=".4" cy="1" rx="2" ry="7" fill="#ffb0d8"/>`,
          ) +
          `<ellipse cx="44" cy="20.500" rx="11" ry="10" fill="#cbb2f5" ${INK}/>` +
          shape(
            "M34.500 25.500Q44 30.500 53.500 24Q50.500 29.300 44 29.300Q37.500 29.300 34.500 25.500Z",
            "#a88fdb",
          ) +
          `<ellipse cx="48" cy="20.500" rx="2.500" ry="3.300" fill="#2b1746"/><circle cx="48.900" cy="19.200" r="1.100" fill="#fff"/><ellipse cx="42.500" cy="24.500" rx="2.300" ry="1.500" fill="#ff8fc4"/>` +
          shape(
            "M42 11.500Q46.500 12 47 15.500Q44 15.500 42 11.500Z",
            "#ffdf7a",
          ),
      ),
    scene: () =>
      stars([
        [8, 12, 1.2],
        [18, 6, 0.9],
        [58, 40, 1.1],
        [54, 7, 1],
        [6, 30, 0.9],
      ]) +
      `<path d="M0 58Q16 53 32 57Q48 53 64 58V64H0Z" fill="#8d4f88"/><path d="M0 58Q16 53 32 57Q48 53 64 58" fill="none" stroke="#e7a5d6" stroke-width="1.300"/>`,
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
  // The rice cake, landed: a soft bun splatted flat, its strings still up.
  "Sticky Mochi": {
    el: "psychic",
    draw: () =>
      footShadow(32, 57, 29, 4) +
      shape(
        "M2.500 50Q2 44.500 9 44.500Q12 41 18 42H46Q52 41 55 44.500Q62 44.500 61.500 50Q61 55 54 54.500Q50 59.500 43 57Q36 61 30 57.500Q22 61 17.500 56.500Q10 58.500 8.500 54.500Q3 54.500 2.500 50Z",
        DOUGH_SHADE,
        INK,
      ) +
      shape(
        "M5 48.500Q6 46 11 46.300Q14 44 20 44H44Q50 44 53 46.300Q58 46 59 48.500Q52 50 46 49.500Q38 53 30 50Q20 52.500 15 49.500Q9 50.500 5 48.500Z",
        FLOUR,
      ) +
      shape(
        "M9 40Q7 19 32 18Q57 19 55 40Q54 48.500 32 48.500Q10 48.500 9 40Z",
        FLOUR,
        INK,
      ) +
      shape(
        "M46 21.500Q55 27 53.700 40Q52.500 47 32 47Q17 47 12 43.500Q36 45 43 37Q48 31 46 21.500Z",
        DOUGH_SHADE,
      ) +
      line("M15 31Q17 24 25 22.500", "#fff", 3.6) +
      // Strings of dough it still hangs from.
      shape(
        "M21 19.500Q24.500 15 23.500 3H28Q27.500 14 33 18.300ZM38 18.500Q42 14 42.500 7H46.500Q45.500 16 50 22.500Z",
        FLOUR,
        INK,
      ) +
      shape(
        "M22 21Q27 16 26 5Q27 15 33.500 20ZM39 20Q44 16 44.700 9Q44 18 49 24Z",
        FLOUR,
      ) +
      `<ellipse cx="25" cy="34" rx="2.300" ry="3" fill="#3c2350"/><ellipse cx="39" cy="34" rx="2.300" ry="3" fill="#3c2350"/><ellipse cx="19.500" cy="39" rx="3.200" ry="1.900" fill="#ff9fcd"/><ellipse cx="44.500" cy="39" rx="3.200" ry="1.900" fill="#ff9fcd"/>` +
      line("M29.500 37.500Q32 40.500 34.500 37.500", "#3c2350", 1.8),
    scene: () =>
      `<path d="M0 44H64V64H0Z" fill="#7b3f74"/><path d="M0 44H64" stroke="#d98cc6" stroke-width="1.400"/><path d="M10 44L0 56M54 44L64 56M32 44V64" stroke="#5a2b55" stroke-width="1.300"/>`,
  },
  // The moon itself, breaking the floor it lands on.
  "Full Moon": {
    el: "psychic",
    draw: () =>
      `<ellipse cx="32" cy="50" rx="27" ry="8" fill="#5a2f66" ${INK}/>` +
      `<circle cx="32" cy="27" r="23" fill="${FULL_MOON}" ${INK}/>` +
      shape(
        "M52.500 17.500A22 22 0 0 1 12.500 37Q25 46 39 39.500Q52 33 52.500 17.500Z",
        "#dfa550",
      ) +
      line("M14 21Q17.500 11.500 27 8.500", "#fffdf0", 3.2) +
      // Its rabbit, as the moon's own darker ground.
      shape(
        "M23 37Q20 29 27 26Q25 23 27 20L22 12Q23 8.500 26.500 10.500L30.500 17L31 8.500Q34 6.500 35.500 10L35 19Q40 21 38.500 26Q45 29 43 37Q33 42 23 37Z",
        "#c98d3c",
      ) +
      `<circle cx="17" cy="28" r="3" fill="#ecc475"/><circle cx="46.500" cy="16.500" r="2.400" fill="#ecc475"/><circle cx="47" cy="28" r="1.700" fill="#b97a30"/>` +
      // The floor breaking up in front of it, in stones of every size.
      shape(
        "M2 53L5 40L11 37L18 46L20 55L10 58ZM16 57L19 48L27 46L33 53L31 61L22 61ZM31 60L34 50L42 47L48 54L46 60L38 62ZM45 57L47 46L54 38L60 42L62 54L55 58Z",
        "#8d6a99",
        INK,
      ) +
      shape(
        "M5 40L11 37L18 46L12 48.500ZM19 48L27 46L33 53L25 53.500ZM34 50L42 47L48 54L40 54.500ZM47 46L54 38L60 42L54 48.500Z",
        "#cbaed3",
      ) +
      shape(
        "M12 48.500L18 46L20 55L13 57ZM25 53.500L33 53L31 61L26 60.500ZM40 54.500L48 54L46 60L41 61ZM54 48.500L60 42L62 54L56 57Z",
        "#644673",
      ),
    scene: () =>
      `<g stroke="#ffd3f1" stroke-width="2" stroke-linecap="round" opacity=".5"><path d="M6 2V14M14 0V7M50 0V7M58 2V14"/></g><path d="M0 52H64V64H0Z" fill="#4b2350"/><ellipse cx="32" cy="55" rx="31" ry="6" fill="none" stroke="#ffd3f1" stroke-width="2"/>`,
  },
};
