/**
 * A prop in a paw. The arm stays where the game draws it, under the head and
 * the collar; the prop goes over the figure, and over the prop comes the same
 * arm once more, only round the paw, so the paw closes on the prop and the
 * shoulder lies under what it should.
 */
import type { Point } from "../v8/cast";
import { groupSpan } from "../v8/perform";

/** How far round the paw's middle the arm is over the prop, in art units. */
const HOLD = 9.5;

export function gripping(arm: "armL" | "armR", prop: string, paw: Point) {
  return (svg: string) => {
    const limb = groupSpan(svg, `fighter-${arm}`);
    const body = groupSpan(svg, "fighter-character");
    const close = body.end - "</g>".length;
    return (
      svg.slice(0, close) +
      prop +
      `<clipPath id="hold-${arm}"><circle shape-rendering="crispEdges" cx="${paw.x.toFixed(2)}" cy="${paw.y.toFixed(2)}" r="${HOLD}"/></clipPath>` +
      `<g clip-path="url(#hold-${arm})">${svg.slice(limb.start, limb.end)}</g>` +
      svg.slice(close)
    );
  };
}
