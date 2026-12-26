// Whose costumes the pictures show: the trial's three, or CHAMPIONS=<id,…>;
// and which skins a court, the Lobby and the cost tests put on.
import type { CharacterId } from "@arena/shared";
import { GROUPS, type Group } from "./groups";

export const COSTUMED = (
  process.env.CHAMPIONS ?? "voltkit,tidefin,glacelle"
).split(",") as CharacterId[];
export const COSTUMES = COSTUMED.map((id) => `${id}-hon-viet`);

const { GROUP: group, SKIN: only } = process.env;
if (group && !(group in GROUPS))
  throw new Error(`GROUP=${group}: one of ${Object.keys(GROUPS).join(", ")}`);
const all: readonly string[] = group ? GROUPS[group as Group] : COSTUMES,
  skins = only ? all.filter((skin) => skin === only) : all;
if (!skins.length)
  throw new Error(`SKIN=${only}: not in ${group ?? COSTUMES.join(", ")}`);
/** The skins worn: the costumes above, GROUP=mythicals for a group of
 * Mythicals (groups.ts), and SKIN=<skin> for one of them on its own. */
export const WORN = { name: group ?? "hon-viet", skins };
/** The Awakening stage they are worn at, STAGE=1 for the first. */
export const STAGE = Number(process.env.STAGE) || 3;
