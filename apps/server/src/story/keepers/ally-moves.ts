/**
 * The moves every Keeper's allies and phase share: walking to a spot
 * (straight, or round the court's walls), stepping out of a wall, reading a
 * warning, and saying a line once.
 */
import {
  RULES,
  blocked,
  normalize,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import { clearWalk, route, type Point } from "../../court-route.js";
import type { RaidStoryContext } from "../../raid-story.js";

/** Walk straight toward a spot (kept on the court), then stand. */
export function walkTo(bot: Fighter, input: Input, at: Point): Input {
  const x = Math.max(90, Math.min(RULES.width - 90, at.x)),
    y = Math.max(90, Math.min(RULES.height - 90, at.y));
  if (Math.hypot(x - bot.x, y - bot.y) < 14) return { ...input, dx: 0, dy: 0 };
  const d = normalize(x - bot.x, y - bot.y);
  return { ...input, dx: d.x, dy: d.y };
}

/**
 * A walker round the court's walls (court-route.ts), for one phase: the
 * next step of `bot`'s walk to `goal`. It takes a new way when the bot has
 * none for this goal, or a push took it off the one it had.
 */
export function walkRound() {
  const ways = new Map<string, Point[]>();
  return (bot: Fighter, goal: Point) => {
    let way = ways.get(bot.id);
    const end = way?.at(-1);
    if (
      !way?.length ||
      end?.x !== goal.x ||
      end?.y !== goal.y ||
      !clearWalk(bot, way[0])
    )
      ways.set(bot.id, (way = route(bot, goal)));
    while (
      way.length > 1 &&
      Math.hypot(way[0].x - bot.x, way[0].y - bot.y) < 14
    )
      way.shift();
    return normalize(way[0].x - bot.x, way[0].y - bot.y);
  };
}

/** Move a fighter caught in a wall to the nearest open spot. */
export function unstick(p: Fighter) {
  for (let reach = 8; reach <= 240; reach += 8)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const x = p.x + Math.cos(a) * reach,
        y = p.y + Math.sin(a) * reach;
      if (!blocked(x, y)) {
        p.x = x;
        p.y = y;
        return;
      }
    }
}

/** A warning about to land on or near a fighter. */
export const near = (p: Fighter, w: { x: number; y: number; radius: number }) =>
  Math.hypot(p.x - w.x, p.y - w.y) < w.radius + RULES.radius + 40;

/** The cues already spoken, by room. */
const said = new WeakMap<RaidStoryContext["arena"], Set<string | number>>();
/** Say a line in the raid's callout row, once a cue. */
export function say(ctx: RaidStoryContext, cue: string | number, line: string) {
  let cues = said.get(ctx.arena);
  if (!cues) said.set(ctx.arena, (cues = new Set()));
  if (cues.has(cue)) return;
  cues.add(cue);
  ctx.arena.raid.message = line;
}
