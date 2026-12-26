/**
 * An angler's paws as their body is drawn: which has the rod and which takes
 * the fish, how each arm is held, where its paw is, and that paw drawn once
 * more over what it holds (the rod: plaza-rod-hand.ts; a caught fish:
 * plaza-catch-hand.ts). Their pictures: plaza-hands-paint.ts.
 */
import type { CharacterId } from "@arena/shared";
import {
  PLAZA_DOCK,
  PLAZA_FISHING,
} from "../../../../packages/shared/src/plaza";
import {
  freePaw,
  mirroredArm,
  plazaArms,
  plazaDesign,
  type Arm,
  type ArmPose,
} from "./plaza-arms";
import { PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP } from "./plaza-cosmetics";
import type { AnglerPose, EmotePose } from "./plaza-emote-moves";
import type { FigureLook } from "./plaza-figure";
import { drawMitt } from "./plaza-mitt";
import { drawPlazaRig, rigArms, rigScale, type PlazaRig } from "./plaza-rig";

export interface Point {
  x: number;
  y: number;
}
/** The way an angler faces: toward the bobber. */
export const ROD_SIDE = PLAZA_FISHING.bobber.x >= PLAZA_DOCK.stand.x ? 1 : -1;

/** Which paw is nearer the water: the free one, or the other for a robe that
 *  is never mirrored (plaza-one-way.ts). */
export const rodPaw = (rig: { oneWay: boolean }, face = ROD_SIDE): Arm =>
  rig.oneWay && face > 0 ? "armR" : "armL";
/** The paw that takes the fish: the one the rod is not in. */
export const fishPaw = (rig: { oneWay: boolean }): Arm =>
  rodPaw(rig) === "armL" ? "armR" : "armL";

/** What `pose` says of the angler's paws, to write in. (Poses are kept from
 *  frame to frame, and a robe put on may change which paw has the rod.) */
export function anglerOf(rig: PlazaRig, pose: EmotePose): AnglerPose {
  const angler = (pose.angler ??= { rod: "armL", lift: null, fish: null });
  angler.rod = rodPaw(rig);
  return angler;
}

const HALF = 100;
/** On the art: how far out from the body's middle, on this arm's side. */
export const outward = (arm: Arm, x: number) =>
  arm === "armR" ? x - HALF : HALF - x;

/** The paw of `arm` on the art (art units), as `pose` holds it; where it rests
 *  until its picture is painted. `up`: that much of the way to its cuff. */
function pawOnArt(id: CharacterId, look: FigureLook, arm: Arm, up = 0): Point {
  const { rig, pose } = look.rig ?? {},
    part = rig?.parts.find((p) => p.arm === arm),
    hand = rig?.hands?.[arm];
  if (rig && pose && part && hand)
    return onArm(rigArms(rig, pose)[arm], part, {
      x: part.bx + hand.paw.x + hand.bare.x * up,
      y: part.by + hand.paw.y + hand.bare.y * up,
    });
  const design = plazaDesign(id),
    rest = (design && freePaw(id, design, RESTING)) || USUAL;
  // The art is the same either side of its middle.
  return arm === "armR" ? { ...rest, x: 2 * HALF - rest.x } : rest;
}
const RESTING: ArmPose = { x: 0, rotation: 0, scaleY: 1, raised: false },
  USUAL: Point = { x: 71.5, y: 152.5 };
/** Where drawPlazaRig takes a point of an arm (art units, before it moves). */
function onArm(
  { x, rotation, scaleY }: ArmPose,
  { jx, jy }: { jx: number; jy: number },
  at: Point,
): Point {
  const dx = at.x - jx,
    dy = (at.y - jy) * scaleY,
    cos = Math.cos(rotation),
    sin = Math.sin(rotation);
  return {
    x: jx + 2 * x + dx * cos - dy * sin,
    y: jy + dx * sin + dy * cos,
  };
}

