/** Auralynx's skills as things: her crystal, and the paw it grows on. */
import {
  INK,
  at,
  crystal,
  dim,
  footShadow,
  ink,
  line,
  lit,
  shape,
  streak,
  type Thing,
} from "./kit";

const FUR = "#8ea6f7";
const FUR_SHADE = "#5f78d6";
const PALE = "#f0f3ff";
/** The colours her crystal splits light into. */
const SPLIT = ["#ff9fc4", "#ffe08a", "#8df0d0"];

/** A splinter of crystal, flat, its light side up. */
const splinter = (x: number, y: number, turn: number, scale: number) =>
  at(
    x,
    y,
    turn,
    scale,
    shape("M0 -7L4 0L0 7L-4 0Z", "#a9c4ff", ink(1.8 / scale)) +
      shape("M0 -7L-4 0L0 1.500Z", "#fff"),
  );

/** A stone of crystal: its outline, its lit side and its shaded one. */
const facet = (edge: string, lit: string, shade: string) =>
  shape(edge, "#a9c4ff") +
  shape(lit, "#f8fbff") +
  shape(shade, "#6a83e0") +
  shape(edge, "none", INK);
/** A toe of the crystal paw, its claw out. */
const toe = facet(
  "M0 -15L3 -8L6 -1L4 6L0 8L-4 6L-6 -1L-3 -8Z",
  "M0 -15L-3 -8L-6 -1L-4 6L-.5 -2Z",
  "M0 -15L3 -8L6 -1L4 6L0 8L2 -2Z",
);

