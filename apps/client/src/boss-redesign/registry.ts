// Which drawing each raid boss has, by its id (the ids are the old names:
// packages/shared/src/raid-roster.ts). The game registers the 2.0 designs in
// adopted.ts; a script puts another in place, or null for today's.
import type { CragmuffDesign } from "./cragmuff/design";
import type { InkpurrDesign } from "./inkpurr/design";
import type { LumiwickDesign } from "./lumiwick/design";
import type { PrismellDesign } from "./prismell/design";
import type { SnoozakuDesign } from "./snoozaku/design";
import type { TidelotlDesign } from "./tidelotl/design";
import type { TwinsDesign } from "./twins/design";

export interface BossDesigns {
  grumblecrag: CragmuffDesign;
  tidewyrm: TidelotlDesign;
  gloomshade: InkpurrDesign;
  somnara: SnoozakuDesign;
  prismatail: PrismellDesign;
  emberwing: LumiwickDesign;
  "storm-twins": TwinsDesign;
}
const active: Partial<BossDesigns> = {};

/** Draw a boss in this design from now on, or as today with null. */
export function useBossRedesign<Id extends keyof BossDesigns>(
  id: Id,
  design: BossDesigns[Id] | null,
) {
  if (design) active[id] = design;
  else delete active[id];
}
/** The design a boss is drawn in, if not today's. */
export const bossRedesignOf = <Id extends keyof BossDesigns>(
  id: Id,
): BossDesigns[Id] | undefined => active[id];
