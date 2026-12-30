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
  /** A tangle of thoughts over the head. */
  tangle: `<path d="M170.2 -10.0Q172.8 -5.2 171.8 -2.6Q170.7 0.1 167.5 1.7Q164.2 3.4 160.1 3.4Q156.0 3.3 152.8 1.8Q149.5 0.2 147.9 -2.1Q146.3 -4.4 146.2 -6.6Q146.2 -8.8 146.8 -10.5Q147.5 -12.2 148.4 -13.7Q149.4 -15.1 150.9 -16.3Q152.3 -17.6 154.5 -18.4Q156.7 -19.2 159.4 -19.1Q162.1 -18.9 164.2 -17.6Q166.3 -16.3 166.8 -14.3Q167.2 -12.4 165.8 -10.7Q164.4 -9.0 162.0 -8.5Q159.7 -7.9 158.0 -8.4Q156.2 -8.9 155.8 -9.7Q155.3 -10.6 155.9 -11.0Q156.5 -11.4 157.1 -11.2Q157.6 -10.9 157.3 -10.5Q157.1 -10.0 156.2 -10.0Q155.4 -10.0 154.8 -10.6Q154.3 -11.3 154.7 -12.1Q155.1 -12.9 156.2 -13.2Q157.4 -13.6 158.5 -13.3Q159.7 -13.0 160.1 -12.3Q160.5 -11.6 160.4 -11.2Q160.2 -10.7 160.2 -10.4Q160.2 -10.2 160.6 -9.7Q161.1 -9.3 161.5 -8.2Q162.0 -7.1 161.4 -5.3Q160.7 -3.6 158.3 -1.9Q155.9 -0.3 152.1 0.2Q148.3 0.6 144.6 -0.6Q141.0 -1.8 139.1 -4.2Q137.2 -6.6 137.7 -9.2Q138.2 -11.9 140.4 -13.8Q142.7 -15.7 145.6 -16.7Q148.6 -17.7 151.5 -18.1Q154.4 -18.4 157.3 -18.3Q160.2 -18.3 163.3 -17.7Q166.3 -17.1 169.1 -15.7Q171.9 -14.2 173.4 -12.0Q175.0 -9.8 174.4 -7.4Q173.8 -4.9 171.3 -3.4Q168.8 -1.8 165.5 -1.7Q162.3 -1.6 159.9 -2.8Q157.5 -4.0 156.7 -5.6Q155.9 -7.2 156.4 -8.3Q156.8 -9.4 157.3 -9.7Q157.8 -10.0 157.5 -10.0Q157.3 -10.0 156.6 -10.2Q155.8 -10.5 155.4 -11.1Q154.9 -11.8 155.3 -12.4Q155.7 -13.0 156.6 -13.1Q157.4 -13.1 158.0 -12.6Q158.6 -12.0 158.3 -11.3Q158.0 -10.5 157.2 -10.2Q156.3 -9.9 155.8 -10.0Q155.2 -10.1 155.4 -10.3Q155.6 -10.4 156.1 -10.0Q156.6 -9.7 156.4 -8.8" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M139 9L133 16" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
  /** Out of the mouth: too much chili. */
  fire: `<g transform="translate(150 107)"><path d="M0 0C10 -4 14 -16 27 -20C25 -15 28 -13 32 -14C38 -16 42 -22 52 -23C47 -17 48 -13 53 -12C58 -11 62 -13 67 -11C59 -8 57 -4 61 0C64 3 67 3 70 7C61 5 54 7 49 11C44 15 38 16 31 13C20 9 10 6 0 0Z" fill="#ff7a35" ${OUT}/><path d="M7 -1C16 -4 20 -11 29 -13C30 -9 36 -9 42 -13C41 -7 45 -5 52 -5C47 -2 48 2 52 4C44 3 40 8 33 7C22 6 15 3 7 -1Z" fill="#ffb53f"/><path d="M14 -1C21 -3 25 -6 31 -6C33 -3 37 -3 41 -3C38 -1 37 2 33 3C26 3 20 1 14 -1Z" fill="#fff0a8"/></g>`,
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
