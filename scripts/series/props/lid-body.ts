/**
 * Voltkit's body while its head is at a lid: the rig's own torso, legs, scarf
 * and wings, all of them on one line from its neck, however that leans. So
 * whatever shows beside the box joins the rest.
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import { TORSO, type Torso } from "../engine/figures";
import { lay } from "../engine/lay-parts";
import type { DrawnLimb } from "../engine/limb-roots";
import { placeOf, type ArmPart, type Point } from "../engine/arms";
import type { Armed } from "../engine/resting";
import { shoulderOn } from "../engine/shoulder";
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";

/** How a body leans to its head, in the room's units. */
export interface LidBody {
  /** From where its head turns to where its own neck is. */
  x: number;
  y: number;
  /** Its lean, radians: below 0 its hips are to the right of its neck. */
  turn: number;
  /** How much of its height is seen: more than 1 as it reaches up. */
  deep: number;
  /** Its legs: the line its soles are flat on, or how they hang, radians. */
  legs: { stand: number } | { hang: number };
}
/** From back to front, as the rig has them. */
const LEGS = ["legL", "legR"] as const satisfies readonly Part[];
const BEFORE_ARMS: readonly Part[] = ["body", "scarf"];

/** A foot, from its leg's joint, in rig units. */
const FOOT = { under: 8.2, wide: 9 } as const;

/** A place on that body, `at` from its neck in rig units, in the room's. */
function onBody(size: number, neck: Point, body: LidBody, at: Point): Point {
  const x = at.x * size,
    y = at.y * size * body.deep,
    [sin, cos] = [Math.sin(body.turn), Math.cos(body.turn)];
  return {
    x: neck.x + body.x + x * cos - y * sin,
    y: neck.y + body.y + x * sin + y * cos,
  };
}
/** Where a part of it turns, from its neck, in rig units. */
function fromNeck({ figures }: Studio, p: Placed, part: Part): Point {
  const neck = figures.joint(p.id, "head"),
    joint = figures.joint(p.id, part);
  return { x: joint.x - neck.x, y: joint.y - neck.y };
}
type Leg = (typeof LEGS)[number];
/** Where a leg of that body begins. */
const hipAt = (
  studio: Studio,
  p: Placed,
  neck: Point,
  body: LidBody,
  leg: Leg,
): Point => onBody(studio.sizeOf(p), neck, body, fromNeck(studio, p, leg));
/** Where an arm does: at the one joint it has in every shot. */
export function shoulderAt(
  studio: Studio,
  p: Placed,
  neck: Point,
  body: LidBody,
  arm: ArmPart,
): Point {
  const { figures } = studio,
    own = figures.joint(p.id, "head"),
    joint = shoulderOn(figures, p.id as Armed, arm);
  return onBody(studio.sizeOf(p), neck, body, {
    x: joint.x - own.x,
    y: joint.y - own.y,
  });
}

/** How it is noted down for whoever looks: its root is under the torso. */
export const hiddenLimb = (
  part: DrawnLimb["part"],
  joints: DrawnLimb["joints"],
): DrawnLimb => ({
  ...({ who: "voltkit", long: 1, lies: "behind", overBody: false } as const),
  ...{ part, joints },
});
interface Laid {
  neck: Point;
  body: LidBody;
}
/** Those parts of it that go with its torso. */
function layOnBody(
  studio: Studio,
  p: Placed,
  { neck, body }: Laid,
  parts: readonly Part[],
) {
  const { c } = studio;
  c.save();
  c.translate(neck.x + body.x, neck.y + body.y);
  c.rotate(body.turn);
  c.scale(1, body.deep);
  lay(studio, p, parts, "head");
  c.restore();
}
/** Its torso and its scarf: over the shoulders of its arms. */
export const drawChest = (studio: Studio, p: Placed, at: Laid) =>
  layOnBody(studio, p, at, BEFORE_ARMS);

/** Its legs, flat on what they stand on however the body over them leans; or
 *  hanging from it. */
function drawLegs(studio: Studio, p: Placed, { neck, body }: Laid) {
  const { c } = studio,
    size = studio.sizeOf(p),
    { legs } = body;
  for (const leg of LEGS) {
    const hip = hipAt(studio, p, neck, body, leg),
      long = FOOT.under * size;
    const stands = "stand" in legs,
      turn = stands ? 0 : legs.hang,
      from = stands ? { x: hip.x, y: legs.stand - long } : hip,
      sole = {
        x: from.x - Math.sin(turn) * long,
        y: from.y + Math.cos(turn) * long,
      };
    if (stands) studio.contactShadow(sole.x, sole.y, FOOT.wide * size, 0.6);
    c.save();
    c.translate(from.x, from.y);
    c.rotate(turn);
    lay(studio, p, [leg], leg);
    c.restore();
    const middle = { x: (hip.x + sole.x) / 2, y: (hip.y + sole.y) / 2 };
    studio.limbsDrawn.push(hiddenLimb(leg, [hip, middle, sole]));
  }
}
/** Its body, with what `arms` draws between its back and its torso. */
export function drawLidBody(
  studio: Studio,
  p: Placed,
  { tail, ...at }: Laid & { tail: number },
  arms: () => void,
) {
  const { c } = studio,
    { neck, body } = at,
    root = onBody(studio.sizeOf(p), neck, body, fromNeck(studio, p, "tail"));
  c.save();
  c.translate(root.x, root.y);
  c.rotate(tail);
  lay(studio, p, ["tail"], "tail");
  c.restore();
  drawLegs(studio, p, at);
  layOnBody(studio, p, at, ["wings"]);
  arms();
  drawChest(studio, p, at);
  noteBuilt(studio, p, neck, body);
}
/** For whoever looks at how it is built (engine/construction.ts). */
function noteBuilt(studio: Studio, p: Placed, neck: Point, body: LidBody) {
  if (!studio.built) return;
  const size = studio.sizeOf(p),
    { over, under, back, belly } = TORSO.front,
    joint = fromNeck(studio, p, "body"),
    seat = onBody(size, neck, body, { x: joint.x, y: joint.y + under }),
    foot = placeOf(studio, p, { x: 0, y: 0 });
  const torso: Torso = {
    bottom: { x: (seat.x - foot.x) / size, y: (seat.y - foot.y) / size },
    high: (over + under) * body.deep,
    ...{ back, belly, turn: body.turn },
  };
  studio.built.push({ p, view: studio.c.getTransform(), torso });
}
