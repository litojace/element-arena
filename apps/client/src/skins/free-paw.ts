import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import { REAR_ARMS_MIRRORED } from "../creature-profile";

/**
 * The paw a redesigned champion strikes and waves less with, on the viewer's
 * left from the front: a costume's tall thing (an umbrella) is held up in it,
 * so the other is free for its moves and for what it carries of its own.
 */
type Point = readonly [x: number, y: number];
export interface FreePaw {
  arm: "armL" | "armR";
  /** The middle of the fist, in the finished picture. */
  at: Point;
  /** Which way is out from the body: -1 the picture's left, 1 its right. */
  out: 1 | -1;
}
/** In profile, behind the body: a far paw that doesn't show. */
const HIDDEN: Point = [92, 155];
const across = ([x, y]: Point): Point => [200 - x, y];

export function freePaw({
  id,
  back,
  side,
}: {
  id: CharacterId;
  back: boolean;
  /** Which way it faces in profile: -1 left, 1 right; else 0. */
  side: number;
}): FreePaw {
  const paw = redesignOf(id)?.freePaw;
  if (!paw) throw new Error(`${id} says no free paw (Redesign.freePaw)`);
  if (side) {
    const at = paw.left ?? HIDDEN;
    return side < 0
      ? { arm: "armL", at, out: 1 }
      : { arm: "armL", at: across(at), out: -1 };
  }
  // Arms drawn mirrored from behind are given as in front.
  return back && !REAR_ARMS_MIRRORED.has(id)
    ? { arm: "armR", at: across(paw.down), out: 1 }
    : { arm: "armL", at: paw.down, out: -1 };
}

const HELD_UP = 'data-held-up="1"';
/**
 * A thing held up beside the head: the paw round it stays low in a cheer, a
 * wave or a strike (animation/assets.ts `holdsUp`), or it would tip over.
 */
export const heldUp = (svg: string) => `<g ${HELD_UP}>${svg}</g>`;
/** An arm drawn with the body it plays before: it lets go with the paws
 *  (plaza/plaza-empty-paw.ts). */
export const playing = (svg: string) => `<g data-playing="1">${svg}</g>`;
export const isHeldUp = (svg: string) => svg.includes(HELD_UP);
