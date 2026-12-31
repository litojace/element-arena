/**
 * Where feet go in Pearlwater Shallows (CLAUDE.md, "Comics: feet on one
 * line, nobody inside a thing"): each ground read once, and the row the cast
 * stands on in it, so every page of chapter 2 takes it from here.
 *
 * Heights are percent of the panel, up from its bottom edge; they are the
 * same at every screen size, and the camera carries figures and ground
 * alike. Only the way across changes with the panel's shape.
 *
 * Every front edge is open (ropes and rails run along the far side), so the
 * floors below say where the ground ends behind, and what stands on it. Where
 * it ends in front: `dock` 9.7, `wreck` 7 (the water's edge), `pool` 3,
 * `road` and `throne` 7.5 (the wall's edge), `island` 5 in the middle and 9 at
 * its sides, `landing` 10; its left edge runs up to the right, so stand low
 * near it. `marsh` and `court` go on past the frame, and so does `idolTop`: the
 * roof of the idol's keep, its far parapet standing on 24, those at its sides
 * from there down and outward (scripts/comic-blender/idol_roof).
 */
import type { Floor, FloorThing, GroundEnds, GroundLight } from "./backdrop";

/** Where the lines of every ground here meet (HORIZON, scenery/vale-frame.ts). */
const EYE_LINE = 44;
const floor = (wall: number, things: readonly FloorThing[] = []): Floor => ({
  eye: EYE_LINE,
  wall,
  things,
});

/** On the boardwalk seen close, at both its places. */
const COIL = { what: "the coil of rope", from: 892, to: 997, foot: 19.5 };
const CRATE = { what: "the crate", from: 455, to: 575, foot: 24 };
const MAST = { what: "the lamp's post", from: 668, to: 700, foot: 24 };

export const FLOOR = {
  /** Seen from afar (shallows-wide, -evening): the huts' stilts are behind. */
  dock: floor(26),
  dockClose: floor(26, [
    CRATE,
    MAST,
    { what: "the lobster pot", from: 745, to: 880, foot: 22 },
    COIL,
  ]),
  /** The planks stop at 1972; past them is the sand, lower by the dock's
   *  height. The post at that corner is nearer to us than the planks. */
  dockEnd: floor(26, [
    CRATE,
    MAST,
    COIL,
    { what: "the corner post", from: 1972, to: 2025, foot: 1.5 },
  ]),
  wreck: floor(35, [
    { what: "the Wreck", from: 400, to: 1060, foot: 31 },
    { what: "the anchor", from: 1300, to: 1482, foot: 24.5 },
    { what: "the post", from: 2810, to: 2870, foot: 25 },
  ]),
  pool: floor(34, [
    { what: "the reeds", from: 555, to: 745, foot: 18.5 },
    { what: "the reeds", from: 850, to: 975, foot: 25.5 },
    { what: "the ice boulder", from: 1505, to: 1768, foot: 13.5 },
    { what: "the reeds", from: 2655, to: 2760, foot: 24.5 },
    { what: "the reeds", from: 2860, to: 3080, foot: 16.5 },
  ]),
  marsh: floor(35, [
    { what: "the reeds", from: 400, to: 560, foot: 17 },
    { what: "the reeds", from: 725, to: 900, foot: 25 },
    { what: "a pot", from: 2168, to: 2240, foot: 14.2 },
    { what: "a pot", from: 2279, to: 2336, foot: 22.8 },
    { what: "a pot", from: 2480, to: 2560, foot: 13.3 },
    { what: "a pot", from: 2590, to: 2652, foot: 23 },
    { what: "the reeds", from: 2760, to: 2910, foot: 27 },
    { what: "the reeds", from: 3060, to: 3200, foot: 17 },
  ]),
  /** Water after the paving. */
  road: floor(20.5),
  throne: floor(20.5),
  court: floor(33.5, [
    { what: "a heap of sand", from: 445, to: 1000, foot: 17 },
    { what: "a heap of sand", from: 1055, to: 1355, foot: 29 },
    { what: "a heap of sand", from: 2370, to: 2600, foot: 29.5 },
    { what: "a heap of sand", from: 2635, to: 3200, foot: 15.5 },
  ]),
  island: floor(26, [
    { what: "the reeds", from: 950, to: 1045, foot: 14.5 },
    { what: "the reeds", from: 2555, to: 2635, foot: 16 },
  ]),
  landing: floor(35, [
    { what: "the idol's steps", from: 1870, to: 2845, foot: 22 },
  ]),
  idolTop: floor(24),
} as const satisfies Record<string, Floor>;

/** The afternoon's sun, well off the frame's upper left: wherever a post
 *  stands, its shade falls to the right, a little toward us. (From a point in
 *  the frame, whoever stood under it had theirs straight below their feet, as
 *  if in the air.) */
export const DAY_SUN: GroundLight = {
  from: { x: -2000, up: EYE_LINE },
  reach: 0.7,
  dark: 0.45,
};
/** The evening's, low ahead of us (scripts/comic-blender/shallows_dusk.py), and
 *  from the court (COURT_DUSK): the shades of the reeds lie toward us. */
export const DUSK_SUN: GroundLight = {
  from: { x: 1685, up: EYE_LINE },
  reach: 0.8,
  dark: 0.45,
};
export const COURT_SUN: GroundLight = {
  ...DUSK_SUN,
  from: { x: 1505, up: EYE_LINE },
};

/** Where each ground ends, if the frame shows it. */
export const ENDS = {
  dock: { front: 9.7 },
  dockEnd: { front: 9.7, right: [{ x: 1972, up: 10 }] },
  wreck: { front: 7 },
  wall: { front: 7.5 },
  island: {
    left: [
      { x: 1040, up: 22 },
      { x: 860, up: 15 },
      { x: 960, up: 11 },
      { x: 1300, up: 7 },
    ],
    right: [
      { x: 2560, up: 22 },
      { x: 2740, up: 15 },
      { x: 2640, up: 11 },
      { x: 2300, up: 7 },
    ],
    front: 5,
  },
  landing: {
    left: [
      { x: 1525, up: 34 },
      { x: 898, up: 11 },
    ],
    front: 10,
  },
} as const satisfies Record<string, GroundEnds>;

/** The front row in each place: whoever stands side by side stands here. */
export const ROW = {
  dock: 15,
  wreck: 15,
  marsh: 13,
  road: 11,
  throne: 10,
  court: 14,
  island: 16,
  landing: 14,
  idolTop: 13,
} as const;

/** How tall one who is `height` on the row at `row` is, further back at
 *  `bottom`: as far under the eye line, so much smaller. */
export const fartherBack = (height: number, row: number, bottom: number) =>
  (height * (EYE_LINE - bottom)) / (EYE_LINE - row);

/** The planks stand this much nearer the eye than the sand under them, so
 *  one down on the sand is drawn this much smaller than up here. */
const SAND_UNDER_DOCK = 0.81;
/** The same, for one down on the sand past the dock's end. */
export const onSandPastDock = (height: number, bottom: number) =>
  SAND_UNDER_DOCK * fartherBack(height, ROW.dock, bottom);
