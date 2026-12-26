import {
  dot,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { rivets } from "../../armor/steel";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { INK } from "../props/paint";
import { BLUSH, BRASS } from "./cloth";

/** A cog with eight teeth, `r` across. */
const cog = (r: number, fill: string) => {
  const teeth = [0, 45, 90, 135]
    .map((a) => {
      const t = (a * Math.PI) / 180,
        [x, y] = [Math.cos(t) * r, Math.sin(t) * r];
      return `M${(-x).toFixed(1)} ${(-y).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join("");
  return (
    line(teeth, INK, 5.4) +
    line(teeth, fill, 3) +
    dot(0, 0, r * 0.82, r * 0.82, INK) +
    dot(0, 0, r * 0.66, r * 0.66, fill) +
    dot(-r * 0.2, -r * 0.24, r * 0.26, r * 0.2, "#ffffff", 0.7) +
    dot(0, 0, r * 0.2, r * 0.2, INK)
  );
};
/** A clear dome on its crown: you can watch it think. */
export const thinkingCap = (k: Kit, dir: RedesignView) => {
  const edge = ringEdges(
    { head: "mystowl", brow: 62, nape: 68, tall: 0, thick: 0 },
    dir,
  )(1);
  const [a, b] = [edge[1], edge[edge.length - 2]],
    mid = (a[0] + b[0]) / 2,
    half = (b[0] - a[0]) / 2,
    low = (a[1] + b[1]) / 2,
    top = 31;
  // Clear glass: from behind, its works are seen the other way round.
  const side = dir === "up" ? -1 : 1;
  const run = edge.slice(1, -1),
    foot = smooth([...run].reverse(), false).replace("M", "L");
  const glass = `M${a[0]} ${a[1]}C${a[0] - 1} ${low - 24} ${mid - half * 0.62} ${top} ${mid} ${top}C${mid + half * 0.62} ${top} ${b[0] + 1} ${low - 24} ${b[0]} ${b[1]}${foot}Z`;
  const rim = smooth(run, false);
  return `<g data-hat="worn">${
    path(glass, "#dff8ff", ' fill-opacity=".62" stroke="none"') +
    group(cog(9, BRASS.base), `translate(${mid - 8.4 * side} 48) rotate(12)`) +
    group(
      cog(6.4, BLUSH.base),
      `translate(${mid + 7.6 * side} 53.4) rotate(6)`,
    ) +
    group(cog(4.8, BRASS.light), `translate(${mid + 8.6 * side} 41.4)`) +
    path(
      glass,
      k.linear(
        "glass",
        [mid - half, top, mid + half, low],
        [
          [0, "#ffffff", 0.6],
          [0.35, "#c9f3ff", 0.12],
          [1, "#7ab8ff", 0.4],
        ],
      ),
    ) +
    line(
      `M${mid - half * 0.72} ${low - 11}Q${mid - half * 0.6} ${top + 8} ${mid - half * 0.26} ${top + 4.6}`,
      "#ffffff",
      2.6,
      0.95,
    ) +
    line(rim, INK, 8.6) +
    line(rim, BRASS.deep, 5.6) +
    line(rim, BRASS.base, 3.8) +
    rivets(
      BRASS,
      run.filter((_: Pt, i) => i % 2 === 0),
      1.2,
    )
  }</g>`;
};
