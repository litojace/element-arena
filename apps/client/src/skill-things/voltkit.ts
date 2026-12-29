/** Voltkit's skills, each the thing its fight draws (skill-fx/voltkit). */
import { INK, at, bolt, footShadow, ink, line, shape, type Thing } from "./kit";

const ARC = "#8fe4ff";
const rain = (xs: number[], y: number) =>
  xs
    .map((x) => line(`M${x} ${y}l-5 14`, "#a9a4ff", 1.2, 'opacity=".45"'))
    .join("");

export const VOLTKIT: Record<string, Thing> = {
  // A cut bolt flicked off the tail, its streak behind it.
  "Spark Dart": {
    el: "electric",
    draw: () =>
      shape("M7 57L25 24L41 39Z", "#f59a1f", INK) +
      shape("M10 54L27 30L36 38.500Z", "#fff0b0") +
      shape("M3 40L18 23L22 29Z", "#f59a1f", ink(1.8)) +
      shape("M24 61L36 45L42 48Z", "#f59a1f", ink(1.8)) +
      bolt(40, 24, 208, 1, "right"),
    scene: () =>
      `<g fill="none" stroke="#8f86ff" stroke-linecap="round" opacity=".55"><path d="M2 22L20 4" stroke-width="2"/><path d="M42 62L62 42" stroke-width="2"/><path d="M50 64L64 50" stroke-width="1.3"/><path d="M0 14L10 4" stroke-width="1.3"/></g>`,
  },
  // A barbed javelin of lightning, one blue arc wound round its shaft.
  "Static Lance": {
    el: "electric",
    draw: () => {
      const wound = (d: string) => line(d, "#0d0d0f", 5.4) + line(d, ARC, 2.8);
      return at(
        56.5,
        7.5,
        -45,
        1,
        wound("M-51 9.500C-45 9.500 -45 -9.500 -39 -9.500") +
          shape(
            "M0 0L-25 -13L-19 -5L-44 -5L-70 -1.500V1.500L-44 5L-19 5L-25 13Z",
            "#ffc52e",
            INK,
          ) +
          shape(
            "M0 0L-25 13L-19 5L-44 5L-70 1.500V.5L-44 1.500L-14 2Z",
            "#ee8a1c",
          ) +
          line("M-10 -1L-60 -.4", "#fff8dc", 3) +
          line("M-6 -1.500L-19 -8", "#fff0b0", 1.8) +
          wound(
            "M-62 -7C-56 -9.500 -57 9.500 -51 9.500M-39 -9.500C-33 -9.500 -34 10 -27 10",
          ),
      );
    },
    scene: () =>
      `<path d="M0 46L12 40L22 44L34 36L46 41L64 33V64H0Z" fill="#15123a"/><path d="M0 46L12 40L22 44L34 36L46 41L64 33" fill="none" stroke="#5a50b8" stroke-width="1.4"/><path d="M44 52L64 46M0 58L20 53" stroke="#5a50b8" stroke-width="1.2" opacity=".6"/><circle cx="54" cy="9" r="15" fill="#ffd84a" opacity=".22"/>`,
  },
  // The copper rod on its three legs, ringed with china, its line caught.
  "Lightning Rod": {
    el: "electric",
    draw: () => {
      const ring = (y: number) =>
        `<ellipse cx="39" cy="${y}" rx="8" ry="3.100" fill="#f4f7fb" ${ink(2)}/><path d="M39 ${y + 2.1}Q44.500 ${y + 1.9} 46 ${y}Q43 ${y + 0.4} 39 ${y + 0.4}Z" fill="#9db0ca"/>`;
      return (
        footShadow(39, 57, 19) +
        line("M39 47V52", "#0d0d0f", 8) +
        line("M39 47V52", "#82401f", 3.6) +
        line("M39 45L24 56M39 45L54 56", "#0d0d0f", 8.4) +
        line("M39 45L24 56", "#f6bd85", 4) +
        line("M39 45L54 56", "#cf7a3e", 4) +
        line("M39 46V16", "#0d0d0f", 10) +
        line("M39 46V16", "#cf7a3e", 5.4) +
        line("M37.500 45V17", "#f6bd85", 1.8) +
        ring(41.5) +
        ring(32) +
        ring(22.5) +
        shape("M34 16L22 27L20 18L3 34L15 12L19 19L31 8Z", "#ffc52e", INK) +
        shape(
          "M31 13L21 22.500L19 15L11 26L15.500 17L18.500 22L30 11Z",
          "#fff8dc",
        ) +
        `<circle cx="39" cy="12" r="7.600" fill="#cf7a3e" ${INK}/><path d="M45 9A7 7 0 0 1 34 17A9 9 0 0 0 45 9Z" fill="#82401f"/><circle cx="36.800" cy="9.600" r="2.400" fill="#ffe9cf"/>` +
        line("M50 5L54 1.500M52 12H58M49 19L54 23", ARC, 2.4)
      );
    },
    scene: () =>
      `<path d="M0 12Q10 4 22 8Q34 0 46 6Q58 2 64 8V0H0Z" fill="#2f2b63"/>${rain([10, 24, 56], 26)}<path d="M0 54Q32 44 64 54V64H0Z" fill="#1b1744"/><path d="M0 54Q32 44 64 54" fill="none" stroke="#6a5fd0" stroke-width="1.400"/>`,
  },
  // Voltkit in the air on its spread cape of skin, static dropping off it.
  "Static Glide": {
    el: "electric",
    draw: () =>
      // Tail and its orb, membranes, feet, body, arms, scarf, head: far to near.
      line("M34 47Q41 57 50 50", "#0d0d0f", 9.4) +
      line("M34 47Q41 57 50 50", "#ffcf4f", 5.4) +
      line("M40 50.500L38.500 54.500M45 51L46 55", "#a87a2c", 2) +
      `<circle cx="53.500" cy="46" r="4.600" fill="#5fe0f2" ${ink(2)}/><circle cx="52.300" cy="44.800" r="1.500" fill="#fff"/>` +
      shape(
        "M28 32Q14 27 3.500 32Q5 37 10 38Q11 44 17 44Q20 49 27 50L32 44L37 50Q44 49 47 44Q53 44 54 38Q59 37 60.500 32Q50 27 36 32Z",
        "#fff0c4",
        INK,
      ) +
      shape(
        "M3.500 32Q5 37 10 38Q11 44 17 44Q20 49 27 50L28 47Q21.500 46 20 41.500Q14.500 41.500 14 36Q9 35.500 7.500 31.500ZM60.500 32Q59 37 54 38Q53 44 47 44Q44 49 37 50L36 47Q42.500 46 44 41.500Q49.500 41.500 50 36Q55 35.500 56.500 31.500Z",
        "#39b3cc",
      ) +
      line(
        "M23 36H17L14 33.500M41 36H47L50 33.500M24 41H21M40 41H43",
        "#39b3cc",
        1.6,
      ) +
      shape(
        "M26 34Q32 31 38 34Q40.500 42 37 48.500Q32 51.500 27 48.500Q23.500 42 26 34Z",
        "#ffcf4f",
        ink(2),
      ) +
      shape(
        "M28.500 36Q32 34 35.500 36Q37 43 34.500 47Q32 48.500 29.500 47Q27 43 28.500 36Z",
        "#fff4d2",
      ) +
      `<ellipse cx="27" cy="50.500" rx="3.400" ry="2.600" fill="#ffcf4f" ${ink(1.8)}/><ellipse cx="37" cy="50.500" rx="3.400" ry="2.600" fill="#eeb032" ${ink(1.8)}/><circle cx="5" cy="31.500" r="3" fill="#ffcf4f" ${ink(1.8)}/><circle cx="59" cy="31.500" r="3" fill="#eeb032" ${ink(1.8)}/>` +
      shape("M25 32H39L36 35.500L32 40.500L28 35.500Z", "#2b93b5", ink(1.8)) +
      `<circle cx="17" cy="11.500" r="7.600" fill="#ffcf4f" ${INK}/><circle cx="17.500" cy="12" r="4.400" fill="#a6f2f7"/><circle cx="47" cy="11.500" r="7.600" fill="#ffcf4f" ${INK}/><circle cx="46.500" cy="12" r="4.400" fill="#a6f2f7"/>` +
      shape(
        "M32 8Q48 8 48 21Q48 34 32 34Q16 34 16 21Q16 8 32 8Z",
        "#ffcf4f",
        INK,
      ) +
      shape(
        "M46.700 21Q46.700 32.700 32 32.700Q25 32.700 21 30.500Q41 31 44 14Q46.700 16.500 46.700 21Z",
        "#eeb032",
      ) +
      shape(
        "M19.500 28Q25 23 32 25.500Q39 23 44.500 28Q40 32.700 32 32.700Q24 32.700 19.500 28Z",
        "#fff8e2",
      ) +
      shape(
        "M16.700 18.500Q18.500 11 25 9.500Q32 7.500 39 9.500Q45.500 11 47.300 18.500Q32 11 16.700 18.500Z",
        "#2b7f9e",
      ) +
      `<circle cx="26.300" cy="12.600" r="4.300" fill="#a87a2c" ${ink(1.6)}/><circle cx="26.300" cy="12.600" r="2.500" fill="#a6f2f7"/><circle cx="37.700" cy="12.600" r="4.300" fill="#a87a2c" ${ink(1.6)}/><circle cx="37.700" cy="12.600" r="2.500" fill="#a6f2f7"/>` +
      `<ellipse cx="25" cy="22.500" rx="3.300" ry="3.900" fill="#17132b"/><ellipse cx="39" cy="22.500" rx="3.300" ry="3.900" fill="#17132b"/><circle cx="26.100" cy="21" r="1.300" fill="#fff"/><circle cx="40.100" cy="21" r="1.300" fill="#fff"/><ellipse cx="20.500" cy="27.500" rx="2.200" ry="1.500" fill="#ff9d86"/><ellipse cx="43.500" cy="27.500" rx="2.200" ry="1.500" fill="#ff9d86"/><ellipse cx="32" cy="25.300" rx="2" ry="1.400" fill="#5b3a14"/>` +
      shape("M29.500 28H34.500Q34 31 32 31Q30 31 29.500 28Z", "#8e2f3f") +
      bolt(9, 50, 14, 0.2) +
      bolt(20, 56, -8, 0.2),
    scene: () =>
      `<circle cx="51" cy="10" r="8" fill="#e8e2ff" opacity=".85"/><circle cx="54.500" cy="8" r="7" fill="#2a2461"/><path d="M0 54Q6 47 14 50Q20 43 30 48Q40 42 48 49Q57 46 64 53V64H0Z" fill="#5f5f9a"/><path d="M0 59Q10 53 22 57Q34 51 46 57Q56 53 64 58V64H0Z" fill="#3c3a6c"/>`,
  },
  // The one thundercloud, and a bolt on its way down.
  Thunderstorm: {
    el: "electric",
    draw: () =>
      bolt(17, 45, 8, 0.52) +
      bolt(48, 44, -8, 0.52) +
      bolt(33, 40, 3, 0.95) +
      shape(
        "M10 34Q2 33 3 25Q4 18 12 18Q13 9 23 9Q29 2 38 6Q47 5 49 14Q60 13 61 24Q61 33 52 34Q46 38 40 34Q32 39 25 34.500Q17 38 10 34Z",
        "#5f5f9a",
        INK,
      ) +
      shape(
        "M4.500 27Q12 32 20 28Q29 33 38 27.500Q48 32 60 24.500Q60 32.500 51.500 32.700Q46 36.500 40 32.700Q32 37 25 33Q17 36.500 10.500 32.700Q5.500 32 4.500 27Z",
        "#3c3a6c",
      ) +
      line(
        "M7 22.500Q8.500 19.500 13.500 20Q15 11.500 23.500 12M28 10Q32 6.500 37.500 8.800M49.500 17Q55.500 16 58 20.500",
        "#b9bbe8",
        2.6,
      ) +
      line("M25 20Q28 16.500 32 19M40 19.500Q43 17 46 19.500", "#8386be", 2),
    scene: () =>
      `<path d="M0 56L64 56V64H0Z" fill="#15123a"/><ellipse cx="32" cy="58" rx="27" ry="4.600" fill="#ffd84a" opacity=".55"/><ellipse cx="32" cy="58" rx="15" ry="2.500" fill="#fff8dc"/>${rain([10, 25, 42, 58], 36)}`,
  },
};
