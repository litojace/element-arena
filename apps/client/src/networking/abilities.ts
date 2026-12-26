import {
  CHARACTERS,
  type Ability,
} from "../../../../packages/shared/src/index";

/** Every champion's abilities by id. A raid boss's have no kit here. */
const ABILITIES = new Map<string, Ability>(
  Object.values(CHARACTERS).flatMap((c) =>
    [c.basic, ...c.skills].map((a) => [a.id, a] as const),
  ),
);

export const abilityNamed = (id: string | undefined): Ability | undefined =>
  id === undefined ? undefined : ABILITIES.get(id);

/** Does this ability push or pull (or might it: one with no kit here)? */
export function abilityMoves(id: string): boolean {
  const ability = ABILITIES.get(id);
  return ability === undefined || ability.knockback !== 0;
}

/**
 * Can a hit of this ability push or pull, by itself or by a part of it (a
 * takeoff pop, a closing burst, the lighter strikes of a chain, a throw's
 * landing, a wire's yank)? One with no kit here might; plain damage with no
 * ability never does.
 */
export function hitMoves(id: string | undefined): boolean {
  if (id === undefined) return false;
  const a = ABILITIES.get(id);
  if (!a) return true;
  return (
    a.knockback !== 0 ||
    !!a.pop ||
    !!a.burst ||
    !!a.strikes ||
    !!a.throw ||
    !!a.tether?.yank
  );
}
