// Which side of his shadow his tail is on. The shadow is one picture, painted
// once with its tail on its left and turned to wherever the lantern throws it;
// but a tail out to our left is on the shadow's left when that falls away from
// us, and on its right when it falls toward us. So there it is mirrored.

/** How long one shadow takes to fade into the other (s). */
const FADES = 0.2;
/** How far his tail has to be past straight behind or before him, seen from the lantern, to change sides: he may stand right there. */
const HOLDS = 0.08;

/**
 * Seen from the lantern, how far to a side his tail is: over 0, on the side
 * that takes the mirrored shadow. Both ways are along the floor, in radians:
 * 0 is screen right, a quarter turn is toward us.
 */
export const tailAside = (falls: number, tailWay: number) =>
  Math.sin(tailWay - falls);

/** One Inkpurr's shadow from frame to frame: how much of it is the mirrored one, 0 to 1. */
export function shadowSide() {
  let mirrored: boolean | undefined,
    share = 0;
  return {
    step(aside: number, seconds: number) {
      if (mirrored === undefined) share = +(mirrored = aside > 0);
      else if (Math.abs(aside) > HOLDS) mirrored = aside > 0;
      const by = seconds / FADES;
      share = Math.min(1, Math.max(0, share + (mirrored ? by : -by)));
      return share;
    },
    /** He casts none now: his next one is on its side at once. */
    none() {
      mirrored = undefined;
    },
  };
}
