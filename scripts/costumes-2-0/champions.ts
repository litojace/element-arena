// Whose costumes the pictures show: the trial's three, or CHAMPIONS=<id,…>,
// of the collection COLLECTION=<id> (Hồn Việt otherwise);
// and which skins a court, the Lobby and the cost tests put on.
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { GROUPS, type Group } from "./groups";

export const COSTUMED = (
  process.env.CHAMPIONS ?? "voltkit,tidefin,glacelle"
).split(",") as CharacterId[];
export const COLLECTION = process.env.COLLECTION ?? "hon-viet";
/** A champion's skin in that collection, whatever its own name (the garden
 * Rares are each called something else). */
export const costumeOf = (id: CharacterId) =>
  CHAMPION_SKINS.find((s) => s.champion === id && s.collection === COLLECTION)
    ?.id ?? `${id}-${COLLECTION}`;
export const COSTUMES = COSTUMED.map(costumeOf);

const { GROUP: group, SKIN: only, WEAR: any } = process.env;
if (group && !(group in GROUPS))
  throw new Error(`GROUP=${group}: one of ${Object.keys(GROUPS).join(", ")}`);
const all: readonly string[] = group
    ? GROUPS[group as Group]
    : (any?.split(",") ?? COSTUMES),
  skins = only ? all.filter((skin) => skin === only) : all;
if (!skins.length)
  throw new Error(`SKIN=${only}: not in ${group ?? COSTUMES.join(", ")}`);
/** The skins worn: the costumes above, GROUP=mythicals for a group of
 * Mythicals (groups.ts), WEAR=<skin,…> for any skins, whatever their
 * collections, and SKIN=<skin> for one of them on its own. */
export const WORN = { name: group ?? (any ? "picked" : COLLECTION), skins };
/** The Awakening stage they are worn at, STAGE=1 for the first. */
export const STAGE = Number(process.env.STAGE) || 3;
