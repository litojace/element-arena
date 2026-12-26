import {
  kitAbility,
  kitOf,
  type Ability,
  type Fighter,
} from "../../../../packages/shared/src/index";
import { allAbilities } from "./scene-tables";

/*
 * A fighter's moves as its rites made them, for everything the battle draws.
 * The server hits with these (`Arena.kit`), so a warning, a blast or a
 * preview drawn from the champion's plain kit would show the wrong floor.
 */
type Owner = Pick<Fighter, "character" | "rites">;

/** The skill in `slot`, with the owner's rites. */
export const skillInSlot = (p: Owner, slot: number): Ability | undefined =>
  kitOf(p.character, p.rites).skills[slot];

/** Its skill of this kind (no champion has two of one that lasts). */
export const skillOfKind = (
  p: Owner,
  kind: Ability["kind"],
): Ability | undefined =>
  kitOf(p.character, p.rites).skills.find((a) => a.kind === kind);

/** The move a battle event names, as its owner has it (plain if they left). */
export const eventMove = (
  owner: Owner | undefined,
  id: string,
): Ability | undefined =>
  (owner && kitAbility(owner.character, owner.rites, id)) ??
  allAbilities.get(id);
