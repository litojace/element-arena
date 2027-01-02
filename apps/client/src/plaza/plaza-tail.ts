/**
 * A soft tail's sway and bend in the Plaza: the same tails bend as on the rig of
 * a battle and the Lobby, by the same rules (animation/tail-bend.ts), on the
 * Plaza's own clock. The bend never stops for a step or an emote, so its tip
 * makes no jump when one begins.
 */
import type { CharacterId } from "@arena/shared";
import { bentCopy } from "../animation/bent-sheet";
import { bendOf, tailLean } from "../animation/tail-bend";
import { SWAY } from "../animation/tail-sway";
import type { EmotePose } from "./plaza-emote-moves";
import type { PlazaRig, RigPart } from "./plaza-rig";

/** When it is: seconds on the scene's clock, and the body's own phase. */
interface Beat {
  time: number;
  phase: number;
}
/** How much of its beat passes in a second (radians). */
const PACE = 2.9;
const beatAt = ({ time, phase }: Beat) => time * PACE + phase;

/** How far a tail turns while it stands (radians). */
export const tailSwayAt = (beat: Beat) => Math.sin(beatAt(beat)) * SWAY;

/** Say in `pose` how its tail bends now. */
export function bendTail(
  { id, view }: { id: CharacterId; view: PlazaRig["view"] },
  pose: EmotePose,
  { calm, ...beat }: Beat & { calm?: boolean },
) {
  const bend = bendOf(id);
  pose.tailLean = bend && !calm ? tailLean(bend, view, beatAt(beat)) : 0;
  return pose;
}

/** Draw the tail `p` bent, its picture's place from the joint being `left`, `up`
 *  and its width `wide`. False if it isn't bent now: draw it as it is. */
export function drawBentTail(
  g: CanvasRenderingContext2D,
  { id }: { id: CharacterId },
  p: RigPart,
  { tailLean }: EmotePose,
  [left, up, wide, tall]: readonly [number, number, number, number],
) {
  const bend = bendOf(id),
    image = p.image as HTMLCanvasElement | undefined;
  if (!bend || !tailLean || !image) return false;
  // (It is trimmed: its rows are some of the whole picture's.)
  const copy = bentCopy(
    { image, x: 0, y: 0, w: image.width, h: image.height },
    bend,
    tailLean,
    { rows: [p.iy / p.bh, (p.iy + p.ih) / p.bh] },
  );
  if (!copy) return false;
  const size = wide / image.width;
  g.drawImage(
    copy.sheet,
    0,
    0,
    copy.wide,
    copy.h,
    left - copy.room * size,
    up,
    copy.wide * size,
    tall,
  );
  return true;
}
