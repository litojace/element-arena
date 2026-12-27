// Which design each boss is drawn in: the one in-use.ts names, unless a page
// asks for another (scripts/boss-redesign/). The ids are the old names
// (packages/shared/src/raid-roster.ts).
import type { CragmuffDesign } from "./cragmuff/design";
import { bossDesignInUse } from "./in-use";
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
const asked: { [Id in keyof BossDesigns]?: BossDesigns[Id] | null } = {};

/** Draw a boss in this design from now on (null: the classic drawing). */
export function useBossRedesign<Id extends keyof BossDesigns>(
  id: Id,
  design: BossDesigns[Id] | null,
) {
  asked[id] = design as (typeof asked)[Id];
}
/** The design a boss is drawn in, if not the classic drawing. */
export function bossRedesignOf<Id extends keyof BossDesigns>(
  id: Id,
): BossDesigns[Id] | undefined {
  const design = asked[id];
  return design === undefined ? bossDesignInUse(id) : (design ?? undefined);
}
