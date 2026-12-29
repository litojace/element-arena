/**
 * Voltkit's body while its head is at a lid: the rig's own torso, legs, scarf
 * and wings, all of them on one line from its neck, however that leans. So
 * whatever shows beside the box joins the rest.
 */
import type { TailPose } from "../engine/tail-chain";
import type { Part } from "../../../apps/client/src/animation/assets";
import { TORSO, type Torso } from "../engine/figures";
import { ANKLE_FLAT, GROUND, HIPS } from "../engine/legs";
import { markLimb, markTail, markTorso } from "../engine/figure-ends";
import { lay } from "../engine/lay-parts";
import type { DrawnLimb } from "../engine/limb-roots";
import { placeOf, type ArmPart, type Point } from "../engine/arms";
import type { Armed } from "../engine/resting";
import { shoulderOn } from "../engine/shoulder";
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";
import { markFeet } from "../engine/subjects";
import { mix } from "../engine/time";
import { drawBentLeg } from "./leg";

/** How a body leans to its head, in the room's units. */
export interface LidBody {
  /** From where its head turns to where its own neck is. */
  x: number;
  y: number;
  /** Its lean, radians: below 0 its hips are to the right of its neck. */
  turn: number;
  /** How much of its height is seen: more than 1 as it reaches up. */
  deep: number;
  /** Its soles: the line they are flat on, and the middle between them. */
  soles: Point;
}
/** From back to front, as the rig has them. */
const LEGS = [
  ["legL", -1],
  ["legR", 1],
] as const;
const BEFORE_ARMS: readonly Part[] = ["body", "scarf"];

/** Half as wide as a foot's shadow, in rig units. */
const FOOT_SHADE = 9;
/** Its hips are so far in from the rig's own joints and up from them, in rig
 *  units: a thigh begins well inside the torso, however that leans. */
const HIP = { in: 3.2, up: 4.2 } as const;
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
export function drawChest(studio: Studio, p: Placed, at: Laid) {
  if (studio.ends) {
    layOnBody(studio, p, at, ["body"]);
    markTorso(studio, p, torsoOf(studio, p, at));
  }
  layOnBody(studio, p, at, BEFORE_ARMS);
}

/** Its legs, each whole from inside its torso to a foot that stays where it
 *  stands: as the body leans or lifts, the thigh goes with it. */
function drawLegs(studio: Studio, p: Placed, { neck, body }: Laid) {
  const { c } = studio,
    size = studio.sizeOf(p),
    { soles } = body;
  for (const [leg, side] of LEGS) {
    const joint = fromNeck(studio, p, leg),
      hip = onBody(size, neck, body, {
        x: joint.x - side * HIP.in,
        y: joint.y - HIP.up,
      }),
      ankle = {
        x: soles.x + side * HIPS.front * size,
        y: soles.y + (ANKLE_FLAT - GROUND) * size,
      },
      knee = {
        x: mix(hip.x, ankle.x, 0.5),
        y: mix(hip.y, ankle.y, 0.5),
      };
    studio.contactShadow(ankle.x, soles.y, FOOT_SHADE * size, 0.6);
    drawBentLeg(c, {
      ...({
        who: "voltkit",
        lies: "behind",
        toes: 0,
        sole: 0,
        oneLine: true,
      } as const),
      ...{ from: hip, elbow: knee, paw: ankle, size },
    });
    const limb = hiddenLimb(leg, [hip, knee, ankle]);
    studio.limbsDrawn.push(limb);
    markLimb(studio, p, limb);
  }
}
/** Its body, with what `arms` draws between its back and its torso. */
export function drawLidBody(
  studio: Studio,
  p: Placed,
  { tail, ...at }: Laid & { tail: TailPose },
  arms: () => void,
) {
  const { c, tails } = studio,
    { neck, body } = at,
    size = studio.sizeOf(p),
    root = onBody(size, neck, body, fromNeck(studio, p, "tail"));
  if (!tails) throw new Error("Its tail bends, and no film asked for tails");
  tails.drawRooted(
    studio,
    {
      ...{ id: p.id, at: root, turn: 0, size, out: 0 },
      // (It goes off behind what its feet stand on.)
      under: Infinity,
    },
    tail,
  );
  const { x, y } = onBody(size, neck, body, {
    ...fromNeck(studio, p, "body"),
  });
  markTail(studio, p, root, { x: root.x - x, y: root.y - y });
  drawLegs(studio, p, at);
  layOnBody(studio, p, at, ["wings"]);
  arms();
  drawChest(studio, p, at);
  markFeet(studio, p, body.soles);
  // (For whoever looks at how it is built: engine/construction.ts.)
  studio.built?.push({
    ...{ p, view: c.getTransform(), torso: torsoOf(studio, p, at) },
  });
}
/** Its torso, as the rig tells of one that it stands itself. */
function torsoOf(studio: Studio, p: Placed, { neck, body }: Laid): Torso {
  const size = studio.sizeOf(p),
    { over, under, back, belly } = TORSO.front,
    joint = fromNeck(studio, p, "body"),
    seat = onBody(size, neck, body, { x: joint.x, y: joint.y + under }),
    foot = placeOf(studio, p, { x: 0, y: 0 });
  return {
    bottom: { x: (seat.x - foot.x) / size, y: (seat.y - foot.y) / size },
    high: (over + under) * body.deep,
    ...{ back, belly, turn: body.turn },
  };
}
