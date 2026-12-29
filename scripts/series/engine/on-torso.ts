/** Where a spot of the body's own art is on a figure's torso just now: it
 *  leans, rises and squashes with that torso. */
import { isAcross } from "./across";
import { framed } from "../../../apps/client/src/champion-redesign/frame";
import type { CharacterId } from "@arena/shared";
import type { Point } from "./arms";
import { TORSO, type Figures } from "./figures";

/** The torso's joint, in the finished picture's units (animation/assets.ts). */
const JOINT = { x: 100, y: 135.9 } as const;
/** The body's own art in those units: `framed` rounds to a tenth, and a line of
 *  many points would wobble, so its scale is read off two far ones. */
const FEET = { x: 100, y: 172 } as const,
  FRAMED = (framed(FEET.x + 1000, FEET.y)[0] - FEET.x) / 1000;
/** Rig units one of those. (`ART_IN_RIG` in studio.ts, which imports this.) */
const IN_RIG = 0.5;

/** In rig units from its foot. `at` is in the body's own art units, as the
 *  game draws it: on the viewer's right from the front, facing left from the
 *  side; seen from its right side it is mirrored. */
export function onTorso(figures: Figures, id: CharacterId, at: Point): Point {
  const facing = figures.facing(id),
    fromUs = isAcross(facing),
    { back, belly, high } = figures.torso(id),
    rest = TORSO[fromUs ? "front" : "side"],
    wide = (back + belly) / (rest.back + rest.belly),
    tall = high / (rest.over + rest.under),
    fx = FEET.x + (at.x - FEET.x) * FRAMED,
    fy = FEET.y + (at.y - FEET.y) * FRAMED,
    x = (fx - JOINT.x) * IN_RIG * wide * (facing === "right" ? -1 : 1),
    y = (fy - JOINT.y) * IN_RIG * tall,
    body = figures.joint(id, "body"),
    cos = Math.cos(body.turn),
    sin = Math.sin(body.turn);
  return { x: body.x + x * cos - y * sin, y: body.y + x * sin + y * cos };
}
