/**
 * Where a story room's bots walk for the match rule's objective
 * (docs/story/04-systems.md, section 3): no bot elsewhere plays one. A hint
 * changes only the walking: the bot fights and uses its skills as it would.
 */
import {
  RUSH,
  normalize,
  rushGoals,
  type Fighter,
  type Input,
} from "../../../../packages/shared/src/index.js";
import type { Point } from "../court-route.js";
import type { Arena } from "../simulation.js";
import { walkRound } from "./keepers/ally-moves.js";

const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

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

/** Each room's walker round its walls (the ways its bots are on). */
const walkers = new WeakMap<Arena, ReturnType<typeof walkRound>>();
function walkerOf(arena: Arena) {
  let walk = walkers.get(arena);
  if (!walk) walkers.set(arena, (walk = walkRound()));
  return walk;
}

/**
 * Orb Rush: who of a side goes for which loose gem. The nearest pair first,
 * then the next nearest of who and what is left, so two never run for one
 * gem. The people on the side are counted too: a bot leaves them the gem
 * they are nearer to.
 */
function gemFor(arena: Arena, bot: Fighter): Point | undefined {
  const side = arena.teamOf(bot);
  const pairs = arena.players
    .filter((p) => p.hp > 0 && !p.out && arena.teamOf(p) === side)
    .flatMap((p) => arena.gems.map((gem) => ({ p, gem, d: apart(p, gem) })))
    .sort((a, b) => a.d - b.d);
  const busy = new Set<Fighter>(),
    taken = new Set<Point>();
  for (const { p, gem } of pairs) {
    if (busy.has(p) || taken.has(gem)) continue;
    if (p === bot) return gem;
    busy.add(p);
    taken.add(gem);
  }
  return undefined;
}

/**
 * Orb Rush: a bot takes a loose gem and carries it home, at once when it
 * has two or enough to win, or when home is nearer than the next gem. With
 * no gem to fetch or carry it fights as usual.
 */
function rushHint(arena: Arena, bot: Fighter, given: Input): Input {
  if (bot.hp <= 0 || bot.out) return given;
  const side = arena.teamOf(bot);
  const goals = arena.courtGoals ?? rushGoals(arena.mode);
  const home = goals[side % goals.length];
  const carried = bot.gems ?? 0;
  const gem = gemFor(arena, bot);
  const goHome =
    carried > 0 &&
    (carried >= 2 ||
      (arena.banked[side] ?? 0) + carried >= RUSH.target ||
      !gem ||
      apart(bot, home) < apart(bot, gem));
  const goal = goHome ? home : gem;
  if (!goal) return given;
  const d = walkerOf(arena)(bot, goal);
  given.dx = d.x;
  given.dy = d.y;
  return given;
}

/** The bot's input with the room's objective in it, if its rule has one. */
export function objectiveHint(arena: Arena, bot: Fighter, given: Input): Input {
  // Crown Chase walks its own bots to the hill (ArcadeArena.botInput).
  if (arena.rule("crown") && arena.arcade?.id !== "crown-chase")
    return crownHint(arena, bot, given);
  if (arena.rule("rush")) return rushHint(arena, bot, given);
  return given;
}
