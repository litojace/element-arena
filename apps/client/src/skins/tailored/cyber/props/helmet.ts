import {
  dot,
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { rivets, type Steel } from "../../armor/steel";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import {
  capPlaces,
  type CapPlaces,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";
import { CHROME, enamel, INK } from "./paint";

export interface Helmet extends Pick<
  CloseCap,
  "head" | "brow" | "nape" | "top"
> {
  paint: Steel;
  /** The housings over its ears, on the rim. */
  pods?: Steel;
  /** Where its panels meet, `u` round it, from the front and in profile. */
  seams?: readonly [front: readonly number[], side: readonly number[]];
  /** The paint of the studs down each of those joins. */
  studs?: Steel;
  worked?: (k: Kit, on: CapPlaces, dir: RedesignView) => string;
}
const PAST = 1.6;
/** In profile its back corner follows the head round, clear of the nape. */
const tuckedIn = (edge: readonly Pt[]): Pt[] =>
  edge.map(([x, y], i): Pt =>
    i === edge.length - 1 ? [x - 2.6, y - 0.6] : [x, y],
  );
/** Half a round shell standing on its own edge, whichever way that tilts. */
const domeOver = (edge: readonly Pt[], top: number): Pt[] => {
  const [[ax, ay], [bx, by]] = [edge[0], edge[edge.length - 1]],
    middle = (ax + bx) / 2,
    half = (bx - ax) / 2;
  return Array.from({ length: 13 }, (_, i): Pt => {
    const turn = (Math.PI * i) / 12,
      along = (1 - Math.cos(turn)) / 2,
      foot = ay + (by - ay) * along;
    return [
      middle - half * Math.cos(turn),
      foot - (foot - top) * Math.sin(turn) ** 0.85,
    ];
  });
};
/** The round housing over an ear, seen `wide`. */
export const earPod = ([x, y]: Pt, paint: Steel, wide: number) =>
  group(
    dot(0, 0, 8.8, 9.6, INK) +
      dot(0, 0, 7.2, 8, CHROME.base) +
      dot(0.6, 0.8, 5.8, 6.6, CHROME.deep) +
      dot(0, 0, 5.4, 6.2, paint.base) +
      dot(-1.4, -2, 2.2, 2, paint.edge, 0.9) +
      dot(0, 0, 1.5, 1.7, INK, 0.7),
    `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${wide} 1)`,
  );
/** A pressed tin helmet, open at the face, with a riveted chrome rim. */
export const helmet = (
  k: Kit,
  dir: RedesignView,
  { paint, pods, seams = [[], []], studs, worked, ...cut }: Helmet,
) => {
  const cloth = enamel(paint),
    on = capPlaces(dir, { ...cut, cloth, past: PAST }),
    edge = dir === "left" ? tuckedIn(on.edge) : on.edge,
    last = edge.length - 1;
  const raised = edge.map(([x, y]): Pt => [x, y - 2.6]),
    rim = smooth(raised, false);
  const shape = `${smooth(domeOver(edge, cut.top), false)}${smooth([...edge].reverse(), false).replace("M", "L")}Z`;
  const joins = seams[dir === "left" ? 1 : 0].map((u) => on.rib(u));
  const worn =
    `<g stroke="${INK}" stroke-width="1.9" stroke-linejoin="round">` +
    joins.map((join) => seam(join, cloth, 1.6)).join("") +
    (studs
      ? joins
          .map((join) =>
            rivets(
              studs,
              join.slice(2, -1).map(([x, y]) => [x + 3.4, y + 1] as const),
              1.3,
            ),
          )
          .join("")
      : "") +
    (worked?.(k, on, dir) ?? "") +
    "</g>" +
    line(rim, INK, 9) +
    line(rim, CHROME.deep, 6.4) +
    line(rim, CHROME.base, 4.4) +
    rivets(CHROME, raised.slice(1, -1), 1.2);
  const shell = k.form(
    shape,
    clothFill(k, "tin", cloth, [edge[0][0], cut.top, edge[last][0] - 6, 80]),
    worn,
  );
  const housings = !pods
    ? ""
    : dir === "left"
      ? earPod([edge[5][0] + 2, edge[5][1] + 2], pods, 1)
      : earPod([edge[0][0] + 1, edge[0][1] + 3], pods, 0.6) +
        earPod([edge[last][0] - 1, edge[last][1] + 3], pods, 0.6);
  return `<g data-hat="worn">${shell}${housings}</g>`;
};
