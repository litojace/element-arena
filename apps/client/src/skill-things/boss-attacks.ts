/** Every raid boss's attack, as its tile's thing. */
import type { RaidAttack } from "../../../../packages/shared/src/raid";
import { INKPURR } from "./boss-gloomshade";
import { CRAGMUFF } from "./boss-grumblecrag";
import { LUMIWICK } from "./boss-emberwing";
import { PRISMELL } from "./boss-prismatail";
import { SNOOZAKU } from "./boss-somnara";
import { STORM_TWINS } from "./boss-storm-twins";
import { CRABALOT } from "./boss-tidewyrm";
import type { Thing } from "./kit";

export const BOSS_ATTACK_THINGS = {
  ...CRAGMUFF,
  ...CRABALOT,
  ...INKPURR,
  ...SNOOZAKU,
  ...PRISMELL,
  ...LUMIWICK,
  ...STORM_TWINS,
} as Record<RaidAttack, Thing>;
