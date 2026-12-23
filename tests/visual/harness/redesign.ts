// DEMO ONLY: the redesigned champions in place of the game's own, when the
// page is asked for them (`__redesign` set before it loads, as
// scripts/champion-redesign does), so they run through the real rig.
// VISUAL_CAST=polished (tests/visual/vite.config.ts) asks for them on every
// page of a run, so the suite's own specs test them. Without either, a spec
// tests today's champions, on this branch too.
import type { CharacterId } from "@arena/shared";
import { REDESIGNS } from "../../../apps/client/src/champion-redesign/index";
import { POLISHED } from "../../../apps/client/src/champion-redesign/plush/index";
import {
  useRedesign,
  useRedesignCrops,
  type Crops,
} from "../../../apps/client/src/champion-redesign/registry";

/** The first sketches, or direction A ("polished"). */
const CASTS = { sketch: REDESIGNS, polished: POLISHED };
export type RedesignCast = keyof typeof CASTS;

/** Measured crops, by the key of the look (`id`, or with its skin and stage). */
export type RedesignCrops = Record<string, Crops>;

const { __redesign, __redesignCrops: crops } = window as {
  __redesign?: RedesignCast;
  __redesignCrops?: RedesignCrops;
};
const asked =
  __redesign ??
  (import.meta.env.VITE_VISUAL_CAST as RedesignCast | "" | undefined);
if (asked && !CASTS[asked])
  throw new Error(
    `harness/redesign.ts: no cast "${asked}" (${Object.keys(CASTS).join(", ")})`,
  );
if (asked)
  for (const [id, design] of Object.entries(CASTS[asked]))
    useRedesign(id as CharacterId, design);
for (const [look, boxes] of Object.entries(crops ?? {}))
  useRedesignCrops(look, boxes);
