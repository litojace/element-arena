// Everything that can be modeled in Blender, by one id each: a duel court by its
// own, a raid arena as `raid-<arena>`, a Spire zone as `spire-zone-<n>`, and what
// lies on the lagoon's hills as `lagoon-finds`. The id
// names the pictures, and with "_" for "-" the folder of the model's scripts.
import { ARENAS } from "../../packages/shared/src/index";
import type { CourtId } from "../../apps/client/src/arena-courts";
import { FINDS_MODEL } from "../../apps/client/src/lagoon/find-rooms";
import { findsModelOf } from "./finds-layout";
import { layoutOf } from "./layout";
import { RAID_ARENAS, raidModelId, raidModelOf } from "./raid-layout";
import { SPIRE_ZONE_IDS, spireModelId, spireModelOf } from "./spire-layout";
import type { ModelLayout } from "./windows";

/** What reads each one's layout. */
const READERS = new Map<string, () => ModelLayout>([
  [FINDS_MODEL, findsModelOf],
  ...RAID_ARENAS.map((a) => [raidModelId(a), () => raidModelOf(a)] as const),
  ...SPIRE_ZONE_IDS.map(
    (zone) => [spireModelId(zone), () => spireModelOf(zone)] as const,
  ),
  ...Object.keys(ARENAS).map(
    (id) => [id, () => layoutOf(id as CourtId)] as const,
  ),
]);
export const MODEL_IDS = [...READERS.keys()];

export interface Model {
  id: string;
  layout: ModelLayout;
}
export function modelOf(id: string): Model {
  const read = READERS.get(id);
  if (!read)
    throw new Error(`no such model "${id}": one of ${MODEL_IDS.join(", ")}`);
  return { id, layout: read() };
}
/** The same layout as plain grey solids (grey/): what a model starts from, and
 * a way to try the scripts without one. */
export const greyOf = ({ id, layout }: Model): Model => ({
  id,
  layout: { ...layout, folder: "grey" },
});

/** Picture px to a game px each part is painted at (cut.py makes it smaller). */
const FINE: Record<string, number> = {
  court: 2,
  dress: 2,
  shade: 2,
  around: 1,
  side: 3,
  cover: 4,
  lit: 4,
  bare: 4,
  finds: 4,
};
/** The parts to render, and how fine. */
export const partsOf = ({ windows }: ModelLayout) =>
  Object.keys(windows).map((part) => [part, FINE[part.split("-")[0]]] as const);
