import { line, rim, shape, star } from "./pen";

/**
 * The icons of titles with a design of their own: each a thing you can name
 * from its silhouette, in a 40 x 40 box. It stands at the title's left end,
 * and mirrored at the right. Drawn for the smallest place (titles/pen.ts): two or
 * three tones, light from the top left, no mark under 3.5 units.
 */

const dot = (x: number, y: number, r: number, fill: string, more = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;

/** A tower of the Spire split by a bolt. */
export const STORM_TOWER =
  shape(
    "M6 38 9.5 18H5.5V7h6.5v4h4.7V7h6.6v4H28V7h6.5v11h-4L34 38Z",
    "#4f74c9",
    rim(),
  ) +
  shape("M8.5 36 12 16H7.5V9h2.5v4h8v23Z", "#8fb4f5") +
  shape("M28 20h2l2 16h-6Z", "#33509b") +
  shape("M27.5 1 8.5 23h9l-5.5 16L34 15h-9.5L31.5 1Z", "#f4ffff", rim()) +
  shape("M28.5 4 21 17.5h7.5L16.5 32l4.5-11.5h-7Z", "#6fdcff");
/** A jeweled crown between two wings. */
export const WINGED_CROWN = (() => {
  const wing =
    shape(
      "M15 31C7 32 1.5 28 .8 22l4 .5C2 18.500.8 13 2 7.5 6 12.5 11 14 15 17Z",
      "#ffffff",
      rim(),
    ) + shape("M5 22.5c3 1 6 1 9 0V29C10 29.5 6.5 27 5 22.5Z", "#e3c9ff");
  return (
    `${wing}<g transform="matrix(-1 0 0 1 40 0)">${wing}</g>` +
    shape(
      "M10 36 7.5 16.5 14.5 22 20 8l5.5 14 7-5.5L30 36Z",
      "#ff8fd6",
      rim(),
    ) +
    shape("M20 12 15.5 25 10.5 21l1 8H20Z", "#ffd3f0") +
    shape("M10.8 29.5h18.4l-.700 5H11.5Z", "#b83d90") +
    dot(20, 6, 4, "#fff1a8", rim()) +
    dot(20, 32, 2.6, "#ffffff")
  );
})();
/** A feather still burning, and a flame that fell from it. */
export const BURNING_FEATHER =
  shape(
    "M4 39C6 33 5 29 5 25l3 1.5C6.5 21 7.5 16 10.5 12l2 3C15 7 24 1.5 36 1.5c-2.5 3.5-2.5 6-1 9.5-4 0-6 1.5-6 5-4-.5-6 1.5-6 5.5-5-1-8 1-9 5-1.5 4-4 8-10 12.5Z",
    "#ff7d33",
    rim(),
  ) +
  shape(
    "M14 21C16.5 12.5 22 7 31 4.5 29 8 26 10.5 22 13.5c-3.5 2.5-6 4.5-8 7.5Z",
    "#ffdb7d",
  ) +
  line("M5.5 36.5C8 29.5 12 22 18 16.5", "#9c3410", 2.6) +
  shape(
    "M31 19.5c-.5 4 6.5 6 6.5 12 0 4-3 7-7 7s-7-3-7-6.5c0-3 1.5-4.5 2-7.5 1.500.5 2 1.5 2.5 2.5 1.5-2 2.5-4 3-7.5Z",
    "#ff9a3c",
    rim(),
  ) +
  shape(
    "M31 27.5c.5 3 3 3.5 3 6a3.5 3.5 0 0 1-7 0c0-2.5 3.5-3 4-6Z",
    "#ffe48f",
  );
/** A fish leaping out of the water. */
export const LEAPING_FISH =
  shape("M12 12.5 12.5 1.5 25 6Z", "#17977f", rim()) +
  shape("M10 22.500.8 27l6 3.5-.5 8L16 29Z", "#17977f", rim()) +
  shape(
    "M37.5 9C25 2 9 8 7 23c-.3 2.5-.2 4 .3 6C20 31.5 34.5 25 37.5 9Z",
    "#3fd0b1",
    rim(),
  ) +
  shape(
    "M35.5 11.5C31.5 22.5 20 28.5 9 27.3 13 19.5 22 17.5 28 17c3-1 5.5-3 7.5-5.5Z",
    "#eafff6",
  ) +
  shape("M14 13.5c3.5-4 9-6 14-5.3-5 .8-10 3-14 5.3Z", "#b9ffe9") +
  dot(27.5, 12, 3, "#0d0d0f") +
  dot(26.7, 11, 1.2, "#ffffff") +
  dot(27, 33.5, 3.8, "#a8f2ff", rim()) +
  dot(35.5, 27, 3, "#a8f2ff", rim());
/** A crescent holding a star, over a cloud. */
export const MOON_AND_STAR =
  shape(
    "M25 2A17.5 17.5 0 1 0 31 35.5 C24 31 20 26 19.5 18 19 11 21 6 25 2Z",
    "#a9c3f7",
    rim(),
  ) +
  shape("M18 5.5A15 15 0 0 0 9.5 29.5C6 20 9 10.5 18 5.5Z", "#ffffff") +
  shape(star(29.5, 13.5, 9, 0.5), "#ffe98a", rim()) +
  shape(
    "M14 38.5a5.2 5.2 0 0 1 0-10.4 7.2 7.2 0 0 1 13.5-2 5.7 5.7 0 0 1 8 4.6 4 4 0 0 1-1 7.8Z",
    "#f4f8ff",
    rim(),
  ) +
  shape("M12 36.5c6 1 17 1 24-1.5-.5 1.5-1.5 1.8-2.5 1.8H14Z", "#b5c8ee");
/** One snowy peak with the sun behind it. */
export const LONE_PEAK =
  dot(10.5, 12.5, 8, "#ffd873", rim()) +
  shape("M1 37.5 13 18.5l4.5 4L24.5 2.5 39 37.5Z", "#b98553", rim()) +
  shape("M24.5 2.5 38.7 37.1H26.3L24 23Z", "#74502f") +
  shape("M24.5 2.5 32 20.5l-4.5-2-3.5 5.5-3-5.5-3.5 3Z", "#ffffff", rim()) +
  shape("M25.5 7.5 30 17.8l-2.8-1Z", "#bcd2ee");
