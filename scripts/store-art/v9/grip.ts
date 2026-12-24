/**
 * A prop in a paw. The arm stays where the game draws it, under the head and
 * the collar; the prop goes over the figure, less the part the paw is over,
 * so the paw closes on the prop.
 */
import type { Point } from "../v8/cast";
import { groupSpan } from "../v8/perform";

/** How far round the paw's middle the arm hides the prop, in art units. */
const HOLD = 9.5;
/** The art's box with room round it for a stand's foot. */
const ROOM = 'x="-100" y="-100" width="400" height="400"';

export function gripping(arm: "armL" | "armR", prop: string, paw: Point) {
  return (svg: string) => {
    const limb = groupSpan(svg, `fighter-${arm}`);
    const body = groupSpan(svg, "fighter-character");
    const close = body.end - "</g>".length;
    const id = `hold-${arm}`;
    return (
      svg.slice(0, close) +
      `<clipPath id="${id}-paw"><circle cx="${paw.x.toFixed(2)}" cy="${paw.y.toFixed(2)}" r="${HOLD}"/></clipPath>` +
      `<filter id="${id}-dark" filterUnits="userSpaceOnUse" ${ROOM}><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/></filter>` +
      `<mask id="${id}" maskUnits="userSpaceOnUse" ${ROOM}><rect ${ROOM} fill="#fff"/>` +
      `<g clip-path="url(#${id}-paw)"><g filter="url(#${id}-dark)">${svg.slice(limb.start, limb.end)}</g></g></mask>` +
      `<g mask="url(#${id})">${prop}</g>` +
      svg.slice(close)
    );
  };
}
