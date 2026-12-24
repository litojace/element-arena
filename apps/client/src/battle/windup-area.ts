import { COMBOS, hasMark, type Ability, type Fighter } from "@arena/shared";

/**
 * The move a player winds up, at the size it will land. A combo that marks
 * its own caster can widen the payoff (Kindled: Radiant Flare, 25%), and the
 * server decides it when the wind-up ends: so does this, from the mark the
 * snapshot carries, so the warning shows the floor the move will cover.
 */
export function windupArea(p: Fighter, windup: Ability): Ability {
  const combo = COMBOS[p.character],
    wide = combo.self && combo.payoff === windup.id ? combo.radius : undefined;
  if (!wide || !p.charge || !hasMark(p, p.id, p.charge.at)) return windup;
  return {
    ...windup,
    radius: windup.radius * wide,
    explosion: windup.explosion && windup.explosion * wide,
  };
}
