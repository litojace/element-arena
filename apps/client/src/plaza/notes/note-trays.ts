/**
 * What the Keepers' keys stand on (docs/keeper-notes.md, "The keys"), drawn
 * under them at their own size: the sizes here are keeper-notes.css's.
 */
import type { KeeperNote } from "../../../../../packages/shared/src/keeper-notes";

const svg = (kind: string, w: number, h: number, inner: string) =>
  `<svg class="pz-notes-tray ${kind}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${inner}</svg>`;

/** A four-cornered board, its corners rounded by `r`. */
function board(p: readonly (readonly [number, number])[], r: number) {
  const toward = (
    a: readonly [number, number],
    b: readonly [number, number],
  ) => {
    const k = r / Math.hypot(b[0] - a[0], b[1] - a[1]);
    return `${a[0] + (b[0] - a[0]) * k} ${a[1] + (b[1] - a[1]) * k}`;
  };
  return `${p
    .map((at, i) => {
      const before = p[(i + p.length - 1) % p.length]!,
        after = p[(i + 1) % p.length]!;
      return `${i ? "L" : "M"}${toward(at, before)}Q${at[0]} ${at[1]} ${toward(at, after)}`;
    })
    .join("")}Z`;
}

/** A cord between two pegs, through the bars' pins. */
const cord = (x1: number, y1: number, x2: number, y2: number) =>
  `<path class="tray-cord" d="M${x1} ${y1}L${x2} ${y2}"/><circle class="tray-peg" cx="${x1}" cy="${y1}" r="2.4"/><circle class="tray-peg" cx="${x2}" cy="${y2}" r="2.4"/>`;

/** The chimes' frame: one row, narrowing as the bars do, or two short ones
 * (keeper-notes.css shows the one that fits the screen). */
export const chimesTray = () =>
  svg(
    "is-row",
    366,
    92,
    `<path class="tray-board" d="${board(
      [
        [0.5, 0.5],
        [365.5, 14.5],
        [365.5, 77.5],
        [0.5, 91.5],
      ],
      13,
    )}"/>${cord(6, 16.2, 360, 30.7)}${cord(6, 75.8, 360, 61.3)}`,
  ) +
  svg(
    "is-rows",
    190,
    129,
    `<path class="tray-board" d="${board(
      [
        [0.5, 0.5],
        [189.5, 0.5],
        [189.5, 128.5],
        [0.5, 128.5],
      ],
      13,
    )}"/>${cord(6, 18.4, 184, 20.2)}${cord(6, 55.6, 184, 53.8)}${cord(6, 77.4, 184, 79.2)}${cord(6, 110.6, 184, 108.8)}`,
  );

/** The glasses' two steps: a shadow under each one, and the light its water
 * lets through. */
export function glassTray(
  notes: readonly KeeperNote[],
  mine: ReadonlySet<string>,
) {
  const under = notes
    .map(({ id, color }, i) => {
      const x = 30 + 38 * i,
        y = i % 2 ? 59 : 105;
      return `${mine.has(id) ? `<ellipse cx="${x}" cy="${y + 0.6}" rx="21" ry="4.6" fill="${color}" opacity=".5"/>` : ""}<ellipse class="tray-shadow" cx="${x}" cy="${y - 1}" rx="16.5" ry="3"/>`;
    })
    .join("");
  const edge =
    "M16.5 .5H309.5Q325.5 .5 325.5 16.5V97.5Q325.5 113.5 309.5 113.5H16.5Q.5 113.5 .5 97.5V16.5Q.5 .5 16.5 .5Z";
  return svg(
    "is-steps",
    326,
    114,
    `<path class="tray-board" d="${edge}"/><path class="tray-step" d="M1 49.5H325V66.5H1Z"/><path class="tray-step" d="M1 95.5H325V97.5Q325 113 309.5 113H16.5Q1 113 1 97.5Z"/><path class="tray-lip" d="M1 66.5H325"/>${under}<path class="tray-edge" d="${edge}"/>`,
  );
}
