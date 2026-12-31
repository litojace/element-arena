/**
 * The Spire's own prizes (packages/shared/src/spire-items.ts) as the results
 * screen tells them: one line for each thing won.
 */
import {
  drawnSpireItems,
  type SpireItem,
} from "../../../../packages/shared/src/spire-items";
import { cosmeticTier } from "../../../../packages/shared/src/cosmetic-tier";
import { cosmeticName } from "../cosmetic-names";
import { t } from "../i18n";

export interface SpirePrizeLine {
  id: string;
  name: string;
  /** What it is: a portrait frame, an aura, a pet's look. */
  note: string;
  color: string;
}
/** What each kind of prize is called: a new kind doesn't build without one. */
const SLOT_WORDS = {
  skin: "shop.preview.kind.skin",
  frame: "results.slot.frame",
  aura: "results.slot.aura",
  entrance: "results.slot.entrance",
  victory: "results.slot.victory",
  "pet-look": "results.slot.pet-look",
} as const satisfies Record<SpireItem["slot"], Parameters<typeof t>[0]>;
/**
 * What a climb gave, by the ids the server sends. A pet's look comes once for
 * each species and is told once; an id this build has no art for is left out.
 */
export function spirePrizes(
  ids: readonly string[],
  items: readonly SpireItem[] = drawnSpireItems(),
): SpirePrizeLine[] {
  const told = new Map<string, SpirePrizeLine>();
  for (const id of ids) {
    const item = items.find((i) => i.id === id);
    if (!item) continue;
    const name = cosmeticName(id) ?? item.name;
    if (!told.has(name))
      told.set(name, {
        id,
        name,
        note: t(SLOT_WORDS[item.slot]),
        color: `var(--r-${cosmeticTier(id)})`,
      });
  }
  return [...told.values()];
}
