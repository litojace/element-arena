// Lumiwick's form (x its left, y up, z forward, about the lantern's middle):
// today's lantern, tipped back a little so its open hem shows the fire
// inside, as its painting does; its face, its ribbons and what hangs below.
import {
  L_BOT,
  L_TOP,
  armModel,
  lanternR,
  surf,
} from "../../boss-lumiwick-shape";
import type { Lathe } from "../kit/lathe";
import type { Placed } from "../kit/on-skin";
import { DEG, vec, viewAt, type Vec, type View } from "../kit/view";
import type { Side } from "./skeleton";

/** It is seen a little from below. */
const TIPPED = -9 * DEG;
const viewsAt = (yaws: number[]): View[] =>
  yaws.map((deg, i) => viewAt(deg * DEG, i, TIPPED));
export const LANTERN_VIEWS = viewsAt([0, 45, 90, 135, 180]);
/** The face turns less than the lantern, so more of it shows. */
const FACE_VIEWS = viewsAt([0, 36, 66]);

export const PAPER: Lathe = { top: L_TOP, bottom: L_BOT, radius: lanternR };
/** Its sheets of paper meet this far apart round it, one seam down its face. */
export const SEAM = Math.PI / 4;
/** Its band: from the gold cord at its top down to the gilt rim. */
export const BAND = { top: -47, cord: -49.4, rim: -63.4 };
/** Studs round the band, and how high they sit. */
export const STUDS = { every: Math.PI / 8, y: -56.4, r: 2.7 };

/**
 * Where a point of the face shows in a view: x and y are the lantern's own.
 * Its height is the front's in every view, so the eyes stay level.
 */
export function onFace(view: number, x: number, y: number): Placed {
  const V = FACE_VIEWS[view],
    phi = x / lanternR(y),
    at = V.at(surf(phi, y)),
    front = FACE_VIEWS[0].at(surf(phi, y)),
    n = vec(Math.sin(phi), 0, Math.cos(phi)),
    across = V.turn(vec(Math.cos(phi), 0, -Math.sin(phi)));
  return {
    x: at.x,
    y: front.y,
    facing: V.turn(n).z,
    wide: Math.hypot(across.x, across.y),
    tilt: view === 0 ? Math.atan2(-across.y, across.x) : 0,
  };
}
export const EYE = { x: 25, y: 6 };
export const MOUTH = { half: 12.5, y: (u: number) => -22.5 + 3.6 * u * u };
export const CHEEK = { x: 38, y: -15, r: 13 };

/** Where a ribbon is knotted to the band. */
export const knotAt = (side: Side): Vec =>
  surf((side === "L" ? 1 : -1) * (Math.PI / 2 - 0.12), BAND.cord - 7, 1.5);
/** A ribbon's run from its knot: today's reach, with waves going down it. */
export function runOf(pose: string, side: Side): Vec[] {
  const out = side === "L" ? 1 : -1;
  return armModel(pose, side).map(({ p, s }) => {
    const free = Math.sin(Math.min(1, s * 1.6) * Math.PI * 0.5),
      wave = Math.sin(s * Math.PI * 2.5) * 11 * free;
    return vec(p.x + out * 14 * s * s, p.y - wave, p.z < 0 ? p.z * 1.4 : p.z);
  });
}
/** The joint of a ribbon, as a share of its run. */
export const JOINT = 0.44;
/** How long the tassel is from its bead. */
export const TASSEL_LONG = 48;
