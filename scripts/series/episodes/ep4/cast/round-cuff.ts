/** The turned-up cuff of Pyranda's cap, its two ends round and close to the
 *  skull. The game's ends in a sharp point past the head on each side, too
 *  small to see in a fight; the film comes close. */
import {
  line,
  smooth,
  type Pt,
} from "../../../../../apps/client/src/champion-redesign/kit";
import type { RedesignView } from "../../../../../apps/client/src/champion-redesign/registry";
import type { Fabric } from "../../../../../apps/client/src/skins/tailored/fabric";
import { capPlaces } from "../../../../../apps/client/src/skins/tailored/stars-stripes/props/close-cap";

/** The cap as the game cuts it (skins/tailored/singles/pyranda). */
const CAP = { head: "pyranda", brow: 64, nape: 71, top: 41, past: 1 } as const;
/** How thick the cuff is with its line and without, how far over the cap's
 *  edge its middle is, and how far in from that edge's ends it stops. */
const CUFF = { inked: 12.6, wool: 9.6, up: 4, stops: 7.4 } as const;
const RIBS = 17;

/** A line without its first and last `by` units. */
function shortened(points: readonly Pt[], by: number): Pt[] {
  const fromStart = (all: readonly Pt[]): Pt[] => {
    let left = by;
    for (let i = 1; i < all.length; i++) {
      const [[ax, ay], [bx, by_]] = [all[i - 1], all[i]],
        long = Math.hypot(bx - ax, by_ - ay);
      if (long > left) {
        const k = left / long;
        return [[ax + (bx - ax) * k, ay + (by_ - ay) * k], ...all.slice(i)];
      }
      left -= long;
    }
    throw new Error(`Cap: its edge is shorter than ${by}`);
  };
  return fromStart([...fromStart([...points]).reverse()]).reverse();
}
const at = (points: readonly Pt[], k: number): Pt => {
  const spot = k * (points.length - 1),
    i = Math.min(points.length - 2, Math.floor(spot)),
    [[ax, ay], [bx, by]] = [points[i], points[i + 1]];
  return [ax + (bx - ax) * (spot - i), ay + (by - ay) * (spot - i)];
};
/** `cap` as the game draws it, without its points, and this cuff on it. */
export function withRoundCuff(
  cap: string,
  dir: RedesignView,
  { ink, wool }: { ink: string; wool: Fabric },
) {
  const { edge } = capPlaces(dir, { ...CAP, cloth: wool }),
    middle = shortened(edge, CUFF.stops).map(([x, y]): Pt => [x, y - CUFF.up]),
    [[ax, ay], [bx, by]] = [edge[0], edge[edge.length - 1]],
    id = `film-cap-${dir}`,
    over = CUFF.up + CUFF.inked / 2 - 1,
    // All of it, but for a corner at each end, lower than the cuff's top.
    kept = `M-60 -60H260V${by - over}H${bx - CUFF.stops}V260H${ax + CUFF.stops}V${ay - over}H-60Z`,
    d = smooth(middle, false),
    ribs = Array.from({ length: RIBS }, (_, i) => {
      const [x, y] = at(middle, (i + 0.5) / RIBS);
      return `M${x.toFixed(1)} ${(y - 3.4).toFixed(1)}V${(y + 3.4).toFixed(1)}`;
    }).join("");
  return (
    `<clipPath id="${id}"><path d="${kept}"/></clipPath><g clip-path="url(#${id})">${cap}</g>` +
    line(d, ink, CUFF.inked) +
    line(d, wool.base, CUFF.wool) +
    line(ribs, wool.deep, 1.3, 0.9)
  );
}
