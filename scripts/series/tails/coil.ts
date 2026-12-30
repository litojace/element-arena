/** Coilemur's tail as a soft one: the film draws it on any line
 *  (props/coil-tail.ts), so here it takes the same `TailPose` as the rest. */
import type { Facing } from "../../../apps/client/src/animation/controller";
import { COILEMUR_TAIL_BEHIND } from "../../../apps/client/src/champion-redesign/plush/coilemur";
import { placeOf } from "../engine/arms";
import { GROUND } from "../engine/legs";
import { ALL_PARTS } from "../engine/parts-shown";
import type { Placed } from "../engine/stage";
import { BODY_ART_IN_RIG, type Studio } from "../engine/studio";
import {
  chainOf,
  posed,
  type Station,
  type TailPose,
} from "../engine/tail-chain";
import { tailSide } from "../engine/tails";
import { CURLED, drawCoil } from "../episodes/ep3/props/coil-tail";

/** As it is at rest: the film's own; from behind the game's, whose first
 *  stretch lies on the back. */
const AT_REST = { spine: chainOf(CURLED.spine), still: 0 },
  BEHIND = { spine: chainOf(COILEMUR_TAIL_BEHIND), still: 0.16 };
export const coilAtRest = (facing: Facing) =>
  facing === "up" ? BEHIND : AT_REST;
/** Its figure without the tail that can't bend. */
export const NO_TAIL = ALL_PARTS.filter((part) => part !== "tail");

/** Where it starts in the picture, and how far under that, in art units, the
 *  level ground is. */
export function coilRoot(studio: Studio, p: Placed) {
  const joint = studio.figures.joint(p.id, "tail"),
    at = placeOf(studio, p, joint);
  return {
    at,
    out: joint.x,
    under: (GROUND + (p.rise ?? 0) - joint.y) / BODY_ART_IN_RIG,
  };
}
export const coilHeld = (facing: Facing, pose: TailPose, under: number) => {
  const { spine, still } = coilAtRest(facing);
  return posed(spine, pose, { under }, still);
};
/** Drawn from its figure's joint, on whichever side its tail goes. */
export function drawSoftCoil(studio: Studio, p: Placed, pose: TailPose) {
  const { c } = studio,
    facing = studio.figures.facing(p.id),
    { at, under } = coilRoot(studio, p),
    unit = studio.sizeOf(p) * BODY_ART_IN_RIG,
    chain = coilHeld(facing, pose, under);
  c.save();
  c.translate(at.x, at.y);
  c.scale(unit * tailSide(facing), unit);
  drawCoil(c, { ...CURLED, spine: lineOf(chain) });
  c.restore();
  return chain;
}
/** So many of its stations are enough for its curve. */
const EVERY = 4;
const lineOf = (chain: readonly Station[]) =>
  chain
    .filter((_, i) => i % EVERY === 0)
    .map(({ x, y, half }) => [x, y, half] as const);
