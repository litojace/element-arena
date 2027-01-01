/**
 * What some of the crew work with that their clothes don't come with, drawn
 * in the champion's own units from the shoulder of the arm at rest, so it
 * turns with the paw (figure.ts).
 */
const INK = "#33233f";
const OUT = `stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"`;

/** How far the paw is from the shoulder at rest: forward, and down. */
const PAW = [15, 21] as const;

/** Drawn with the paw at 0,0, pointing forward (to the right). */
const TOOLS = {
  ladle: `<path d="M3 -13L-10 38" fill="none" ${OUT} stroke-width="7"/><path d="M3 -13L-10 38" fill="none" stroke="#c98a55" stroke-width="3.6" stroke-linecap="round"/><path d="M3.4 -11L-2 11" fill="none" stroke="#f0c08a" stroke-width="1.3" stroke-linecap="round"/>`,
  gem: `<g ${OUT} stroke-width="1.8"><path d="M-9 -6L-4 -13H8L13 -6L2 9Z" fill="#ff8fb4"/><path d="M-9 -6H13L2 9Z" fill="#e4608f"/><path d="M-4 -13L-2 -6L2 9L6 -6L8 -13" fill="none" stroke-width="1.1"/></g><path d="M-1 -11H4L3 -8H0Z" fill="#fff" opacity=".85"/>`,
} as const;
export type ToolName = keyof typeof TOOLS;

export const toolSvg = (
  name: ToolName,
  [x, y]: readonly [number, number],
  facing: "left" | "right" | "down",
) => {
  const forward = facing === "left" ? -1 : 1;
  return `<g transform="translate(${x + PAW[0] * forward} ${y + PAW[1]}) scale(${forward} 1)">${TOOLS[name]}</g>`;
};
