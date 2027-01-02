/** How Pyranda comes up, two ways beside each other until the owner has chosen
 *  one (2 Jan 2027). "over-the-sill": it slips, heaves itself over the sill, its
 *  tail and its bag after it. "by-the-tower": its head comes up, we see the whole
 *  tower from outside, and it is crawling on the roof already. */
type Climb = "over-the-sill" | "by-the-tower";
export const CLIMB = "over-the-sill" as Climb;
export const BY_THE_TOWER = CLIMB === "by-the-tower";
/** The tower from outside, in seconds. */
export const TOWER_LASTS = 1.8;
