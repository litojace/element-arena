import { smooth, span } from "./fx-timing";
import type { G, KnockoutFinish } from "./knockout/finish";
import { royalBubble } from "./knockout/royal-bubble";
import { badHairDay } from "./knockout/bad-hair-day";
import { copycatSplat } from "./knockout/copycat-splat";
import { curtainCall } from "./knockout/curtain-call";
import { lightsOut } from "./knockout/lights-out";
import { napTime } from "./knockout/nap-time";
import { standIn } from "./knockout/stand-in";
import { woollyBoulder } from "./knockout/woolly-boulder";

/** Each finish by its item's id (packages/shared journey.ts STORY_KNOCKOUTS). */
export const KNOCKOUT_FINISHES: Readonly<Record<string, KnockoutFinish>> = {
  "woolly-boulder-finish": woollyBoulder,
  "royal-bubble-finish": royalBubble,
  "copycat-splat-finish": copycatSplat,
  "nap-time-finish": napTime,
  "curtain-call-finish": curtainCall,
  "lights-out-finish": lightsOut,
  "bad-hair-day-finish": badHairDay,
};

/** The pictures Reduce motion holds `share` (0..1) of the way through a
 * finish: one, or a soft fade from it to the one it rests on. */
export function heldPictures(
  finish: KnockoutFinish,
  share: number,
): readonly { at: number; alpha: number }[] {
  if (finish.rest === undefined) return [{ at: finish.still, alpha: 1 }];
  const k = smooth(span(share, 0.28, 0.48));
  return [
    { at: finish.still, alpha: 1 - k },
    { at: finish.rest, alpha: k },
  ].filter((p) => p.alpha > 0);
}

/** A thumbnail's picture `t` seconds in, over its stand-in if it has one. */
export function drawThumbnail(
  finish: KnockoutFinish,
  behind: G,
  front: G,
  t: number,
) {
  const { over } = finish;
  finish.full(behind, front, t, true, over);
  if (over)
    standIn(behind, over, {
      held: finish.hold?.(t),
      dim: finish.dim?.(t),
      lift: finish.lift?.(t),
    });
}

/** A thumbnail's loop: it opens on the held picture, which says what the
 * finish is, and stays on it most of the time; then it plays on from there
 * and again from the start (s). */
const HOLD = 2.4;
/** The moment a thumbnail shows `seconds` after it opened. */
export function finishLoop({ still, length }: KnockoutFinish, seconds: number) {
  const t = seconds % (HOLD + length);
  if (t < HOLD) return still;
  return (still + t - HOLD) % length;
}

const heldAt = (finish: KnockoutFinish, at: number) =>
  at >= 0 && at < finish.length ? finish.hold?.(at) : undefined;
/** One who leaves with the finish: up until it starts, and back after it. */
const satOn = (finish: KnockoutFinish, at: number) =>
  at < finish.length
    ? finish.hold?.(Math.max(0, at))
    : {
        asleep: 0,
        shown: smooth(span(at, finish.length + 0.15, finish.length + 0.45)),
      };

/** The Wardrobe stage's loop: down, the show over them, up again. */
const FALL = 0.35,
  SHOW = 0.5,
  UP = 2.5;
/**
 * `t` seconds into the stage's loop, whether your fighter is down and how
 * far the finish is in (null: not playing). Paused (Reduce motion): the
 * held picture.
 */
export function knockoutPreview(id: string, t: number, paused: boolean) {
  const finish = KNOCKOUT_FINISHES[id];
  if (!finish) return null;
  if (paused)
    return {
      finish,
      down: true,
      at: (finish.rest ?? finish.still) as number | null,
      held: finish.hold?.(finish.rest ?? finish.still),
    };
  const at = t - SHOW,
    playing = at >= 0 && at < finish.length;
  return {
    finish,
    down: t >= FALL && t < UP,
    at: playing ? at : null,
    held: finish.leaves ? satOn(finish, at) : heldAt(finish, at),
  };
}
