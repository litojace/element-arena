import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { REDESIGN_HEAD_SHAPE } from "../champion-redesign/head-shape";
import { redesignOf } from "../champion-redesign/registry";
import { layerX, outlineBottom, outlineSpan, wrapBandLine } from "./head-fit";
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
 * A cloth headband: `today`'s drawing, or on a redesigned head a line `wide`
 * across that reaches both edges of the skull, its middle at y.
 */
export const headband = (
  k: Kit,
  y: number,
  color: string,
  wide: number,
  today: string,
) =>
  redesignOf(k.id) ? k.line(wrapBandLine(k, y, 0, 0, 1), color, wide) : today;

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
