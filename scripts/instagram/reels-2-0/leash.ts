/**
 * Keeps each fighter near its place in the picture (README.md here), for
 * cast.ts: in an upright frame a raid's party would soon run out of sight.
 * Everything its bot decides passes through, a raid's own dodges too; only
 * past its leash does it walk back, as a player who holds their side would.
 */
import type { Input } from "../../../packages/shared/src/index";

type Spot = [x: number, y: number];

/** World units a fighter may roam from its place. */
const ROOM = 45;

/** `input`, walking back to `place` once `at` is past the leash. */
export function leashed(
  input: Input,
  at: { x: number; y: number },
  place: Spot,
): Input {
  const dx = place[0] - at.x,
    dy = place[1] - at.y,
    away = Math.hypot(dx, dy);
  // A dash would carry it out of the picture whatever it is near.
  if (away < ROOM) return { ...input, dash: false };
  return { ...input, dx: dx / away, dy: dy / away, dash: false };
}

/** Leashes each seat to its place, over the arena's last word on its input. */
export function leash(arena: any, places: Map<string, Spot>) {
  const decide = arena.botInput.bind(arena);
  arena.botInput = (bot: any, input: Input) => {
    const place = places.get(bot.id);
    const decided = decide(bot, input);
    return place ? leashed(decided, bot, place) : decided;
  };
}
