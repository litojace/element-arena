import { clothFront, edgeOn, roundShape } from "../../props/edge-on";
import { dot, group, line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  capPlaces,
  closeCap,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";
import { corpsStar, lightSeam } from "../kit/light";
import { BARK, CHANNEL, INK, LEAF, MOSS, SAP } from "./cloth";
import { leafPanel } from "./leaf";

/** A helm of leaves, open over the whole face; the sprout grows out of its top. */
const HELM: CloseCap = {
  head: "pangrove",
  cloth: { ...MOSS, base: LEAF.mid, light: LEAF.lit, deep: LEAF.deep },
  brow: 65,
  nape: 82,
  top: 44,
  past: 2.2,
  full: 0.62,
  worn: (_, { rib, edge }, dir) => {
    const ribs = (
      dir === "left" ? [-0.6, -0.1, 0.4, 0.86] : [-0.72, -0.26, 0.26, 0.72]
    )
      .map((u) => {
        const d = smooth(rib(u), false);
        return line(d, LEAF.deep, 2.2) + line(d, SAP, 0.9, 0.7);
      })
      .join("");
    // Bound in bark above the fringe.
    const bound = smooth(
      edge.map(([x, y]) => [x, y - 7]),
      false,
    );
    return (
      ribs +
      line(bound, INK, 9) +
      line(bound, BARK.base, 6.2) +
      lightSeam(bound, SAP, CHANNEL, 1.3)
    );
  },
};
/** Leaves round its edge, their tips down, longest at the cheeks. */
const fringe = (dir: RedesignView) => {
  const { edge } = capPlaces(dir, HELM),
    last = edge.length - 1;
  const count = 7;
  return Array.from({ length: count }, (_, i) => {
    const t = (i / (count - 1)) * last,
      a = Math.min(last - 1, Math.floor(t)),
      s = t - a;
    const x = edge[a][0] + (edge[a + 1][0] - edge[a][0]) * s,
      y = edge[a][1] + (edge[a + 1][1] - edge[a][1]) * s;
    const out = (2 * i) / (count - 1) - 1;
    const long =
      dir === "down"
        ? 8 + Math.abs(out) ** 3 * 13
        : dir === "left"
          ? 8 + Math.max(0, out) * 8
          : 15;
    return `<g transform="translate(${x.toFixed(1)} ${(y - 3).toFixed(1)})">${leafPanel(long + 4, 8.4, out * (dir === "up" ? -4 : 5))}</g>`;
  }).join("");
};
const badge =
  dot(0, 0, 7.4, 7.4, INK) +
  dot(0, 0, 6, 6, BARK.light) +
  corpsStar(4.8, SAP, CHANNEL);
export const leafHelm = (k: Kit, dir: RedesignView) =>
  closeCap(k, dir, HELM) +
  fringe(dir) +
  (dir === "up"
    ? ""
    : dir === "left"
      ? edgeOn(clothFront(capPlaces(dir, HELM).round, 61), {
          shape: roundShape(6.7),
          wall: BARK.deep,
          face: badge,
          deep: 2.2,
          wide: 0.5,
        })
      : group(badge, "translate(100 63)"));
