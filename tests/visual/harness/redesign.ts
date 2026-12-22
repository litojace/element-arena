// DEMO ONLY: the redesigned champions in place of the game's own, when the
// page is asked for them (`__redesign` set before it loads, as
// scripts/champion-redesign does), so they run through the real rig.
import type { CharacterId } from "@arena/shared";
import { REDESIGNS } from "../../../apps/client/src/champion-redesign/index";
import { useRedesign } from "../../../apps/client/src/champion-redesign/registry";

if ((window as { __redesign?: boolean }).__redesign)
  for (const [id, design] of Object.entries(REDESIGNS))
    useRedesign(id as CharacterId, design);
