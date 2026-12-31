/** The nut Pyranda holds out as it knocks: he lets it fall, and it lies on the
 *  table, where he has left it when he goes down. */
import type { NutThere } from "../../props/arms";
import { clamp, mix } from "../../engine/time";

/** On the wood between Voltkit and the bag, and how far to the bag's side of
 *  it the paw let go of it: a little to Voltkit's, clear of the bag. */
const LIES = { x: 650, y: 569 } as const,
  FROM = -3;
/** The middle of the paw it lies on until then. */
export const LET_GO_AT = [648.2, 541.2] as const;
/** How high over the wood it is let go, and hops once more. */
const HIGH = 31,
  HOPS = 4;
/** So long it falls, hops and rocks, in seconds, one after the other. */
const FALLS_S = 0.2,
  HOPS_S = 0.16,
  ROCKS_S = 0.7;
/** How far it leans as it lies there, and rocks about that, in radians. */
const LEANS = -0.22,
  ROCKS = 0.32;

/** Where it is, so long after it was let go. */
export function droppedNut(since: number): NutThere {
  const falls = clamp(since / FALLS_S),
    hops = clamp((since - FALLS_S) / HOPS_S),
    rocks = clamp((since - FALLS_S - HOPS_S) / ROCKS_S);
  return {
    x: LIES.x + FROM * (1 - falls),
    y: LIES.y,
    lifted: HIGH * (1 - falls ** 2) + 4 * HOPS * hops * (1 - hops),
    turn:
      LEANS * mix(falls, 1, hops) +
      ROCKS * Math.sin(rocks * 4 * Math.PI) * (1 - rocks) ** 2,
  };
}
