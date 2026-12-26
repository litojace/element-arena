import {
  CHARACTERS,
  TEAMUP,
  move,
  type Ability,
  type Fighter,
  type GameEvent,
  type Vec,
} from "../../../../packages/shared/src/index";

/**
 * The push a snapshot's hits on you were designed to give, so a correction
 * can be split into that knockback (the game working as designed, only seen
 * a round trip late) and the residual: what the phone predicted wrong.
 *
 * It mirrors the server's knockback (Arena.damage in
 * apps/server/src/simulation.ts): each pushing hit moves you its ability's
 * `knockback` away from whoever dealt it, from where it hit you, through
 * the shared `move` (so a wall or obstacle stops it as on the server: the
 * court's walls must be in use, prepareBattlePrediction). Where the phone can't
 * know the push it answers `undefined`, and the correction is left out of
 * the residual rather than counted as an error: an ability with no kit here
 * (a raid boss's), a pull (it stops short of the caster), a point-blank
 * push (`knockbackNear`), a combo payoff (its own multiplier), Brace, an
 * Earth partner close by (2v2's gift scales the push), or a source no
 * longer in the snapshot.
 */

const ABILITIES = new Map<string, Ability>(
  Object.values(CHARACTERS).flatMap((c) =>
    [c.basic, ...c.skills].map((a) => [a.id, a] as const),
  ),
);

/** Does this ability push or pull (or might it: one with no kit here)? */
export function abilityMoves(abilityId: string): boolean {
  const ability = ABILITIES.get(abilityId);
  return ability === undefined || ability.knockback !== 0;
}

/**
 * `me` is your fighter in the new snapshot, `was` in the one before,
 * `fresh` the events that snapshot brought and `players` everyone in it.
 * The zero vector when none of the hits push.
 */
export function expectedPush(
  me: Fighter,
  was: Fighter | undefined,
  fresh: readonly GameEvent[],
  players: readonly Fighter[],
): Vec | undefined {
  const push = { x: 0, y: 0 };
  for (const e of fresh) {
    if (e.kind !== "hit" || e.target !== me.id || e.abilityId === undefined)
      continue;
    const ability = ABILITIES.get(e.abilityId);
    if (!ability) return undefined;
    if (ability.knockback === 0) continue;
    if (ability.knockback < 0 || ability.knockbackNear || e.combo)
      return undefined;
    if (was?.statuses.some((s) => s.kind === "brace")) return undefined;
    const source = players.find((p) => p.id === e.source);
    if (!source) return undefined;
    if (earthPartnerNear(me, source, players)) return undefined;
    const dx = e.x - source.x;
    const dy = e.y - source.y;
    const length = Math.hypot(dx, dy);
    if (length === 0) return undefined;
    const body = { x: e.x, y: e.y };
    move(
      body,
      (dx / length) * ability.knockback,
      (dy / length) * ability.knockback,
    );
    push.x += body.x - e.x;
    push.y += body.y - e.y;
  }
  return push;
}

/**
 * Where you would be now had the push not happened: your fighter in the
 * snapshot moved back by `push`, then `replay`ed through your pending
 * inputs as the phone does. Undefined when the push is unknown. Replaying,
 * not subtracting, keeps a walk that slides along a rock from another spot
 * from reading as part of the push.
 */
export function withoutPush(
  me: Fighter,
  push: Vec | undefined,
  replay: (ghost: Fighter) => void,
): Fighter | undefined {
  if (!push) return undefined;
  const ghost = structuredClone(me);
  ghost.x -= push.x;
  ghost.y -= push.y;
  replay(ghost);
  return ghost;
}

/**
 * What a correction leaves once the designed push is taken out (px): where
 * you would be without the push (`withoutPush`) against where the phone had
 * you (`predicted`). Undefined when the push is unknown.
 */
export function pushResidual(
  unpushed: Vec | undefined,
  predicted: Vec,
): number | undefined {
  return (
    unpushed && Math.hypot(unpushed.x - predicted.x, unpushed.y - predicted.y)
  );
}

/** Someone else near you whose element is Earth: 2v2's gift may scale the push. */
function earthPartnerNear(
  me: Fighter,
  source: Fighter,
  players: readonly Fighter[],
): boolean {
  return players.some(
    (p) =>
      p.id !== me.id &&
      p.id !== source.id &&
      CHARACTERS[p.character]?.element === "Earth" &&
      Math.hypot(p.x - me.x, p.y - me.y) <= TEAMUP.range,
  );
}
