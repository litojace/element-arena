// DEMO ONLY: the redesigned casts a visual run can ask for by name.
import type { CharacterId } from "@arena/shared";
import { REDESIGNS } from "../../../apps/client/src/champion-redesign/index";
import { POLISHED } from "../../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../../apps/client/src/champion-redesign/registry";

/** The first sketches, or direction A ("polished"). */
const CASTS = { sketch: REDESIGNS, polished: POLISHED };
export type RedesignCast = keyof typeof CASTS;

/** Draw every champion of `cast` in its design from now on. */
export function showCast(cast: RedesignCast) {
  if (!CASTS[cast])
    throw new Error(
      `harness/casts.ts: no cast "${cast}" (${Object.keys(CASTS).join(", ")})`,
    );
  for (const [id, design] of Object.entries(CASTS[cast]))
    useRedesign(id as CharacterId, design);
}
