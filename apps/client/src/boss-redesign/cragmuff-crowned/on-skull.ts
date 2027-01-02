// Where a feature of its face shows in each view: the point of its skin
// there, and how much of the feature's width is left as the head turns.
import type { Placed } from "../kit/on-skin";
import { vec, type Vec } from "../kit/view";
import { outOf } from "../sculpt/field";
import { laidOn } from "../sculpt/laid";
import { HEAD_VIEWS } from "./measures";
import { skull } from "./ram";
import { RAID } from "./palette";

const SKIN = skull(RAID).field,
  /** Clear in front of it, and as far back as a face goes. */
  FRONT = 70,
  EDGE = 8;

/** Where a place of its front picture shows in each view of its face. */
export const onFace = laidOn({ skin: SKIN, views: HEAD_VIEWS.slice(0, 3) });

/** The skin straight behind a place on its face (x its left, y up). */
function skinAt(x: number, y: number): { p: Vec; n: Vec } {
  let z = FRONT;
  while (z > EDGE && SKIN(x, y, z) > 0.05)
    z -= Math.max(0.1, SKIN(x, y, z) * 0.6);
  const p = vec(x, y, Math.max(EDGE, z));
  return { p, n: outOf(SKIN, p.x, p.y, p.z, 1) };
}
export function onSkull(view: number, x: number, y: number): Placed {
  const V = HEAD_VIEWS[view],
    { p, n } = skinAt(x, y),
    at = V.at(p),
    l = Math.hypot(n.x, n.z) || 1,
    across = V.turn(vec(n.z / l, 0, -n.x / l));
  return {
    x: at.x,
    y: at.y,
    facing: V.turn(n).z,
    wide: Math.hypot(across.x, across.y),
    tilt: Math.atan2(-across.y, across.x),
  };
}
