/**
 * The end of Pangrove's tunnel (the finale's "Down"): packed earth lit by
 * one lamp, amber in its wall, going down as it goes east. The comic's own
 * painters (roots-hall.ts), in their frame.
 */
import { type Ctx } from "../../../../comic/scenery/paint/brush";
import {
  bedded,
  wall,
  type Seam,
} from "../../../../comic/scenery/paint/roots-hall";
import { TRAIL_H } from "../trail-frame";
import { FALLS, OPENS, inTunnel, inUnits, standingAt, stopX } from "./place";
import { CUT } from "./rim";

const SEAMS: readonly Seam[] = [
  [0.3, 0.4, 0.5, 8, false],
  [0.52, 0.44, 0.6, 9, false],
  [0.2, 0.46, 0.62, 7, false],
];
/** Amber by itself in the wall, across from the stop, up, how big. */
const AMBER: readonly (readonly [along: number, y: number, s: number])[] = [
  [-84, 358, 22],
  [-56, 378, 14],
  [-104, 386, 11],
  [96, 366, 13],
  [116, 384, 20],
];

/** The same, by trail x: what glows by itself down here (light.ts). */
export const TUNNEL_AMBER = AMBER.map(
  ([along, y, s]) => [stopX(2) + along, y, s] as const,
);

/** The wall behind it, and the old way on into the dark. */
export function tunnelWall(c: Ctx) {
  c.save();
  c.beginPath();
  c.rect(CUT.from, 0, OPENS - CUT.from, TRAIL_H);
  c.clip();
  // Its beds lie as its floor does, going down.
  c.transform(1, FALLS, 0, 1, 0, -stopX(2) * FALLS);
  inTunnel(c, (own) => wall(own, SEAMS));
  c.restore();
  TUNNEL_AMBER.forEach(([x, y, s], i) =>
    standingAt(c, x, y, (own, px, py) =>
      bedded(own, px, py, inUnits(s), 1501 + i, true),
    ),
  );
}
