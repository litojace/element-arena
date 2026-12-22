// DEMO ONLY: the redesigned champions in place of the game's own, when the
// page is asked for them (`__redesign` set before it loads, as
// scripts/champion-redesign does), so they run through the real rig.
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

const { __redesign: asked, __redesignCrops: crops } = window as {
  __redesign?: RedesignCast;
  __redesignCrops?: RedesignCrops;
};
if (asked)
  for (const [id, design] of Object.entries(CASTS[asked]))
    useRedesign(id as CharacterId, design);
for (const [look, boxes] of Object.entries(crops ?? {}))
  useRedesignCrops(look, boxes);
