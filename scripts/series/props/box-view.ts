/**
 * The box as a thing with depth: how it is turned, where the camera is, and
 * where any spot of it then lands in the picture. Numbers only, for the drawing
 * (box-in-view.ts), the tables of the films and the tests. Blender checks them
 * (scripts/series/box-3d).
 *
 * In its own units: x to its right as its front is read, y up from its foot, z
 * away from whoever reads it, from its middle.
 */
import type { Point } from "../engine/perspective";
import { clamp, mix } from "../engine/time";
import { BOX } from "./box-size";

/** How it is seen. All angles are in degrees. */
export interface BoxView {
  /** Turned about its upright middle: over 0 its right side comes in sight, 90
   *  is that side alone, 180 its back; below 0 its left. */
  turn: number;
  /** Tipped about its middle: over 0 its lid comes toward us, below 0 its
   *  underside. */
  tilt: number;
  /** How high the camera is over its middle: 90 looks straight down on its lid,
   *  below 0 looks up under it. */
  above: number;
  /** How far the camera is from its middle, in its own units. Nearer: what is
   *  near is larger, and what goes away from us runs together faster. */
  far: number;
}
/** As every film drew it before it could turn. */
export const FRONT: BoxView = { turn: 0, tilt: 0, above: 9.2, far: 593 };

export type Spot3 = readonly [x: number, y: number, z: number];
/** Its middle, which it turns about. */
export const MIDDLE = (BOX.tall + BOX.lid) / 2;
/** Up to so high its upright edges stay upright, as in all our sets, and from
 *  so high the camera looks straight at it. */
const LEVEL = { until: 12, over: 40 } as const;
/** The camera stays so far outside its corners. */
const NEAREST = 130;

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const dot = (a: Spot3, b: Spot3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const less = (a: Spot3, b: Spot3): Spot3 => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
];

/** How far down the camera looks when it is so high, in degrees. */
export function looksDown(above: number) {
  const k = clamp((Math.abs(above) - LEVEL.until) / (LEVEL.over - LEVEL.until));
  return mix(0, above, k * k * (3 - 2 * k));
}

/** Where all of it lands in the picture for one view. (0, 0) is the middle of
 *  its foot's near edge before it is turned or tipped, y down, and what is as
 *  near as that edge is as large as it is. */
export function seenBox(view: BoxView) {
  if (view.far < NEAREST)
    throw new Error(
      `The box's camera is ${view.far} off its middle; ${NEAREST} is the nearest`,
    );
  const turn = rad(view.turn),
    tilt = rad(view.tilt),
    above = rad(view.above),
    down = rad(looksDown(view.above));
  /** A way of the box's own, as it lies in the room. */
  const laid = ([x, y, z]: Spot3): Spot3 => {
    const x1 = x * Math.cos(turn) + z * Math.sin(turn),
      z1 = -x * Math.sin(turn) + z * Math.cos(turn);
    return [
      x1,
      y * Math.cos(tilt) + z1 * Math.sin(tilt),
      -y * Math.sin(tilt) + z1 * Math.cos(tilt),
    ];
  };
  const placed = ([x, y, z]: Spot3) => laid([x, y - MIDDLE, z]);
  const eye: Spot3 = [
      0,
      view.far * Math.sin(above),
      -view.far * Math.cos(above),
    ],
    ahead: Spot3 = [0, -Math.sin(down), Math.cos(down)],
    up: Spot3 = [0, Math.cos(down), Math.sin(down)];
  const focal = view.far * Math.cos(above - down) - BOX.deep / 2;
  const land = (spot: Spot3) => {
    const from = less(spot, eye),
      size = focal / dot(from, ahead);
    return { x: from[0] * size, y: -dot(from, up) * size, size };
  };
  const foot = land([0, -MIDDLE, -BOX.deep / 2]);
  return {
    /** Where a spot of it lands. */
    at(spot: Spot3): Point {
      const { x, y } = land(placed(spot));
      return [x - foot.x, y - foot.y];
    },
    /** How large what is there is drawn. */
    sizeAt: (spot: Spot3) => land(placed(spot)).size,
    /** Does a side through `spot` that looks `out` face the camera? */
    faces: (spot: Spot3, out: Spot3) =>
      dot(laid(out), less(eye, placed(spot))) > 0,
    /** The way one of its own ways goes in the room: right, up, away. */
    inRoom: laid,
    /** The same in the picture: right, down, away. */
    way: (own: Spot3): Spot3 => {
      const it = laid(own);
      return [it[0], -dot(it, up), dot(it, ahead)];
    },
    /** Where the eye, `eye` and focal length are, for Blender's check. */
    camera: { eye, down: looksDown(view.above), focal, foot },
  };
}
export type SeenBox = ReturnType<typeof seenBox>;

/** One that stands at `at`, its back lifted so many degrees: it tips over the
 *  bottom corner that is nearest to us, and that corner stays where it is. */
export function tippedUp(
  { x, y }: { x: number; y: number },
  view: BoxView,
  degrees: number,
) {
  const tipped = { ...view, tilt: view.tilt + degrees },
    [before, after] = [seenBox(view), seenBox(tipped)],
    corners = [-1, 1].flatMap((across) =>
      [-1, 1].map((away): Spot3 => [
        across * BOX.half,
        0,
        (away * BOX.deep) / 2,
      ]),
    ),
    size = (spot: Spot3) => before.sizeAt(spot),
    stands = corners.reduce((a, b) => (size(b) > size(a) ? b : a)),
    [was, is] = [before.at(stands), after.at(stands)];
  return { x: x + was[0] - is[0], y: y + was[1] - is[1], view: tipped };
}

/** Our figures are drawn level, whatever the camera's height. A box seen from
 *  further above than this looks as if it slid off the head or paws under it. */
export const HELD_ABOVE = 14;
/** The view of a box that somebody wears or holds. */
export const heldView = (view: BoxView): BoxView => ({
  ...view,
  above: Math.min(view.above, HELD_ABOVE),
});

/** A set's eye, and where the box is in it: the middle of its foot, and how
 *  many of the set's units one of the box's is. */
export interface InSet {
  eye: { x: number; y: number; far: number };
  box: { x: number; y: number; size?: number };
}
/** The box as a set's own eye sees it there, turned by so much in the set: 0
 *  stands square to the picture. (Level with the eye its lid is a line; under
 *  it the lid shows; over it, its foot.) */
export function viewIn({ eye, box }: InSet, turned = 0): BoxView {
  const size = box.size ?? 1,
    low = box.y - MIDDLE * size - eye.y,
    aside = box.x - eye.x,
    degrees = (off: number) => (Math.atan2(off, eye.far) * 180) / Math.PI;
  return {
    turn: turned - degrees(aside),
    tilt: 0,
    above: degrees(low),
    far: Math.hypot(eye.far, low) / size,
  };
}
