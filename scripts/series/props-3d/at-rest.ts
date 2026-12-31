/** How the library's things lie still, by name (rests.json: how each was held
 *  as it was let go), and where one of their grips is in a picture. */
import {
  bodyOf,
  held,
  restOf,
  setDown,
  type Laid,
  type Rest,
} from "./engine/rest";
import type { View } from "./engine/view";
import { thingNamed, type ThingName } from "./library";
import RESTS from "./rests.json";

const NAMED: Partial<Record<string, Record<string, View>>> = RESTS;
export const restsOf = (name: ThingName) => Object.keys(NAMED[name] ?? {});
/** Its view, how high its middle is and where its shadow goes. */
export function restNamed(name: ThingName, rest: string, laid?: Laid): Rest {
  const from = NAMED[name]?.[rest];
  if (!from)
    throw new Error(
      `${name} has no rest "${rest}": it has ${restsOf(name).join(", ") || "none"}`,
    );
  return restOf(thingNamed(name), from, laid);
}
/** Held at a view of its own, its lowest place on the floor: dragged, or as it
 *  first touches. */
export const touchingDown = (name: ThingName, view: View, laid?: Laid) =>
  setDown(thingNamed(name), view, laid);

/** In cm in the picture from its drawing's middle, right and down, and how near. */
export function gripIn(name: ThingName, grip: string, view: View) {
  const { grips = {}, unit } = thingNamed(name),
    spot = grips[grip];
  if (!spot)
    throw new Error(
      `${name} has no grip "${grip}": it has ${Object.keys(grips).join(", ") || "none"}`,
    );
  const [x, up, near] = held(view)([
    spot[0] * unit,
    spot[1] * unit,
    spot[2] * unit,
  ]);
  return { x, y: -up, near };
}
/** Its whole size in cm as it stands: across, up and deep, and its weight's
 *  middle, from its drawing's. */
export function measured(name: ThingName) {
  const { points, weight } = bodyOf(thingNamed(name)),
    size = ([0, 1, 2] as const).map((k) => {
      const all = points.map((p) => p[k]);
      return (
        all.reduce((a, b) => Math.max(a, b)) -
        all.reduce((a, b) => Math.min(a, b))
      );
    });
  return { size, weight };
}
