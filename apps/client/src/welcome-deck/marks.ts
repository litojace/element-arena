/**
 * The small cartoon signs of how a job is going (a drop of sweat, a sleeper's
 * bubble), drawn in the champion's own units on a figure that looks to the
 * right; one that looks left has them mirrored (figure.ts).
 */
const INK = "#33233f";
const PEN = `stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"`;

const OUT = `${PEN} stroke-width="2"`;

const DROP = "M0 -8C5 -1 6 2 6 5A6 6 0 0 1 -6 5C-6 2 -5 -1 0 -8Z";
const HEART =
  "M0 7C-9 1 -10 -4 -7 -7C-4 -9 -1 -8 0 -5C1 -8 4 -9 7 -7C10 -4 9 1 0 7Z";
const at = (x: number, y: number, size: number, drawn: string, turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${drawn}</g>`;

const drop = `<path d="${DROP}" fill="#8fdcff" ${OUT}/><path d="M-2.6 4.4A3 3 0 0 0 -0.6 7" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
const heart = `<path d="${HEART}" fill="#ff7fa6" ${OUT}/><path d="M-5 -4.4A2.4 2.4 0 0 1 -3 -5.8" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
const note = `<path d="M4 7V-10L13 -12V4" fill="none" ${PEN} stroke-width="2.6"/><ellipse cx="0.6" cy="7.4" rx="4" ry="3" fill="${INK}"/><ellipse cx="9.6" cy="4.4" rx="4" ry="3" fill="${INK}"/>`;

const MARKS = {
  /** Off the back of the brow. */
  sweat: at(43, 72, 1.15, drop, 24) + at(33, 90, 0.8, drop, 34),
  /** Out of the trumpet's bell. */
  notes: at(161, 24, 1.15, note, 8) + at(176, -4, 0.85, note, -10),
  /** Blown from a sleeper's nose. */
  bubble: `<circle cx="160" cy="98" r="14" fill="#c9f0ff" fill-opacity=".72" ${OUT}/><path d="M151 95A10 10 0 0 1 157 88.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  /** Beside the bell it has just struck. */
  ring: `<g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"><path d="M203 76Q208 85 205 95M210 70Q218 84 213 100"/></g>`,
  hearts: at(172, 88, 1.15, heart, 12) + at(163, 62, 0.8, heart, -10),
} as const;
export type MarkName = keyof typeof MARKS;

export const markSvg = (name: MarkName, facing: "left" | "right" | "down") =>
  facing === "left"
    ? `<g transform="translate(200 0) scale(-1 1)">${MARKS[name]}</g>`
    : MARKS[name];
