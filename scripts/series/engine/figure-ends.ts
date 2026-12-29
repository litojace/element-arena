/**
 * Where the parts of a figure end that its body must cover, for
 * hidden-ends.ts: those of the game's own rig, and the limbs a scene bends.
 */
import type { CharacterId } from "@arena/shared";
import type { Part } from "../../../apps/client/src/animation/assets";
import { placeOf, type Point } from "./arms";
import type { Torso } from "./figures";
import { markEnd } from "./hidden-ends";
import type { DrawnLimb } from "./limb-roots";
import type { Armed } from "./resting";
import { BONES } from "./skeleton";
import type { Placed } from "./stage";
import { BODY_ART_IN_RIG, type Studio } from "./studio";

/** Half as wide as each part is where it ends, in rig units (props/leg.ts;
 *  measured on the game's pictures of the tails). */
const LEG_HALF = 10 * BODY_ART_IN_RIG,
  TAIL_HALF = 4;
/** A leg or a tail begins a third of its width deep under its body: so much of
 *  its round end, to either side, is out of sight. (Its sides may come out
 *  sooner, along the body's edge.) */
const DEEP = Math.acos(1 / 3);
/** An arm from the front shows the round of its shoulder over its torso, as a
 *  shoulder is: only its joint has to be under it, this much of its half
 *  width, all the way round. (check-build.mts has the torso's side.) */
const JOINT = 0.2;
/** The top of a torso is this round, and so much of it is under the head: rig
 *  units and radians. */
const TOP = { round: 14, spread: 0.3 } as const;

const from = (a: Point, b: Point): Point => ({ x: b.x - a.x, y: b.y - a.y });
/** A limb a scene bent, right after it was drawn: only one that is whole ends
 *  anywhere (props/leg.ts). */
export function markLimb(
  studio: Studio,
  p: Placed,
  { who, part, lies, joints }: DrawnLimb,
) {
  if (lies !== "behind") return;
  const [root, bend, end] = joints,
    isLeg = part.startsWith("leg"),
    size = studio.sizeOf(p),
    straight = Math.hypot(bend.x - root.x, bend.y - root.y) < 0.01 * size;
  markEnd(studio, {
    ...{ who, part, at: root, size },
    half:
      size *
      (isLeg ? LEG_HALF : BONES[who as Armed].half * BODY_ART_IN_RIG * JOINT),
    spread: isLeg ? DEEP : Math.PI,
    goes: from(root, straight ? end : bend),
  });
}
/** A tail that goes that way from its root. */
export const markTail = (studio: Studio, p: Placed, at: Point, goes: Point) =>
  markEnd(studio, {
    ...{ who: p.id, part: "tail", at, goes, size: studio.sizeOf(p) },
    ...{ half: TAIL_HALF * studio.sizeOf(p), spread: DEEP },
  });
/** The top of that torso, right after it was drawn: its head covers it. */
export function markTorso(studio: Studio, p: Placed, torso: Torso) {
  const { bottom, high, turn } = torso,
    down = high - TOP.round,
    size = studio.sizeOf(p);
  const at = placeOf(studio, p, {
      x: bottom.x + Math.sin(turn) * down,
      y: bottom.y - Math.cos(turn) * down,
    }),
    seat = placeOf(studio, p, bottom);
  markEnd(studio, {
    ...{ who: p.id, part: "neck", at, goes: from(at, seat), size },
    ...{ half: TOP.round * size, spread: TOP.spread },
  });
}

/** A part of the rig, right after it was drawn. (From behind, the game itself
 *  has the tail over the body.) */
export function markRigPart(
  studio: Studio,
  p: Placed & { id: CharacterId },
  part: Part,
) {
  const { figures } = studio;
  if (!studio.ends || figures.facing(p.id) === "up") return;
  if (!figures.shows(p.id, part)) return;
  if (part === "body") return markTorso(studio, p, figures.torso(p.id));
  if (part === "tail") return markTail(studio, p, ...tailOf(studio, p));
  if (part !== "legL" && part !== "legR") return;
  const { x, y, turn } = figures.joint(p.id, part),
    at = placeOf(studio, p, { x, y }),
    foot = placeOf(studio, p, { x: x - Math.sin(turn), y: y + Math.cos(turn) });
  markEnd(studio, {
    ...{ who: p.id, part, at, goes: from(at, foot) },
    ...{ half: LEG_HALF * studio.sizeOf(p), spread: DEEP },
    size: studio.sizeOf(p),
  });
}
/** Its root, and the way it goes: straight out of the middle of its torso. */
export function tailOf(
  studio: Studio,
  p: Placed & { id: CharacterId },
): [root: Point, goes: Point] {
  const { bottom, high, turn } = studio.figures.torso(p.id),
    root = placeOf(studio, p, studio.figures.joint(p.id, "tail")),
    middle = placeOf(studio, p, {
      x: bottom.x + (Math.sin(turn) * high) / 2,
      y: bottom.y - (Math.cos(turn) * high) / 2,
    });
  return [root, from(middle, root)];
}
