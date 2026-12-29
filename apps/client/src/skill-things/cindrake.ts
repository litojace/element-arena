/** Cindrake's skills as things: fire, and the crust and lava it leaves. */
import {
  INK,
  at,
  dim,
  flame,
  footShadow,
  ink,
  line,
  lit,
  shape,
  streak,
  type Thing,
} from "./kit";

const CRUST = "#5b3a3a";
const CRUST_LIT = "#93665c";
const LAVA = "#ff7a1f";
const HOT = "#ffd65b";

export const CINDRAKE: Record<string, Thing> = {
  // A coal that snaps in two, the fire in it let out.
  "Cinder Snap": {
    el: "fire",
    draw: () =>
      shape(
        "M32 3Q36 9 35 14Q42 11 44 6Q48 13 45 20Q52 19 57 15Q56 24 50 28Q56 31 61 31Q56 39 48 39Q51 45 55 48Q46 51 40 46Q39 54 33 61Q26 54 26 46Q20 52 10 49Q14 45 16 39Q8 39 3 32Q9 32 14 28Q8 24 7 15Q13 20 19 20Q16 13 20 6Q23 12 29 14Q28 9 32 3Z",
        "#ff5a24",
        INK,
      ) +
      shape(
        "M32 14Q35 20 34 22Q39 20 42 17Q42 23 40 27Q46 26 50 29Q46 34 41 35Q44 39 45 43Q39 43 36 39Q36 46 32 51Q28 46 28 39Q24 43 18 43Q21 39 22 35Q17 34 13 29Q18 27 24 27Q21 22 22 17Q26 20 30 22Q29 19 32 14Z",
        "#ffab2e",
      ) +
      shape("M32 23L35 29L41 32L35 35L32 41L29 35L23 32L29 29Z", "#fff6cf") +
      at(
        18,
        32,
        -8,
        1,
        shape(
          "M4 -11L-5 -12L-12 -5L-13 4L-7 11L3 12L-1 6L4 1L0 -5Z",
          CRUST,
          INK,
        ) +
          shape("M4 -11L-5 -12L-12 -5L-13 1L-4 -4Z", CRUST_LIT) +
          line("M-.5 -5L3 1L-2 6.500", LAVA, 2.6),
      ) +
      at(
        46,
        32,
        172,
        1,
        shape(
          "M4 -11L-5 -12L-12 -5L-13 4L-7 11L3 12L-1 6L4 1L0 -5Z",
          CRUST,
          INK,
        ) +
          shape("M-13 4L-7 11L3 12L1 8.500L-6 5Z", CRUST_LIT) +
          line("M-.5 -5L3 1L-2 6.500", LAVA, 2.6),
      ),
    scene: () => streak("M6 6L12 12M58 6L52 12M6 58L12 52M58 58L52 52", 2.4),
  },
  // The flame of its crest, thrown forward: one breath, torn at the far edge.
  "Crest Flare": {
    el: "fire",
    draw: () =>
      shape(
        "M6 50Q4 45 9 42Q19 36 25 24Q29 14 40 5Q38 13 41 15Q47 13 54 14Q48 19 49 23Q54 25 61 31Q53 31 50 34Q52 40 51 48Q46 43 42 44Q40 51 34 57Q34 50 30 49Q20 56 12 55Q7 54 6 50Z",
        "#ff5a24",
        INK,
      ) +
      shape(
        "M9 50Q9 46 14 44Q25 37 31 25Q33 20 37 16Q37 21 41 21Q43 21 45 20Q42 26 44 28Q47 30 51 31Q45 32 44 36Q45 39 45 41Q39 38 36 41Q34 44 33 47Q29 43 24 47Q16 52 11 52Q9 52 9 50Z",
        "#ffab2e",
      ) +
      shape(
        "M12 49.500Q13 47 18 45Q28 38 34 29Q34 32 37 32Q34 35 30 39Q21 48 14 50.500Q12 51 12 49.500Z",
        "#fff1b8",
      ) +
      `<circle cx="52" cy="53" r="2.400" fill="${HOT}" ${ink(1.8)}/><circle cx="24" cy="12" r="2.200" fill="${HOT}" ${ink(1.8)}/>`,
    scene: () =>
      dim("M0 50L18 40L30 48L46 38L64 48V64H0Z") +
      dim("M0 58Q30 50 64 57V64H0Z"),
  },
  // Where it lands the floor gives way: crust bent up round a splash of lava.
  "Magma Leap": {
    el: "fire",
    draw: () =>
      footShadow(32, 56, 28, 4) +
      shape(
        "M4 41L9 27L20 35L24 47L12 52ZM60 41L55 27L44 35L40 47L52 52Z",
        CRUST,
        INK,
      ) +
      shape(
        "M9 27L20 35L16 39L6.500 37ZM55 27L44 35L48 39L57.500 37Z",
        CRUST_LIT,
      ) +
      `<ellipse cx="32" cy="46" rx="21" ry="8" fill="${LAVA}" ${INK}/>` +
      // Lava thrown up in round-headed ropes, not in tongues of fire.
      shape(
        "M16 47Q23 41 21 31Q14 30 14 24Q15 18 21 19Q27 20 27 28L28 36Q30 30 27 21Q22 17 24 10Q28 3 35 6Q41 10 38 17Q35 24 36 35Q38 32 38 29Q38 22 44 21Q50 22 50 27Q49 32 43 33Q41 41 48 47Q41 52 32 52Q23 52 16 47Z",
        LAVA,
        INK,
      ) +
      shape(
        "M22 47Q27 42 26 36Q30 40 31 33Q32 24 29.500 19.500Q34 22 33.500 28Q32.500 38 36 38Q38 38 39.500 35Q38 43 42 47Q37 49.500 32 49.500Q26 49.500 22 47Z",
        HOT,
      ) +
      line("M28 12Q29 9 32 9M18 24Q18.500 22 20.500 22", "#fff1b8", 2.6) +
      `<circle cx="10" cy="15" r="3.200" fill="${LAVA}" ${ink(2)}/><circle cx="51" cy="12" r="3.600" fill="${LAVA}" ${ink(2)}/><circle cx="50.300" cy="11.200" r="1.300" fill="${HOT}"/>` +
      shape(
        "M4 50L16 46L24 51L22 59L9 57ZM60 50L48 46L40 51L42 59L55 57ZM22 53L32 50L42 53L40 61H24Z",
        CRUST,
        INK,
      ) +
      shape(
        "M4 50L16 46L24 51L13 53.500ZM60 50L48 46L40 51L51 53.500ZM22 53L32 50L42 53L32 55.500Z",
        CRUST_LIT,
      ),
    scene: () =>
      dim("M2 46L20 12H30L34 18L38 12H44L62 46Z", 0.22) + dim("M0 45H64V64H0Z"),
  },
  // The floor in plates, fire in the gaps.
  "Heat Cracks": {
    el: "fire",
    draw: () =>
      `<ellipse cx="32" cy="40" rx="29" ry="20" fill="${LAVA}" ${INK}/><ellipse cx="32" cy="40" rx="19" ry="12" fill="${HOT}"/>` +
      shape(
        "M6 36Q9 27 18 23L25 32L16 38ZM22 21.500Q32 18 42 21.500L38 31L28 31ZM46 23Q55 27 58 36L47 38L41 32ZM6 41L16 42.500L20 51L15 54.500Q7 50 6 41ZM58 41L48 42.500L43 51L48 54.500Q57 50 58 41ZM24 53L39 53L42 56.500Q32 60 21 56.500ZM27 35H38L43 41L37 49H26L20 42Z",
        CRUST,
        ink(1.6),
      ) +
      shape(
        "M6 36Q9 27 18 23L20 26Q13 29.500 10 37ZM22 21.500Q32 18 42 21.500L41 24Q32 21.500 23.500 24ZM46 23Q55 27 58 36L54 36.700Q52 30 44.500 27ZM27 35H38L40 37.500H27.500L22 43.500L20 42ZM6 41L16 42.500L17 45L7 44ZM58 41L48 42.500L47 45L57 44Z",
        CRUST_LIT,
      ) +
      flame(19, 33, -8, 0.62) +
      flame(45, 33, 8, 0.62) +
      flame(32, 53, 0, 0.5),
    scene: () => lit("M0 24H64V26H0Z", 0.2) + dim("M0 26H64V64H0Z"),
  },
  // A pillar of fire standing in the sun it carves in the floor.
  "Sunfire Pillar": {
    el: "fire",
    draw: () =>
      shape(
        "M32 41L36 45L44 42L45 46.500L55 46L52 50L61 52L52 54L55 58L45 57.500L44 62L36 59L32 63L28 59L20 62L19 57.500L9 58L12 54L3 52L12 50L9 46L19 46.500L20 42L28 45Z",
        "#e0a02c",
        INK,
      ) +
      `<ellipse cx="32" cy="52" rx="17" ry="5.600" fill="${HOT}"/>` +
      shape(
        "M20 52Q23 40 20 30Q17 18 21 4Q26 7 29 3Q32 0 35 3Q38 7 43 4Q47 18 44 30Q41 40 44 52Q38 56 32 56Q26 56 20 52Z",
        "#ffab2e",
        INK,
      ) +
      shape(
        "M27 52Q29 40 27 28Q26 16 28 8Q32 5 36 8Q38 16 37 28Q35 40 37 52Q32 54.500 27 52Z",
        "#fff1b8",
      ) +
      // The drake of fire that winds up it.
      line(
        "M45 45Q34 50 20 42M20 42Q15 36 24 33M44 27Q34 32 21 25M21 25Q15 19 25 15",
        "#0d0d0f",
        9.4,
      ) +
      line("M45 45Q34 50 20 42M44 27Q34 32 21 25", "#ff5a24", 5) +
      line("M20 42Q15 36 24 33M21 25Q15 19 25 15", "#c93a14", 5) +
      shape(
        "M40 23Q42 14 50 14Q58 15 60 21Q61 26 55 27Q50 33 43 31Q39 28 40 23Z",
        "#ff5a24",
        INK,
      ) +
      shape("M44 16L40 8L48 13.500ZM50 14L51 6L55 15Z", "#ffd65b", ink(1.8)) +
      `<ellipse cx="51.500" cy="20.500" rx="2" ry="2.500" fill="#17132b"/><circle cx="52.200" cy="19.700" r=".8" fill="#fff"/>` +
      line("M55 24Q53 25.500 50.500 25", "#7a1f10", 1.6),
    scene: () => lit("M14 0H50L46 50H18Z", 0.14) + dim("M0 48H64V64H0Z"),
  },
};
