/**
 * The end of Pangrove's tunnel (the finale's "Down"): packed earth lit by
 * one lamp, amber in the wall, the dark way on, and roots as thick as doors
 * where it opens into the hall. The comic's own painters
 * (roots-tunnel.ts's), in their frame.
 */
import { type Ctx } from "../../../../comic/scenery/paint/brush";
import {
  bedded,
  wall,
  type Seam,
} from "../../../../comic/scenery/paint/roots-hall";
import {
  plantedRoot,
  rootlets,
  spineOf,
  type Point,
  type RootLook,
} from "../../../../comic/scenery/paint/roots-wood";
import { footShade } from "../../../../comic/scenery/paint/roots-shadows";
import { TRAIL_H } from "../trail-frame";
import {
  CUT,
  OPENS,
  inTunnel,
  inUnits,
  roofAt,
  standingAt,
  stopX,
} from "./place";

const SEAMS: readonly Seam[] = [
  [0.3, 0.4, 0.5, 8, false],
  [0.52, 0.44, 0.6, 9, false],
  [0.2, 0.46, 0.62, 7, false],
];
/** Amber by itself in the wall, across from the stop, up, how big. */
const AMBER: readonly (readonly [number, number, number])[] = [
  [-74, 306, 23],
  [-46, 326, 15],
  [-96, 334, 11],
  [66, 294, 13],
  [84, 312, 19],
];

/** The wall behind it, and the old way on into the dark. */
export function tunnelWall(c: Ctx) {
  c.save();
  c.beginPath();
  c.rect(CUT.from, 0, OPENS - CUT.from, TRAIL_H);
  c.clip();
  inTunnel(c, (own) => wall(own, SEAMS));
  c.restore();
  AMBER.forEach(([along, y, s], i) =>
    standingAt(c, stopX(2) + along, y, (own, px, py) =>
      bedded(own, px, py, inUnits(s), 1501 + i, true),
    ),
  );
}

/** A root thick as a door, from the roof to the floor: across, foot, how thick. */
interface Trunk {
  x: number;
  foot: number;
  lean: number;
  thick: number;
  seed: number;
}
const TRUNKS: readonly Trunk[] = [
  { x: stopX(2) - 172, foot: 446, lean: -22, thick: 74, seed: 811 },
  { x: OPENS - 6, foot: 462, lean: 26, thick: 96, seed: 812 },
];

export function trunks(c: Ctx) {
  for (const { x, foot, lean, thick, seed } of TRUNKS)
    standingAt(c, x, foot, (own, px, py) => {
      // Up past the roof's edge on both its sides: it never ends in the air.
      const reach = lean * 1.6;
      const edge = [-1, 0, 1].map((side) =>
        roofAt(x + reach + (side * thick) / 2),
      );
      const top = inUnits(Math.min(...edge) - 40 - foot);
      const by = inUnits(lean),
        t = inUnits(thick);
      const points: Point[] = [
        [px + by * 1.6, py + top],
        [px + by * 0.8, py + top * 0.62],
        [px - by * 0.4, py + top * 0.28],
        [px, py],
      ];
      const look: RootLook = {
        from: t * 0.88,
        to: t,
        flare: [0.4, 0.3],
        seed,
        moss: 0.4,
      };
      footShade(own, px, py + 4, t * 1.3, 0.75);
      rootlets(own, spineOf(points, look), 6, 80, seed);
      plantedRoot(own, points, look, { floor: true });
    });
}
