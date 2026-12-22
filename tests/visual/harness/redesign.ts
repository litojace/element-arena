// DEMO ONLY: the redesigned champions in place of the game's own, when the
// page is asked for them (`__redesign` set before it loads, as
// scripts/champion-redesign does), so they run through the real rig.
import type { CharacterId } from "@arena/shared";
import { REDESIGNS } from "../../../apps/client/src/champion-redesign/index";
import { POLISHED } from "../../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../../apps/client/src/champion-redesign/registry";

/** The first sketches, or direction A ("polished"). */
const CASTS = { sketch: REDESIGNS, polished: POLISHED };
export type RedesignCast = keyof typeof CASTS;

const asked = (window as { __redesign?: RedesignCast }).__redesign;
if (asked)
  for (const [id, design] of Object.entries(CASTS[asked]))
    useRedesign(id as CharacterId, design);
