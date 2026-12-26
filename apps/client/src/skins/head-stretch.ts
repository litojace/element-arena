import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { REDESIGN_HEAD_SHAPE } from "../champion-redesign/head-shape";
import { redesignOf } from "../champion-redesign/registry";
import {
  clearOfHead,
  headSpan,
  layerX,
  outlineBottom,
  outlineSpan,
} from "./head-fit";
import { HEAD_ROW_STEP, HEAD_SHAPE, type HeadOutline } from "./head-shape";
import type { Kit } from "./modern-designs";

/** A skull's box: its width at the brow (a muzzle doesn't count), top to chin. */
function skullBox(o: HeadOutline, side: number) {
  const span = outlineSpan(o, o.brow).map((x) => layerX({ side }, x));
  // From the front and behind a head is even: a ribbon out on one side isn't it.
  const half = Math.min(100 - span[0], span[1] - 100);
  const [left, right] = side ? span : [100 - half, 100 + half];
  return {
    cx: (left + right) / 2,
    width: right - left,
    top: o.top,
    height: outlineBottom(o) - o.top,
  };
}

/**
 * What goes round a whole head (a glass helmet), drawn for today's head: as it
 * was, or stretched from that skull onto a redesigned one's.
 */
export function stretchedToHead(id: CharacterId, dir: Facing, svg: string) {
  if (!redesignOf(id)) return svg;
  const side = dir === "left" || dir === "right" ? 1 : 0;
  const was = skullBox(HEAD_SHAPE[id][dir], side),
    now = skullBox(REDESIGN_HEAD_SHAPE[id][dir], side);
  const sx = now.width / was.width,
    sy = now.height / was.height;
  const numbers = [
    sx,
    0,
    0,
    sy,
    now.cx - sx * was.cx,
    now.top - sy * was.top,
  ].map((v) => +v.toFixed(4));
  return `<g transform="matrix(${numbers.join(" ")})">${svg}</g>`;
}

/**
 * For what is tied round the head at a fixed width (a bandana, goggles, their
 * knot): `ends` are its left and right end in today's drawing, at height y.
 * On a redesigned head both reach the skull's edges: `fit` a drawing, or ask
 * where a point of it went (`at`). Today both change nothing.
 */
export function tiedRound(
  k: Pick<Kit, "id" | "side" | "back">,
  y: number,
  ends: readonly [number, number],
) {
  if (!redesignOf(k.id))
    return { fit: (svg: string) => svg, at: (x: number) => x };
  const [left, right] = headSpan(k, y).map((x) => layerX(k, x));
  const wide = (right - left - 2 * EDGE) / (ends[1] - ends[0]);
  const shift = left + EDGE - wide * ends[0];
  return {
    fit: (svg: string) =>
      `<g transform="matrix(${+wide.toFixed(4)} 0 0 1 ${+shift.toFixed(2)} 0)">${svg}</g>`,
    at: (x: number) => +(shift + wide * x).toFixed(1),
  };
}
/** How far inside the head's outline a tied piece ends (its line has width). */
const EDGE = 1;

/**
 * How much lower a redesigned head hangs than today's, seen from behind: a
 * collar or clasp at the nape moves down by it (and one measured row more, as
 * outlines are read every HEAD_ROW_STEP units), to stay below the head.
 */
export const napeDrop = (id: CharacterId) =>
  redesignOf(id)
    ? Math.max(
        0,
        outlineBottom(REDESIGN_HEAD_SHAPE[id].up) +
          HEAD_ROW_STEP -
          outlineBottom(HEAD_SHAPE[id].up),
      )
    : 0;

/**
 * Where a piece slung on the back shows past the head (clearOfHead): today's
 * spot, or on a redesigned champion moved out until the wider head clears it.
 */
export const pastNewHead = (
  k: Pick<Kit, "id" | "side" | "back">,
  x: number,
  y: number,
  s: number,
  reach: number,
) => (redesignOf(k.id) ? clearOfHead(k, x, y, s, reach) : x);

/**
 * In profile, where a strap that starts at the face ends: at the back of a
 * redesigned skull, or at `x` as today.
 */
export const strapEnd = (
  k: Pick<Kit, "id" | "side" | "back">,
  y: number,
  x: number,
) => {
  if (!redesignOf(k.id) || !k.side) return x;
  const [left, right] = headSpan(k, y);
  return +layerX(k, k.side < 0 ? right - EDGE : left + EDGE).toFixed(1);
};
