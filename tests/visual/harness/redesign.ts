// DEMO ONLY: the redesigned champions in place of the game's own, when the
// page is asked for them (`__redesign` set before it loads, as
// scripts/champion-redesign does), so they run through the real rig.
// VISUAL_CAST=polished (tests/visual/cast.ts) asks for them in a whole run,
// so the suite's own specs test them. Without either, a spec tests today's
// champions, on this branch too.
import {
  useRedesignCrops,
  type Crops,
} from "../../../apps/client/src/champion-redesign/registry";
import { showDesign } from "../../../scripts/boss-redesign/page/designs";
import { showCast, type RedesignCast } from "./casts";

export type { RedesignCast };
/** Measured crops, by the key of the look (`id`, or with its skin and stage). */
export type RedesignCrops = Record<string, Crops>;

const { __redesign, __redesignCrops: crops } = window as {
  /** "today": this page means to draw today's, whatever the run asks for. */
  __redesign?: RedesignCast | "today";
  __redesignCrops?: RedesignCrops;
};
const asked =
  __redesign ?? (import.meta.env.VITE_VISUAL_CAST as RedesignCast | "");
if (asked && asked !== "today") showCast(asked);
// The 2.0 bosses come with the 2.0 champions, from the pictures they ship as.
if (asked === "polished") showDesign("a", true);
for (const [look, boxes] of Object.entries(crops ?? {}))
  useRedesignCrops(look, boxes);
