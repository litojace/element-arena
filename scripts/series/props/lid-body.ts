/**
 * Voltkit's body behind the box while its head lies on the lid: the rig's own
 * torso, legs, scarf and wings, all of them on one line from its neck, bent
 * forward and leaning. So whatever shows beside the box joins the rest.
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import { TORSO, type Torso } from "../engine/figures";
import { lay } from "../engine/lay-parts";
import type { DrawnLimb } from "../engine/limb-roots";
import { placeOf, type ArmPart, type Point } from "../engine/arms";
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
}
/** From back to front, as the rig has them. */
const LEGS = ["legL", "legR"] as const satisfies readonly Part[];
const BEFORE_ARMS: readonly Part[] = ["body", "scarf"];

/** Where it stands on the table, behind the box. */
const STANDS = 555;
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
/** Where an arm or a leg of that body begins. */
export const jointAt = (
  studio: Studio,
  p: Placed,
  neck: Point,
  body: LidBody,
  limb: ArmPart | (typeof LEGS)[number],
): Point => onBody(studio.sizeOf(p), neck, body, fromNeck(studio, p, limb));

/** How it is noted down for whoever looks: its root is under the torso. */
export const hiddenLimb = (
  part: DrawnLimb["part"],
  joints: DrawnLimb["joints"],
): DrawnLimb => ({
  ...({ who: "voltkit", long: 1, lies: "behind", overBody: false } as const),
  ...{ part, joints },
});
/** Its body, with what `arms` draws between its back and its torso. */
export function drawLidBody(
  studio: Studio,
  p: Placed,
  { neck, body, tail }: { neck: Point; body: LidBody; tail: number },
  arms: () => void,
) {
  const { c } = studio,
    size = studio.sizeOf(p);
  const laid = (parts: readonly Part[]) => {
    c.save();
    c.translate(neck.x + body.x, neck.y + body.y);
    c.rotate(body.turn);
    c.scale(1, body.deep);
    lay(studio, p, parts, "head");
    c.restore();
  };
  const feet = LEGS.map((leg) => ({
    leg,
    x: jointAt(studio, p, neck, body, leg).x,
    y: STANDS - FOOT.under * size,
  }));
  for (const { x } of feet)
    studio.contactShadow(x, STANDS, FOOT.wide * size, 0.6);
  const layAt = (part: Part, at: Point, turn = 0) => {
    c.save();
    c.translate(at.x, at.y);
    c.rotate(turn);
    lay(studio, p, [part], part);
    c.restore();
  };
  layAt("tail", onBody(size, neck, body, fromNeck(studio, p, "tail")), tail);
  // (Flat on the wood, however the body over them leans.)
  for (const { leg, ...at } of feet) {
    layAt(leg, at);
    const hip = jointAt(studio, p, neck, body, leg);
    const sole = { x: at.x, y: STANDS };
    studio.limbsDrawn.push(hiddenLimb(leg, [hip, at, sole]));
  }
  laid(["wings"]);
  arms();
  laid(BEFORE_ARMS);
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
