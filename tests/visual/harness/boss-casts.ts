// The raid bosses' half of a named cast (casts.ts has the champions'). Apart
// from it because Node draws champions too (playwright.config.ts), and the
// bosses' designs only load through Vite, which finds their painted pages.
import { BOSS_CAST } from "../../../apps/client/src/boss-redesign/in-use";
import {
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import type { RedesignCast } from "./casts";

/** Version 1's champions meet version 1's bosses; the other casts, the game's. */
export function showBossCast(cast: RedesignCast) {
  if (cast !== "classic") return;
  for (const id of Object.keys(BOSS_CAST) as (keyof BossDesigns)[])
    useBossRedesign(id, null);
}
