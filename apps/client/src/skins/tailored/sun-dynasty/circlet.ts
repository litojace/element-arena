import type { CharacterId } from "@arena/shared";
import {
  browPlace,
  edgeOn,
  roundShape,
  type EdgePlace,
} from "../props/edge-on";
import { dot, line, smooth, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { lit } from "../glow";
import { headPast } from "../round-head";
import type { Kit } from "../types";
import { GOLD } from "./metal";

/**
 * A gold band round the brow, above the eyes and lower at the nape, a stone on
 * the front. It goes on round the head: cut where the head turns away.
 */
export const BROW: Record<RedesignView, readonly Pt[]> = {
  down: [
    [50, 79],
    [78, 69.4],
    [100, 67.6],
    [122, 69.4],
    [150, 79],
  ],
  left: [
    [50, 73],
    [80, 68.6],
    [102, 69.8],
    [124, 74.4],
    [150, 86],
  ],
  up: [
    [50, 76],
    [78, 85.6],
    [100, 87],
    [122, 85.6],
    [150, 76],
  ],
};
export interface Circlet {
  ink: string;
  /** Inlaid along it. */
  inlay?: string;
  wide?: number;
  lift?: number;
}
export const browRun = (dir: RedesignView, lift = 0) =>
  BROW[dir].map(([x, y]): Pt => [x, y - lift]);
export const circlet = (
  k: Kit,
  dir: RedesignView,
  { ink, inlay, wide = 7, lift = 0 }: Circlet,
) => {
  const d = smooth(browRun(dir, lift), false);
  const beads = inlay
    ? `<path d="${d}" fill="none" stroke="${inlay}" stroke-width="${wide * 0.42}" stroke-dasharray="4.4 2.6"/>`
    : "";
  return (
    k.cut(line(d, ink, wide + 3.4), headPast(dir, 1.8)) +
    k.cut(
      line(d, GOLD.deep, wide) +
        `<g transform="translate(0 -.8)">${line(d, GOLD.base, wide - 1.6)}</g>` +
        beads +
        `<g transform="translate(0 ${-wide * 0.36})">${line(d, GOLD.lit, 1.2, 0.95)}</g>`,
      headPast(dir, 0.2),
    )
  );
};
/** A round stone in a gold setting, lit. */
export const sideStone = (
  place: EdgePlace,
  color: string,
  ink: string,
  r = 4.6,
) =>
  edgeOn(place, {
    shape: roundShape(r + 1.9),
    wall: GOLD.deep,
    face: browStone([0, 0], color, ink, r),
    deep: 2.4,
    wide: 0.5,
  });
/** The stone in the middle of the brow: edge on from the side, unseen from behind. */
export const stoneAtBrow = (
  dir: RedesignView,
  head: CharacterId,
  color: string,
  ink: string,
  r: number,
) =>
  dir === "up"
    ? ""
    : dir === "left"
      ? sideStone(browPlace(head, 68, 0.4), color, ink, r)
      : browStone([100, 67], color, ink, r);
export const browStone = (
  [x, y]: Pt,
  color: string,
  ink: string,
  r = 4.6,
  across = 1,
) =>
  dot(x, y, (r + 2.8) * across, r + 2.8, ink) +
  dot(x, y, (r + 1.6) * across, r + 1.6, GOLD.base) +
  dot(x - 0.6, y - 0.7, (r + 0.6) * across, r + 0.6, GOLD.lit) +
  lit(
    dot(x, y, r * across, r, color) +
      dot(
        x - r * 0.3,
        y - r * 0.36,
        r * 0.34 * across,
        r * 0.3,
        "#ffffff",
        0.95,
      ),
    color,
    "pulse",
  );
