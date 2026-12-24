// The casts a visual run or a review script can ask for by name.
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { REDESIGNS } from "../../../apps/client/src/champion-redesign/index";
import { POLISHED } from "../../../apps/client/src/champion-redesign/plush/index";
import {
  useRedesign,
  type Redesign,
} from "../../../apps/client/src/champion-redesign/registry";

/**
 * Version 1's champions, the first sketches, and direction A ("polished"), the
 * game's own. A champion a cast has no design of is drawn as in version 1.
 */
const CASTS = {
  classic: {},
  sketch: REDESIGNS,
  polished: POLISHED,
} satisfies Record<string, Partial<Record<CharacterId, Redesign>>>;
export type RedesignCast = keyof typeof CASTS;

/** Draw every champion as in `cast` from now on. */
export function showCast(cast: RedesignCast) {
  const designs: Partial<Record<CharacterId, Redesign>> = CASTS[cast];
  if (!designs)
    throw new Error(
      `harness/casts.ts: no cast "${cast}" (${Object.keys(CASTS).join(", ")})`,
    );
  for (const id of Object.keys(CHARACTERS) as CharacterId[])
    useRedesign(id, designs[id] ?? null);
}
