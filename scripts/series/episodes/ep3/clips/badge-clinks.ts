/** Shot 56: a badge flies out of the dark on to the tail's tip. Clink. */
import { swings } from "../../../engine/time";
import { badgeOnTip } from "../props/badge-on-tip";
import { SECOND_VISITOR } from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";
import { BADGE_CLINKS_AT } from "../plan/moments";

const FLIES = [0, BADGE_CLINKS_AT] as const;

export const BADGE_CLINKS: Clip = {
  shot: shotOf(SECOND_VISITOR, 56),
  seconds: 1.5,
  moves(t, _, { staff }) {
    const [from, until] = FLIES,
      // Pulled quicker and quicker.
      way = Math.min(1, Math.max(0, (t - from) / (until - from))) ** 2;
    return {
      who: [],
      before: badgeOnTip(staff.badge, {
        away: 1 - way,
        swings:
          0.5 * Math.sin(t * 2.6) + 2.6 * swings(t, BADGE_CLINKS_AT, 19, 5),
        rocks: 13 * swings(t, BADGE_CLINKS_AT, 27, 4.5),
      }),
    };
  },
};
