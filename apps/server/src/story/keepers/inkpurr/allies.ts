/**
 * How raiders played by the room move in "Lights On": the allies bring the
 * lantern over, fetch it when it is knocked loose, and keep the copies off
 * whoever carries it; a bot in the player's seat (the balance runs) looks
 * for the shadow as a person would, post by post.
 */
import {
  blankInput,
  type Fighter,
  type Input,
} from "../../../../../../packages/shared/src/index.js";
import { LANTERN_POSTS } from "../../../../../../packages/shared/src/story/lantern.js";
import { inLunge } from "../../../raid-gloomshade.js";
import type { RaidStoryContext } from "../../../raid-story.js";
import type { Point } from "../../../court-route.js";
import { walkTo } from "../ally-moves.js";
import type { KeeperSeats } from "../keeper.js";
import { LIGHTS_ON } from "./numbers.js";
import type { LightsOnGo } from "./lights-on.js";

/**
 * Where the allies stand by whoever carries the light: to each side and a
 * step south, so neither they nor their name plates cover the player, or the
 * one with the shadow by the north wall.
 */
const BESIDE = { x: 190, y: 90 };
/** An ally stands this far from the bearer, toward a copy winding up. */
const GUARD = 75;
/** How long a person takes to read a swipe's lane before stepping out of it (s). */
const READS_IN = 0.45;
/** Swings of a basic a second. */
const SWINGS = 2;

const far = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export function lightsOnMoves(seats: KeeperSeats, go: LightsOnGo) {
  /** The posts the player's bot has seen dark. */
  const seen = new Set<Point>();
  return (ctx: RaidStoryContext, bot: Fighter, input: Input): Input =>
    bot.id === seats.playerId
      ? search(ctx, bot, input, go, seen)
      : guard(ctx, bot, input, seats, go);
}

/** An ally's moves: the lantern first, then the bearer's side. */
function guard(
  { arena }: RaidStoryContext,
  bot: Fighter,
  input: Input,
  { playerId, allies }: KeeperSeats,
  { lantern, copies }: LightsOnGo,
): Input {
  const player = arena.heroes().find((p) => p.id === playerId);
  const still = { ...blankInput(), aimX: input.aimX, aimY: input.aimY };
  if (!player) return still;
  if (lantern && !lantern.hung) {
    const { held } = lantern.state;
    // The lantern in its hands goes to the player: it never hangs it.
    if (held === bot.id) return walkTo(bot, still, player);
    if (held === undefined) {
      const nearest = arena
        .heroes()
        .filter((p) => allies.includes(p.id) && p.hp > 0)
        .sort((a, b) => far(a, lantern.state) - far(b, lantern.state))[0];
      if (nearest?.id === bot.id) {
        if (far(bot, lantern.state) < LIGHTS_ON.touch) lantern.take(bot);
        return walkTo(bot, still, lantern.state);
      }
    }
  }
  const side = allies.indexOf(bot.id) % 2 ? 1 : -1;
  const copy = copies?.windingUp(player);
  // One of them steps in: the nearer.
  const other = arena
    .heroes()
    .find((p) => allies.includes(p.id) && p.id !== bot.id && p.hp > 0);
  if (copy && !(other && far(other, copy) < far(bot, copy))) {
    const d = far(copy, player) || 1;
    const at = {
      x: player.x + ((copy.x - player.x) / d) * GUARD,
      y: player.y + ((copy.y - player.y) / d) * GUARD,
    };
    const basic = Math.floor(arena.time * SWINGS * 2) % 2 === 0;
    return walkTo(bot, { ...still, basic, aimX: copy.x, aimY: copy.y }, at);
  }
  return walkTo(bot, still, {
    x: player.x + side * BESIDE.x,
    y: player.y + BESIDE.y,
  });
}

/** The bot in the player's seat: fetch the light, find the shadow, stand by it. */
function search(
  { arena, boss }: RaidStoryContext,
  bot: Fighter,
  input: Input,
  { lantern, post }: LightsOnGo,
  seen: Set<Point>,
): Input {
  const still = { ...blankInput(), aimX: input.aimX, aimY: input.aimY };
  const swipe = arena.raid.warnings.find(
    (w) =>
      w.kind === "lunge" &&
      arena.time - (w.startedAt ?? 0) > READS_IN &&
      inLunge(w, bot, 36),
  );
  if (swipe) {
    const d = far({ x: swipe.tx, y: swipe.ty }, swipe) || 1;
    const nx = -(swipe.ty - swipe.y) / d,
      ny = (swipe.tx - swipe.x) / d;
    const side = nx * (bot.x - swipe.x) + ny * (bot.y - swipe.y) < 0 ? -1 : 1;
    return walkTo(bot, still, {
      x: bot.x + nx * side * 90,
      y: bot.y + ny * side * 90,
    });
  }
  if (!lantern) return still;
  const beside = (p: Point) => ({ x: p.x - 20, y: p.y + 40 });
  if (lantern.hung) return walkTo(bot, still, beside(post));
  // Carried by an ally or lying there: go and get it.
  if (lantern.state.held !== bot.id) return walkTo(bot, still, lantern.state);
  // Its light shows who casts a shadow; a post without one is crossed off.
  if (boss && lantern.lights(boss)) return walkTo(bot, still, beside(post));
  for (const p of LANTERN_POSTS) if (far(p, bot) < 70) seen.add(p);
  const next = LANTERN_POSTS.filter((p) => !seen.has(p)).sort(
    (a, b) => far(a, bot) - far(b, bot),
  )[0];
  return walkTo(bot, still, beside(next ?? post));
}
