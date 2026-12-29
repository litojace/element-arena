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
/** A round, plump meditation cushion, pleated down its side. */
export const cushion = (x: number, y: number) =>
  at(
    x,
    y,
    0,
    `${solid("M-30 -6Q-37 3 -31 11Q-20 18 0 18Q20 18 31 11Q37 3 30 -6Z", "#ff8db8")}${line("M-25 1Q-29 7 -25 13M-15 3Q-18 10 -15 16M-5 4Q-6 11 -5 17M5 4Q6 11 5 17M15 3Q18 10 15 16M25 1Q29 7 25 13", "#c9507f", 1.8)}<ellipse cy="-6" rx="31" ry="9.6" fill="#ffc0d8"/>${line("M-4 -6L-17 -8.6M4 -6L17 -8.6M-3 -4L-10 -0.4M3 -4L10 -0.4", "#e07ba3", 1.6)}<ellipse cy="-5.4" rx="3.6" ry="2.2" fill="#ffd34d"/>`,
  );
/** A flower on its stem. */
export const flower = (x: number, y: number, turn = 0) =>
  at(
    x,
    y,
    turn,
    `${line("M0 6V44", "#3f8a3a", 4)}${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-8" rx="6" ry="7.4" fill="#ffb3d1" transform="rotate(${a})"/>`).join("")}<circle r="4.6" fill="#ffd34d"/>`,
  );
/** A snowflake with six arms. */
export const snowflake = (x: number, y: number) => {
  const arms = [0, 60, 120, 180, 240, 300]
    .map(
      (a) =>
        `<path d="M0 0V-13.5M0 -8.5L-4 -12M0 -8.5L4 -12" transform="rotate(${a})"/>`,
    )
    .join("");
  const pass = (colour: string, width: number) =>
    `<g fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round">${arms}</g>`;
  return at(x, y, 0, pass("#1d5f8f", 5.6) + pass("#ffffff", 2.6));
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
    `${solid("M-20 0Q-24 -9 -17 -9Q-8 -5 2 -6L14 -6Q22 6 12 13Q0 18 -11 13Q-19 9 -20 0Z", "#ffd84a")}<circle cx="8" cy="-13" r="10.5" fill="#ffe27a"/>${solid("M17 -14Q26 -14 25 -10Q21 -7 16 -9Z", "#ff9a3d")}<circle cx="11" cy="-15.5" r="2" fill="#1b1636" stroke="none"/>${solid("M-13 1Q-4 -6 5 1Q3 10 -6 9Q-12 7 -13 1Z", "#ffb92e")}${line("M-7 4Q-3 6 0 4", "#a86a10", 1.8)}`,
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
/** A ringed tail curled round in front, its tip up at the left. */
export const huggedTail = (rings: string, coat: string, edge: string) => {
  const d =
    "M120 160Q150 153 139 141Q128 131 98 137Q62 144 50 128Q43 117 48 107";
  return `${line(d, edge, 20)}${line(d, coat, 15.5)}<path d="${d}" fill="none" stroke="${rings}" stroke-width="15.5" stroke-linecap="butt" stroke-dasharray="8 8"/>`;
};
/** A crook with its lantern lit, the hand's place on it at (x, y). */
export const lanternStaff = (
  x: number,
  y: number,
  glow: string,
  wood: string,
) => {
  const crook = "M0 34V-32Q0 -46 11 -46Q21 -46 21 -36";
  return at(
    x,
    y,
    0,
    `${line(crook, wood, 5.6)}${line(crook, "#8d74c9", 2)}<circle cx="21" cy="-21" r="15" fill="${glow}" stroke="none" opacity=".35"/>${solid("M13 -32H29L27 -11H15Z", "#171126")}<ellipse cx="21" cy="-21.5" rx="4.6" ry="7.6" fill="${glow}" stroke="none"/><ellipse cx="21" cy="-19.5" rx="1.9" ry="3.4" fill="#eafff8" stroke="none"/>${line("M12 -33H30M14 -10H28M21 -33V-37", wood, 3.6)}`,
  );
};
/** Three little sparks of static. */
export const sparks = (x: number, y: number, turn = 0) =>
  at(
    x,
    y,
    turn,
    line("M-7 -4L-13 -9M0 -8V-16M7 -4L13 -9", "#0f5c86", 6) +
      line("M-7 -4L-13 -9M0 -8V-16M7 -4L13 -9", "#ffffff", 3),
  );
/** A drop of melt on a brow. */
export const meltDrop = (x: number, y: number) =>
  at(
    x,
    y,
    0,
    `${solid("M0 -9Q9 4 3.6 9.4Q-3 11.6 -5.6 5Q-5.8 -1 0 -9Z", "#d8f6ff")}${line("M-2.4 4.4Q-2.2 7 0.6 7.4", "#ffffff", 1.8)}`,
  );
/** A wide awake eye as the champions have theirs, dark and glossy. */
export const openEye = (x: number, y: number, w: number, ring: string) => {
  const oval = (dx: number, dy: number, rx: number, ry: number, c: string) =>
    `<ellipse cx="${dx * w}" cy="${dy * w}" rx="${rx * w}" ry="${ry * w}" fill="${c}" stroke="none"/>`;
  return at(
    x,
    y,
    0,
    `${oval(0, 0, 1, 1.14, "#1b1636")}${oval(0, 0.34, 0.74, 0.6, ring)}${oval(0, 0.25, 0.42, 0.46, "#1b1636")}${oval(-0.28, -0.42, 0.42, 0.4, "#ffffff")}${oval(0.38, 0.36, 0.2, 0.19, "#ffffff")}`,
  );
};
/** A third eye on the brow, in its own lids. */
export const thirdEye = (x: number, y: number) =>
  at(x, y, 0, solid("M-15 0Q0 -17 15 0Q0 15 -15 0Z", "#fff6fd")) +
  openEye(x, y - 0.4, 7.2, "#7cf6ff");
