/** What the cast and its bag shade under them: the same in every place. */
import type { Placed } from "./stage";
import type { Studio } from "./studio";
import { mix } from "./time";

/** Under a bag, in rig units from its middle: how far down it stands, and how
 *  wide the shade is once it does, and while it is still held. */
const BAG = { foot: 7.4, standing: 17, held: 23, dark: 0.3 } as const;

/** How much of a shadow goes with each rig unit its owner is off the ground. */
const FADES = 0.06;

/** Under whoever stands there, and under the bag it puts down. */
export function shadeGround(studio: Studio, p: Placed, dark: number) {
  if (p.shadow) {
    const up = 1 - FADES * Math.max(0, p.rise ?? 0);
    studio.contactShadow(p.x, p.y, studio.sizeOf(p) * 34 * up, dark * up);
  }
  shadeUnderBag(studio, p);
}
/** Faint and wide as soon as the bag starts down, dark and small when it is
 *  there: it never comes late. */
export function shadeUnderBag(studio: Studio, p: Placed) {
  const rests = p.holds?.rests;
  if (!rests) return;
  const { down = 1 } = rests,
    s = studio.sizeOf(p);
  studio.boxShadow(
    rests.x,
    rests.y + BAG.foot * s,
    BAG.dark * down,
    mix(BAG.held, BAG.standing, down) * s,
  );
}
