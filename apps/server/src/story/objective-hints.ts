/**
 * Where a story room's bots walk for the match rule's objective
 * (docs/story/04-systems.md, section 3): no bot elsewhere plays one. A hint
 * changes only the walking: the bot fights and uses its skills as it would.
 */
import {
  normalize,
  type Fighter,
  type Input,
} from "../../../../packages/shared/src/index.js";
import type { Arena } from "../simulation.js";

/**
 * Crown Hill: a bot steps into the circle while no other side stands in
 * it, and holds it; with someone else in it, it fights as usual.
 */
function crownHint(arena: Arena, bot: Fighter, given: Input): Input {
  const h = arena.crownZone;
  const within = (p: Fighter, share = 1) =>
    Math.hypot(p.x - h.x, p.y - h.y) < h.radius * share;
  const side = arena.teamOf(bot);
  const contested = arena.players.some(
    (p) => p.hp > 0 && !p.out && arena.teamOf(p) !== side && within(p),
  );
  if (contested) return given;
  const d = normalize(h.x - bot.x, h.y - bot.y);
  const settled = within(bot, 0.6);
  given.dx = settled ? 0 : d.x;
  given.dy = settled ? 0 : d.y;
  return given;
}

/** The bot's input with the room's objective in it, if its rule has one. */
export function objectiveHint(arena: Arena, bot: Fighter, given: Input): Input {
  // Crown Chase walks its own bots to the hill (ArcadeArena.botInput).
  if (arena.rule("crown") && arena.arcade?.id !== "crown-chase")
    return crownHint(arena, bot, given);
  return given;
}
