// Parts put where they hang: each is modeled about its own joint.
import { add, vec, type Vec } from "../kit/view";
import { REAR } from "../cragmuff/rear";
import type { Part } from "../sculpt/scene";
import { posed } from "../sculpt/shapes";

type Turn = Parameters<typeof posed>[1];

/** The part with its own origin at `at`, turned about it. */
export function put(part: Part, at: Vec, turn: Turn = {}): Part {
  const { own, field } = posed(at, turn);
  return {
    ...part,
    field: field(part.field),
    paint: (h) => part.paint({ ...h, p: own(h.p.x, h.p.y, h.p.z) }),
  };
}
/** The body turned nose up about its hind hips, as it rears. */
export const reared = (part: Part, hindHip: Vec): Part => {
  const pivot = vec(0, hindHip.y, hindHip.z),
    { own, field } = posed(pivot, { tip: -REAR }),
    about = (p: Vec) => add(p, pivot);
  return {
    ...part,
    field: field((x, y, z) =>
      part.field(x + pivot.x, y + pivot.y, z + pivot.z),
    ),
    paint: (h) => part.paint({ ...h, p: about(own(h.p.x, h.p.y, h.p.z)) }),
  };
};
/** Parts that only throw their shade here, or that hide what is behind them. */
export const elsewhere = (
  how: NonNullable<Part["elsewhere"]>,
  parts: Part[],
): Part[] => parts.map((part) => ({ ...part, elsewhere: how }));