export const AURALYNX: Record<string, Thing> = {
  // Three points of crystal grown over her paw.
  "Prism Jab": {
    el: "aura",
    draw: () =>
      at(
        27,
        37,
        48,
        1,
        shape("M-9 0H9L8 26Q0 30 -8 26Z", FUR, INK) +
          shape("M3 4H7.700L6.800 25Q4 27 1 27.300Z", FUR_SHADE) +
          crystal(-9, -7, -14, 0.86, 28) +
          crystal(9, -7, 14, 0.86, 28) +
          crystal(0, -9, 0, 1, 34) +
          shape(
            "M0 -13Q14 -14 14 -2Q14 9 0 9Q-14 9 -14 -2Q-14 -14 0 -13Z",
            PALE,
            INK,
          ) +
          shape(
            "M12.700 -2Q12.700 7.700 0 7.700Q-6 7.700 -9 5.500Q8 6 10 -9Q12.700 -7 12.700 -2Z",
            "#c3cdf5",
          ) +
          line("M-4.500 -11V-5M4.500 -11V-5", "#0d0d0f", 2),
      ) +
      splinter(48, 40, 60, 0.7) +
      splinter(26, 12, 20, 0.7),
    scene: () => streak("M2 26L16 14M30 62L44 50M8 12L14 7", 2.4),
  },
  // One shard, flung, the light it splits behind it.
  "Prism Shot": {
    el: "aura",
    draw: () =>
      line("M8 44L24 32M12 52L30 38M20 57L34 45", "#0d0d0f", 7.4) +
      line("M8 44L24 32", SPLIT[0]!, 3.6) +
      line("M12 52L30 38", SPLIT[1]!, 3.6) +
      line("M20 57L34 45", SPLIT[2]!, 3.6) +
      at(
        41,
        25,
        52,
        1.12,
        shape("M0 -23L9 -5L5 15L0 20L-5 15L-9 -5Z", "#a9c4ff") +
          shape("M0 -23L-9 -5L-5 15L-1.500 -3Z", "#f8fbff") +
          shape("M0 -23L9 -5L5 15L0 20L3.500 -3Z", "#6a83e0") +
          shape("M-9 -5L-1.500 -3L-5 15Z", "#d4e2ff") +
          shape("M0 -23L9 -5L5 15L0 20L-5 15L-9 -5Z", "none", ink(2.2)),
      ),
    scene: () => lit("M64 0L0 52V64H10L64 14Z", 0.12),
  },
  // A lynx's paw of crystal, slapped down, the floor cracking out from it.
  "Shatter Paw": {
    el: "aura",
    draw: () =>
      `<ellipse cx="32" cy="37" rx="29" ry="24" fill="#4c56b8" ${INK}/>` +
      shape("M4 33Q8 14 32 13Q56 14 60 33Q52 19 32 19Q12 19 4 33Z", "#7f8de6") +
      line(
        "M20 40L13 43L9 50M44 40L51 43L55 50M28 52L25 57L27 60.500M39 52L42 58M13 25L8 23M51 25L56 23",
        "#0d0d0f",
        2.4,
      ) +
      // Pad and toes, close as a lynx holds them.
      facet(
        "M32 32Q38 32 42 38Q48 42 45 48Q41 53 35 50.500H29Q23 53 19 48Q16 42 22 38Q26 32 32 32Z",
        "M32 32Q26 32 22 38Q16 42 19 48L27 42L32 35Z",
        "M45 48Q41 53 35 50.500H29L37 43L43 40Q48 43 45 48Z",
      ) +
      at(17, 30, -24, 0.9, toe) +
      at(26.5, 21.5, -8, 1, toe) +
      at(37.5, 21.5, 8, 1, toe) +
      at(47, 30, 24, 0.9, toe) +
      splinter(8, 12, -30, 0.7) +
      splinter(56, 12, 30, 0.7),
    scene: () =>
      streak("M32 2V6M4 8L8 12M60 8L56 12M2 58L6 55M62 58L58 55", 2.4),
  },
  // Six crystals round her feet, turning a shot away.
  "Facet Guard": {
    el: "aura",
    draw: () =>
      footShadow(32, 52, 28, 8) +
      crystal(32, 36, 0, 0.8, 32) +
      crystal(17, 40, -5, 0.86, 34) +
      crystal(47, 40, 5, 0.86, 34) +
      `<ellipse cx="32" cy="46" rx="24" ry="8.500" fill="none" ${ink(6)}/><ellipse cx="32" cy="46" rx="24" ry="8.500" fill="none" stroke="#8df0ff" stroke-width="2.600"/>` +
      crystal(9.5, 52, -8, 0.96, 34) +
      crystal(54.5, 52, 8, 0.96, 34) +
      crystal(32, 60, 0, 1.12, 38),
    scene: () =>
      lit("M32 2A26 26 0 0 1 58 28V40H6V28A26 26 0 0 1 32 2Z", 0.1) +
      dim("M0 42H64V64H0Z"),
  },
  // A ring of crystal shut over whoever is in it, glass between its points.
  "Crystal Cage": {
    el: "aura",
    draw: () =>
      footShadow(32, 55, 29, 6) +
      shape(
        "M7 53L12 22L32 5L52 22L57 53Q44 60 32 60Q20 60 7 53Z",
        "#5564c4",
        INK,
      ) +
      // Panes of glass, and whoever is behind them.
      shape("M12 51L17 25L32 12.500V56Q21 56 12 51Z", "#b9ccff") +
      shape("M52 51L47 25L32 12.500V56Q43 56 52 51Z", "#8fa6ff") +
      shape(
        "M22 48Q20 34 32 33Q44 34 42 48Q37 52 32 52Q27 52 22 48Z",
        "#3a3f86",
      ) +
      `<circle cx="28" cy="41" r="2.200" fill="#fff"/><circle cx="36" cy="41" r="2.200" fill="#fff"/>` +
      line("M30 47Q32 45.300 34 47", "#fff", 1.6) +
      line("M18 43L23 26M22 45L25 35M44 30L46 40", "#fff", 2) +
      line("M32 12V31", "#0d0d0f", 5) +
      line("M32 12V31", "#e6eeff", 2) +
      crystal(8.5, 56, 12, 1, 44) +
      crystal(55.5, 56, -12, 1, 44) +
      crystal(20, 61, 5, 0.8, 18) +
      crystal(44, 61, -5, 0.8, 18) +
      crystal(32, 62, 0, 0.8, 15),
    scene: () =>
      lit("M2 46L9 14L15 46ZM49 46L56 18L62 46Z", 0.14) + dim("M0 45H64V64H0Z"),
  },
};
