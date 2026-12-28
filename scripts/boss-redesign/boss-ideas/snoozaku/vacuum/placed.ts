// Parts drawn about their own middle, set down elsewhere in the scene.
import {
  vec,
  type Vec,
  type View,
} from "../../../../../apps/client/src/boss-redesign/kit/view";
import type { Part } from "../../scene";
import { posed } from "../../shapes";

/** `own` gives a point of the scene as the parts know it. */
export const placed = (parts: Part[], own: (p: Vec) => Vec): Part[] =>
  parts.map((part) => ({
    ...part,
    field: (x, y, z) => {
      const p = own(vec(x, y, z));
      return part.field(p.x, p.y, p.z);
    },
    paint: (h) => part.paint({ ...h, p: own(h.p) }),
  }));

/** A body tipped by `roll` about its foot: for its parts, and for what is painted on it. */
export function leaning(foot: Vec, roll: number, view: View) {
  const there = posed(foot, { roll }),
    back = posed(vec(0, 0, 0), { roll: -roll });
  return {
    /** A point of the scene, as the body knows it. */
    own(p: Vec) {
      const q = there.own(p.x, p.y, p.z);
      return vec(q.x + foot.x, q.y + foot.y, q.z + foot.z);
    },
    /** Where a point of the body shows. */
    on(p: Vec) {
      const q = back.own(p.x - foot.x, p.y - foot.y, p.z - foot.z);
      return view.at(vec(q.x + foot.x, q.y + foot.y, q.z + foot.z));
    },
  };
}
