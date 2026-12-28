// Parts drawn about their own middle, set down elsewhere in the scene.
import {
  vec,
  type Vec,
} from "../../../../../apps/client/src/boss-redesign/kit/view";
import type { Part } from "../../scene";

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
