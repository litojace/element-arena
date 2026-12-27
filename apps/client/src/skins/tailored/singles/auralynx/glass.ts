import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { Kit } from "../../types";

/** Lead between the panes, dull and soft, and the light along it. */
export const LEAD = { lit: "#8f93b4", base: "#3a3c58", deep: "#1a1a3a" };
/** Each glass: what it is, and where the light comes through. */
const GLASS = [
  ["#e23a5a", "#ff96a2"],
  ["#ffc83a", "#fff0a4"],
  ["#16a39c", "#9af0e2"],
  ["#7a45d8", "#cdaaff"],
] as const;

/** A row of leaded panes round the garment, each cell cut across its corner. */
export const paneRow = (
  on: Drape,
  [top, bottom]: readonly [number, number],
  count: number,
) => {
  const at = (u: number, v: number) => {
    const { x, y } = on.spot(u, v);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  let panes = "",
    lead = "";
  for (let i = 0; i < count; i++) {
    const [a, b] = [-1 + (2 * i) / count, -1 + (2 * (i + 1)) / count];
    // The cut goes up in one cell and down in the next: a run of points.
    const [from, to] = i % 2 ? [top, bottom] : [bottom, top];
    const [one, two] = [GLASS[i % 4]!, GLASS[(i + 2) % 4]!];
    panes +=
      flat(`M${at(a, from)}L${at(b, to)}L${at(b, from)}Z`, one[0]) +
      flat(`M${at(a, from)}L${at(b, to)}L${at(a, to)}Z`, two[0]) +
      // Light through the upper corner of each.
      flat(
        `M${at(a + 0.03, to)}L${at(a + (b - a) * 0.5, to)}L${at(a + 0.03, (from + to) / 2)}Z`,
        two[1],
        0.75,
      );
    lead += `M${at(a, from)}L${at(b, to)}M${at(b, top)}L${at(b, bottom)}`;
  }
  const levels = on.level(top) + on.level(bottom);
  return (
    panes +
    line(lead, LEAD.base, 2) +
    line(levels, LEAD.deep, 3.8) +
    line(levels, LEAD.lit, 1.1)
  );
};
/** Three panes across a cuff, by where the sleeve ends. */
export const cuffPanes = ({
  x,
  y,
  half,
  dx,
  dy,
}: {
  x: number;
  y: number;
  half: number;
  dx: number;
  dy: number;
}) => {
  const turn = (Math.atan2(dy, dx) * 180) / Math.PI - 90,
    w = half + 1;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})">${
    flat(`M${-w} -8L${-w * 0.3} 5H${-w}Z`, GLASS[0][0]) +
    flat(`M${-w} -8H${w * 0.34}L${-w * 0.3} 5Z`, GLASS[1][0]) +
    flat(`M${w * 0.34} -8L${-w * 0.3} 5H${w * 0.5}Z`, GLASS[2][0]) +
    flat(`M${w * 0.34} -8H${w}V5H${w * 0.5}Z`, GLASS[3][0]) +
    line(`M${-w} -8L${-w * 0.3} 5L${w * 0.34} -8L${w * 0.5} 5`, LEAD.base, 1.8)
  }</g>`;
};
/** A small round window: six petals of rose and violet glass about a lit heart, round (0, 0). */
export const roundWindow = (k: Kit) => {
  const petal = "M0 -2.6Q-4.4 -5 -3 -8.4Q0 -10.2 3 -8.4Q4.4 -5 0 -2.6Z";
  return (
    softGlow(k, "window", "#ffd9a0", [0, 0, 20], 0.95) +
    dot(0, 0, 12, 12, LEAD.deep) +
    dot(0, 0, 10.6, 10.6, LEAD.lit) +
    dot(0, 0, 9.7, 9.7, LEAD.deep) +
    Array.from({ length: 6 }, (_, i) => {
      const [base, lit] = GLASS[i % 2 ? 3 : 0];
      return `<g transform="rotate(${i * 60})">${flat(petal, base)}${line("M-1.8 -7.8Q0 -8.8 1.6 -7.9", lit, 1.5)}</g>`;
    }).join("") +
    dot(0, 0, 3.4, 3.4, LEAD.deep) +
    dot(0, 0, 2.6, 2.6, "#fff1ac")
  );
};
/** A drop of glass in its lead, for the brow. */
export const browPane = (color: 0 | 1 | 2 | 3) => {
  const [base, lit] = GLASS[color];
  return (
    path("M0 -7.4L5 0L0 7.4L-5 0Z", LEAD.base, ' stroke-width="1.6"') +
    flat("M0 -4.8L3.2 0L0 4.8L-3.2 0Z", base) +
    flat("M0 -4.8L-3.2 0H0Z", lit)
  );
};
