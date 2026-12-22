/**
 * What a friend holds in its comic portrait (friend-faces.ts), as SVG in the
 * portrait's own units: the drawing after the champions' proportions
 * (creature-design.ts, PROPORTIONS). Pieces with no stroke of their own take
 * the champion's outline.
 */
import { fill, line } from "./portrait-strokes";

const at = (x: number, y: number, turn: number, art: string) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})">${art}</g>`;
const solid = (d: string, colour: string) =>
  `<path d="${d}" fill="${colour}"/>`;

/** A marshmallow toasted on a stick. */
export const marshmallow = (x: number, y: number, turn = 0) =>
  at(
    x,
    y,
    turn,
    `${line("M0 6V46", "#5a3a22", 4.4)}${solid("M-9 -8Q0 -12 9 -8L10 7Q0 11 -10 7Z", "#fff6e6")}${fill("M-8.4 -8Q0 -11.4 8.4 -8L8.8 -2Q4 0 0 -3Q-5 0 -8.8 -2Z", "#d99a55")}`,
  );
/** A seat cushion with a button. */
export const cushion = (x: number, y: number) =>
  at(
    x,
    y,
    0,
    `${solid("M-32 -11Q0 -17 32 -11Q37 0 32 11Q0 17 -32 11Q-37 0 -32 -11Z", "#ff9ec4")}${line("M-24 -6Q0 -10 24 -6", "#ffd9e8", 2.4)}<circle r="3.4" fill="#ffd34d"/>`,
  );
/** A flower on its stem. */
export const flower = (x: number, y: number, turn = 0) =>
  at(
    x,
    y,
    turn,
    `${line("M0 6V34", "#3f8a3a", 4)}${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-8" rx="6" ry="7.4" fill="#ffb3d1" transform="rotate(${a})"/>`).join("")}<circle r="4.6" fill="#ffd34d"/>`,
  );
/** A snowflake with six arms. */
export const snowflake = (x: number, y: number) => {
  const arms = [0, 60, 120, 180, 240, 300]
    .map(
      (a) =>
        `<path d="M0 0V-17M0 -11L-5 -15M0 -11L5 -15" transform="rotate(${a})"/>`,
    )
    .join("");
  const pass = (colour: string, width: number) =>
    `<g fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round">${arms}</g>`;
  return at(x, y, 12, pass("#1d5f8f", 6.4) + pass("#ffffff", 3));
};
/** A long tail feather. */
export const feather = (x: number, y: number, turn = 0) =>
  at(
    x,
    y,
    turn,
    `${solid("M0 26Q-13 8 -8 -10Q-5 -22 3 -27Q12 -12 9 4Q7 16 0 26Z", "#ff9a4d")}${fill("M0 -2Q-7 -8 -5 -14Q-2 -21 3 -25Q9 -14 8 -4Z", "#ffd9a8")}${line("M1 -18Q2 6 -1 36", "#ffffff", 2)}`,
  );
/** A little rubber duck. */
export const duck = (x: number, y: number) =>
  at(
    x,
    y,
    0,
    `${solid("M-20 0Q-24 -9 -17 -9Q-8 -5 2 -6L14 -6Q22 6 12 13Q0 18 -11 13Q-19 9 -20 0Z", "#ffd84a")}<circle cx="8" cy="-13" r="10.5" fill="#ffe27a"/>${solid("M17 -14Q26 -14 25 -10Q21 -7 16 -9Z", "#ff9a3d")}<circle cx="11" cy="-15.5" r="2" fill="#1b1636" stroke="none"/>${line("M-9 2Q-3 8 5 3", "#d99a1e", 2.2)}`,
  );
/** A mochi with a bite out of it, its filling showing. */
export const mochi = (x: number, y: number, turn = 0) =>
  at(
    x,
    y,
    turn,
    `${solid("M-16 7Q-18 -13 -3 -14Q-2 -8 4 -7.5Q5 -2 11 -1.5Q12 2 16 4Q17 8 15 10Q0 14 -15 10Z", "#ffffff")}${line("M-2 -11Q-1 -5.5 5 -5Q6 0.5 11.5 1", "#b8405f", 4)}${line("M-11.5 1Q-11.5 -6 -7.5 -8.5", "#ffd3e2", 2.6)}`,
  );
/** One big shiny leaf, held across. */
export const bigLeaf = (x: number, y: number) =>
  at(
    x,
    y,
    0,
    `${solid("M-46 2Q-22 -20 6 -17Q34 -14 47 0Q30 19 2 18Q-26 17 -46 2Z", "#8fdc5a")}${line("M-44 2Q0 -4 44 0M-20 0L-10 -11M2 -2L12 -13M22 -1L30 -9M-20 1L-8 12M2 -1L14 13M22 0L30 9", "#3f8a3a", 2)}${fill("M-28 -4Q-14 -13 -2 -13Q-14 -8 -24 -2Z", "#e9ffd0")}`,
  );
/** A sprout in its pot. */
export const sprout = (x: number, y: number) =>
  at(
    x,
    y,
    0,
    `${line("M0 -8V-22", "#3f8a3a", 4)}${solid("M0 -20Q-14 -33 -20 -24Q-14 -14 0 -20Z", "#8fdc5a")}${solid("M0 -21Q10 -36 19 -29Q14 -17 0 -21Z", "#b9ee7c")}${solid("M-12 -8H12L8.5 11H-8.5Z", "#d97a45")}${solid("M-14 -10H14V-4H-14Z", "#f09a62")}`,
  );
/** The end of a ringed tail, held in both arms. */
export const huggedTail = (rings: string, coat: string, edge: string) => {
  const d = "M172 164Q142 126 100 133Q60 139 30 166";
  return `${line(d, edge, 25)}${line(d, coat, 20)}<path d="${d}" fill="none" stroke="${rings}" stroke-width="20" stroke-linecap="butt" stroke-dasharray="9 9"/>`;
};
/** The tip of a wing raised to the beak: a secret. */
export const hush = (colour: string) =>
  solid(
    "M142 158Q152 126 122 113Q106 107 101 113Q103 119 111 122Q105 125 107 129Q114 130 118 134Q113 146 118 158Z",
    colour,
  );
/** Three little sparks of static. */
export const sparks = (x: number, y: number, turn = 0) =>
  at(
    x,
    y,
    turn,
    line("M-7 -4L-13 -9M0 -8V-16M7 -4L13 -9", "#0f5c86", 6) +
      line("M-7 -4L-13 -9M0 -8V-16M7 -4L13 -9", "#ffffff", 3),
  );
