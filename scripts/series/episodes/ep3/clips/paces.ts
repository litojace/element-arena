/** How fast each one goes at a moment of a clip, for the fire at its tail. */
import type { Actor } from "../cast/roof-actors";

/** Over so long fire feels the way it goes, in seconds. */
const FEELS = 0.12;
type Who = readonly Actor[];
/** `whoAt` tells who is there at any moment. Whoever has only just come in
 *  has no pace yet. */
export function withPaces(whoAt: (t: number) => Who, t: number): Who {
  const now = whoAt(t),
    since = Math.min(t, FEELS);
  if (since <= 0 || !now.some(({ id }) => id === "pyranda")) return now;
  const before = whoAt(t - since);
  return now.map((it) => {
    const was = before.find(({ id }) => id === it.id);
    if (!was) return it;
    return {
      ...it,
      pace: {
        right: (it.at.x - was.at.x) / since,
        up: (it.at.up - was.at.up) / since,
      },
    };
  });
}
