/**
 * What Snoozaku's allies do in the fight and in its dream alike
 * (snoozaku-allies.ts, snoozaku-dream.ts): tap the player awake, jump the
 * Lullaby Rings, and know the pads.
 */
import {
  SOMNARA,
  type DreamRune,
} from "../../../../../packages/shared/src/raid.js";
import type {
  Fighter,
  Input,
} from "../../../../../packages/shared/src/index.js";
import type { Point } from "../../court-route.js";
import { SomnaraArena } from "../../raid-somnara.js";
import type { RaidStoryContext } from "../../raid-story.js";
import { walkTo } from "./ally-moves.js";

/** Snoozaku's own room, which its dreams need. */
export function dreamRoom(ctx: RaidStoryContext): SomnaraArena {
  const { arena } = ctx;
  if (arena instanceof SomnaraArena) return arena;
  throw new Error(
    `Snoozaku's story needs its own raid room, not ${arena.raid.boss}'s (room ${arena.code})`,
  );
}

const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const nearer = (to: Point) => (a: Point, b: Point) =>
  apart(a, to) - apart(b, to);

export const padOf = (rune: DreamRune) =>
  SOMNARA.pads.find((p) => p.rune === rune)!;
/** The pad under a point, as the raid counts it. */
export const padUnder = (at: Point) =>
  SOMNARA.pads.find((p) => apart(p, at) <= SOMNARA.padRadius)?.rune;

export const asleep = (ctx: RaidStoryContext, p: Fighter) =>
  (ctx.arena.raid.drowsy?.[p.id]?.sleepUntil ?? 0) > ctx.arena.time;

/** Near enough to a sleeper to tap them. */
const TAP = 95;

/**
 * "Allies can tap you awake": the ally nearer the sleeping player goes and
 * taps them; undefined for the other one, and while the player is awake.
 */
export function tapAwake(
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
  player: Fighter,
  allies: readonly string[],
): Input | undefined {
  if (player.hp <= 0 || !asleep(ctx, player)) return undefined;
  const [first] = ctx.arena.players
    .filter((p) => allies.includes(p.id) && p.hp > 0 && !asleep(ctx, p))
    .sort(nearer(player));
  if (first !== bot) return undefined;
  const walk = hopRings(ctx, bot, walkTo(bot, input, player));
  return {
    ...walk,
    basic: apart(bot, player) < TAP,
    skill: -1,
    aimX: player.x,
    aimY: player.y,
  };
}

/** "Jump Lullaby Rings": the same input, with a jump as one rolls under. */
export function hopRings(
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
): Input {
  const { raid, time } = ctx.arena;
  const under = (raid.dreamRings ?? []).some(
    (r) => r.startedAt <= time && Math.abs(apart(bot, r) - r.radius) < 75,
  );
  return under ? { ...input, jump: true } : input;
}
