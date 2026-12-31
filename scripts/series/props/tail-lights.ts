/**
 * What burns at a tail's tip shines by itself: when a room goes dark it never
 * goes out from one frame to the next. It ducks to a small dull bead that lights
 * nothing, goes where its tail goes, and grows from there again (the owner,
 * 29 Dec). Drawn over the finished light.
 */
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";
import { AS_DRAWN } from "../engine/tail-end";
import type { Tip } from "../engine/tails";
import { mix } from "../engine/time";
import { tipOfHanging } from "./cling";
import { tipInBall } from "./tail-ball";

export interface TailLight {
  /** How much of it is seen of itself, 0 to 1: the room's light does the rest. */
  bright: number;
  /** Its size, against the game's. */
  size: number;
  /** On its way with the tail to where its bearer is next: how far along, and
   *  how many times round that place. */
  goes?: { to: Placed; along: number; round?: number };
}

/** Where the tip of its tail is, however it holds that. */
function tipOf(studio: Studio, p: Placed): Tip {
  if (p.wound) return tipInBall(studio, p);
  if (p.clings) return tipOfHanging(studio, p, p.clings.tail);
  if (p.tail && studio.tails) return studio.tails.tipAt(studio, p, p.tail);
  throw new Error(`${p.id}: no scene says how its tail is`);
}
/** `along` the way from one place into the other, `round` it as it comes in. */
function onTheWay(from: Tip, to: Tip, along: number, round: number): Tip {
  const x = from.at.x - to.at.x,
    y = from.at.y - to.at.y,
    left = 1 - along,
    turn = round * 2 * Math.PI * along,
    [cos, sin] = [Math.cos(turn) * left, Math.sin(turn) * left],
    { end: fromEnd = AS_DRAWN } = from,
    { end: toEnd = AS_DRAWN } = to;
  return {
    at: { x: to.at.x + x * cos - y * sin, y: to.at.y + x * sin + y * cos },
    turn: mix(from.turn, to.turn, along),
    unit: mix(from.unit, to.unit, along),
    end: {
      heading: mix(fromEnd.heading, toEnd.heading, along),
      reach: mix(fromEnd.reach, toEnd.reach, along),
    },
  };
}
export function drawTailLight(
  studio: Studio,
  p: Placed,
  { bright, size, goes }: TailLight,
) {
  if (bright <= 0 || !studio.tails) return;
  const here = tipOf(studio, p),
    tip = goes
      ? onTheWay(here, tipOf(studio, goes.to), goes.along, goes.round ?? 0)
      : here;
  studio.c.globalAlpha = Math.min(1, bright);
  studio.tails.drawTipAlone(studio, p.id, tip, size);
  studio.c.globalAlpha = 1;
}