/** A point of the art on the body drawn as `look` (Plaza px). */
export function onBody(look: FigureLook, at: Point): Point {
  const { A, tx, ty } = rigScale(PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP),
    { sx, sy, x, y } = look.rig?.pose ?? { sx: 1, sy: 1, x: 0, y: 0 },
    out = tx(at.x) * sx + x * 2 * A;
  return {
    x: look.x + (look.face > 0 ? -out : out),
    y: look.feet + ty(at.y) * sy + y * 2 * A,
  };
}
/** The middle of a paw of `id`, drawn as `look` (Plaza px). */
export const pawAt = (id: CharacterId, look: FigureLook, arm: Arm, up = 0) =>
  onBody(look, pawOnArt(id, look, arm, up));

/** The arm that holds the rod: either one lifts as the free one does. */
export function liftedArm(rig: PlazaRig, arm: Arm, lift: number): ArmPose {
  const { armL } = plazaArms(
    {
      view: rig.view,
      redesign: rig.redesign,
      drawn: { armL: !!rig.hands?.[arm]?.raised, armR: false },
      holds: false,
      mirrored: rig.mirrorArms,
    },
    { armL: lift, armR: 0, tilt: 0 },
  );
  return arm === "armR" ? mirroredArm(armL) : armL;
}

/** How high on the art a paw takes the fish. */
const FISH_Y = 148;
/** The arm that takes the fish, from `rest` in across the belly: `held` 0 to
 *  1. Its paw comes to the fish's height, on its own side of the body. */
export function claspingArm(
  rig: PlazaRig,
  arm: Arm,
  rest: ArmPose,
  held: number,
): ArmPose {
  const hand = rig.hands?.[arm],
    part = rig.parts.find((p) => p.arm === arm);
  if (!hand || !part) return rest;
  const { jx, jy } = part,
    dx = part.bx + hand.paw.x - jx,
    dy = part.by + hand.paw.y - jy,
    inward = arm === "armR" ? -1 : 1,
    long = Math.hypot(dx, dy),
    down = Math.min(1, (FISH_Y - jy) / long),
    // From its own way to that way, both as angles in from straight down.
    turn = Math.acos(down) - Math.atan2(dx * inward, dy);
  return {
    x: rest.x * (1 - held),
    rotation: rest.rotation + (-inward * turn - rest.rotation) * held,
    scaleY: 1,
    raised: hand.raised,
  };
}

/** A box in Plaza px, turned: its middle, the way it runs, its reach back,
 *  forward and to either side. */
export interface Under extends Point {
  along: Point;
  back: number;
  out: number;
  half: number;
}
/** The arm again over what it holds, only where that is (`under`; null:
 *  nothing yet): past it the arm is as it was drawn, behind what covers it.
 *  Then its paw, closed. */
export function drawPawOver(
  g: CanvasRenderingContext2D,
  look: FigureLook,
  arm: Arm,
  at: Point,
  under: Under | null,
  haft: Point,
) {
  // (A picture, until its parts are painted: what it holds lies on it.)
  const hand = look.rig?.rig.hands?.[arm];
  if (!look.rig || !hand) return;
  if (under) drawArmOver(g, look.rig, look, arm, under);
  if (!hand.mitt) return;
  // The knuckles are outside, the fingertips on the belly's side
  // (closed-paw.ts, `gripOf`).
  const right = (arm === "armR") !== look.face > 0;
  // (The arm by itself is still behind the body.)
  const cuff = under && pawAt(look.rig.rig.id, look, arm, 1);
  drawMitt(
    g,
    hand.mitt,
    { at, haft, cuff, left: !right },
    PLAZA_SPRITE_PX / 200,
  );
}
function drawArmOver(
  g: CanvasRenderingContext2D,
  { rig, pose }: NonNullable<FigureLook["rig"]>,
  look: FigureLook,
  arm: Arm,
  { x: ux, y: uy, along, back, out, half }: Under,
) {
  g.save();
  g.beginPath();
  for (const [x, y] of [
    [-back, -half],
    [out, -half],
    [out, half],
    [-back, half],
  ])
    g.lineTo(ux + along.x * x - along.y * y, uy + along.y * x + along.x * y);
  g.closePath();
  g.clip();
  drawPlazaRig(
    g,
    rig,
    pose,
    look.x,
    look.feet,
    PLAZA_SPRITE_PX,
    PLAZA_SPRITE_TOP,
    look.face,
    arm,
  );
  g.restore();
}
