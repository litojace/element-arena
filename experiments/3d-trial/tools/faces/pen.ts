// What several faces are drawn with: a sparkle, a run of shades, a lip line, an open mouth.
const SPARK = "M0 -36Q6 -7 30 0Q6 7 0 36Q-6 7 -30 0Q-6 -7 0 -36Z";
export const spark = (x: number, y: number, k: number) =>
  `<path transform="translate(${x} ${y}) scale(${k})" d="${SPARK}" fill="#fff"/>`;
export const shades = (id: string, stops: [number, string][]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([at, c]) => `<stop offset="${at}" stop-color="${c}"/>`).join("")}</linearGradient>`;
export const turned = (side: number, inner: string) =>
  `<g transform="scale(${side} 1)">${inner}</g>`;

const LIP = "#5b2f1c";
export const lip = (d: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${LIP}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** An open mouth: dark, a tongue, its line. Two on one sheet need two ids. */
export const open = (d: string, tongue: string, id = "m") =>
  `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#571c24"/><g clip-path="url(#${id})">${tongue}</g>${lip(d, 8)}`;
