// Another cast in place of the game's own champions and bosses, when the page is asked for
// it (`__redesign` set before it loads, as scripts/champion-redesign does; null
// is version 1's), so it runs through the real rig. VISUAL_CAST=classic
// (tests/visual/cast.ts) asks for version 1's in a whole run. Without either, a
// page shows the ones the game does.
import {
  useRedesignCrops,
  type Crops,
} from "../../../apps/client/src/champion-redesign/registry";
import { showBossCast } from "./boss-casts";
import { showCast, type RedesignCast } from "./casts";
import "./tailored";

export type { RedesignCast };
/** Measured crops, by the key of the look (`id`, or with its skin and stage). */
export type RedesignCrops = Record<string, Crops>;

const { __redesign, __redesignCrops: crops } = window as {
  __redesign?: RedesignCast | null;
  __redesignCrops?: RedesignCrops;
};
const asked =
  __redesign === undefined
    ? (import.meta.env.VITE_VISUAL_CAST as RedesignCast | "")
    : (__redesign ?? "classic");
if (asked) {
  showCast(asked);
  showBossCast(asked);
}
for (const [look, boxes] of Object.entries(crops ?? {}))
  useRedesignCrops(look, boxes);
