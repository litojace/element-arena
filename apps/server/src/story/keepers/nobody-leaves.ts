/**
 * Chapter 2's story phase, "Nobody Leaves" (docs/story/chapter-2.md on
 * claude/story-design, section 8; its numbers and what the screen gets of
 * it: packages/shared/src/story/nobody-leaves.ts). At 5% health the sea
 * goes out and Tidelotl is left on the mosaic, flopping. It panics: it
 * seals both allies in Bubble Prisons and then itself, in one twice the
 * size, which drifts north to the reef line while it fires volleys from
 * inside. Your friends wait in theirs on either side of its way. You pop
 * them out as the raid taught (three hits), then the king the same way:
 * three of its nine pips are yours alone to light, so the allies can't
 * finish it without you.
 *
 * It is lost when the king's bubble crosses the line: the sea walks back
 * in, nobody is hurt, and the next go starts with it going out again
 * (phase-goes.ts). It is won with the last pip: the king hops home, the
 * mosaic rises as a fifth island for all four, and the tide comes back.
 *
 * A go plays its beats in order, each a function of its own that says when
 * it is over: comeHome, sealEveryone, drift, comeBack.
 */
import {
  blankInput,
  normalize,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import { TIDEWYRM } from "../../../../../packages/shared/src/raid.js";
import {
  STORY_LINES,
  type StoryLine,
} from "../../../../../packages/shared/src/story/lines.js";
import {
  NOBODY_LEAVES as N,
  type NobodyLeavesState,
} from "../../../../../packages/shared/src/story/nobody-leaves.js";
import type { Point } from "../../court-route.js";
import type { RaidStoryPhase } from "../../raid-story.js";
import { walkTo } from "./ally-moves.js";
import type { KeeperSeats } from "./keeper.js";
import { lagoonOf } from "./lagoon.js";
import { phaseInGoes, type GoContext, type PhaseGo } from "./phase-goes.js";

/** What each ally calls out when it is popped free. */
const OUT_LINES: Partial<Record<Fighter["character"], StoryLine>> = {
  tidefin: STORY_LINES.c2TidefinOut,
  glacelle: STORY_LINES.c2GlacelleOut,
};
/** The wash of a bubble bursting. */
const FOAM = 0xbff6ff;
/** Where round the king each raider hits its bubble from. */
const BESIDE = [
  { x: 0, y: 105 },
  { x: -112, y: 60 },
  { x: 112, y: 60 },
];
/** Where each sits by the king on the island at the end: a friend at
 *  each side of it, up clear of your name plate. */
const AT_HOME = [
  { x: 0, y: 105 },
  { x: -118, y: -34 },
  { x: 118, y: -34 },
];
/** How far from a bubble's edge a bot swings: beside it, or an ally clear of the volleys. */
const SWINGS_FROM = 55;
const SHOOTS_FROM = 190;
/** How near you a loose bubble is when a free ally shoots it. */
const GUARDS = 320;

/** From a friend's middle to the edge of the nearest bubble, at least. */
const FROM_FRIEND = TIDEWYRM.prison.radius + N.friends.clear;

/** One beat of a go: true once it is over. */
type Beat = (ctx: GoContext, dt: number) => boolean;

export function nobodyLeaves(seats: KeeperSeats): RaidStoryPhase {
  const raiders = [seats.playerId, ...seats.allies];
  return phaseInGoes(seats, {
    at: N.at,
    of: raiders.length * N.king.pipsEach,
    opens: STORY_LINES.c2TideOut,
    again: [STORY_LINES.c2Again],
    pause: N.flow,
    begin: (ctx) => lagoonOf(ctx).raiseIslands(),
    go: (ctx) => rescue(ctx, seats, raiders),
  });
}

function rescue(
  first: GoContext,
  { playerId, encore }: KeeperSeats,
  raiders: readonly string[],
): PhaseGo {
  const startedAt = first.arena.time;
  const state: NobodyLeavesState = {
    you: playerId,
    sea: { out: true, at: startedAt },
  };
  first.arena.raid.story!.rescue = state;
  first.arena.raid.submerged = true;
  /** Px/s to the reef line: the king's from the mosaic in N.drift seconds. */
  const speed =
    ((N.mosaic.y - N.reefY) / N.drift) *
    (encore ? N.encoreDrift : 1) *
    (first.eased ? N.easedDrift : 1);
  const volleyEvery = first.eased
    ? N.volley.eased
    : encore
      ? N.volley.encore
      : N.volley.every;

  /** The king swims home under what is left of the sea, and is left lying there. */
  const comeHome: Beat = ({ arena, boss }, dt) => {
    if (!boss) return false;
    const home = stepTo(boss, N.mosaic, N.swim * dt);
    if (!home || arena.time < startedAt + N.leftAt) return false;
    arena.raid.submerged = false;
    arena.event("raid-impact", boss, FOAM, undefined, boss.id);
    return true;
  };

  /** It panics: a bubble for each ally, one that misses you, then its own. */
  let nextSeal: number | undefined;
  const toSeal = raiders.filter((id) => id !== playerId);
  const spotOf = friendSpots(toSeal.map((id) => fighter(first, id)));
  const sealEveryone: Beat = (ctx, dt) => {
    const { arena, boss } = ctx;
    if (!boss) return false;
    nextSeal ??= arena.time + N.flop;
    ctx.land();
    driftFriends(ctx, dt);
    if (arena.time < nextSeal) return false;
    const next = fighter(ctx, toSeal.shift());
    if (next) {
      ctx.cast("prison", next);
      nextSeal = arena.time + N.sealEvery;
      return false;
    }
    if (arena.raid.warnings.some((w) => w.kind === "prison")) return false;
    missYou(ctx, playerId);
    state.king = { x: boss.x, y: boss.y, since: arena.time, pips: {} };
    return true;
  };

  /** Bots whose swing reaches a bubble this tick. */
  const swinging = new Set<string>();

  /** Everyone drifts to the reef line, until somebody lets the king out. */
  let nextVolley = Infinity;
  let volleys = 0;
  const drift: Beat = (ctx, dt) => {
    const { arena, boss } = ctx;
    const king = state.king;
    if (!boss || !king) return false;
    if (nextVolley === Infinity) nextVolley = arena.time + volleyEvery / 2;
    king.y -= speed * dt;
    boss.x = king.x;
    boss.y = king.y;
    ctx.land();
    driftFriends(ctx, dt);
    if (arena.time >= nextVolley) {
      nextVolley = arena.time + volleyEvery;
      const at = volleyTarget(ctx, volleys++);
      if (at) ctx.cast("bubbles", at);
    }
    for (const pop of lagoonOf(ctx).popsOn(
      king,
      N.king.radius,
      boss.id,
      swinging,
    )) {
      if (!raiders.includes(pop.by)) continue;
      const lit = king.pips[pop.by] ?? 0;
      king.pips[pop.by] = Math.min(N.king.pipsEach, lit + pop.hits);
      arena.event("hit", king, FOAM, 0, pop.by);
    }
    const lit = raiders.reduce((sum, id) => sum + (king.pips[id] ?? 0), 0);
    ctx.count(lit);
    if (lit >= raiders.length * N.king.pipsEach) return true;
    if (king.y <= N.reefY) {
      arena.event("raid-impact", king, FOAM, undefined, boss.id);
      state.king = undefined;
      state.sea = { out: false, at: arena.time };
      ctx.lose();
      arena.raid.submerged = true;
    }
    return false;
  };

  /** Out: it hops home, the mosaic rises under everyone, and the sea comes back. */
  let poppedAt: number | undefined;
  const comeBack: Beat = (ctx, dt) => {
    const { arena, boss } = ctx;
    if (!boss) return false;
    if (poppedAt === undefined) {
      poppedAt = arena.time;
      arena.event("raid-impact", boss, FOAM, undefined, boss.id);
      state.king = undefined;
      ctx.clear();
    }
    if (!stepTo(boss, N.sits, N.hop * dt)) return false;
    if (state.islandAt === undefined) {
      state.islandAt = arena.time;
      arena.raid.message = STORY_LINES.c2TideBack;
      state.sea = { out: false, at: arena.time + N.island.grows };
    }
    const beat = arena.time - state.islandAt;
    const you = fighter(ctx, playerId);
    const aboard =
      !!you &&
      Math.hypot(you.x - N.mosaic.x, you.y - N.mosaic.y) < N.island.radius;
    if (beat < (aboard ? N.ending.least : N.ending.most)) return false;
    ctx.finish(true);
    arena.raid.message = STORY_LINES.c2TideBack;
    return true;
  };

  const beats = [comeHome, sealEveryone, drift, comeBack];
  let beat = 0;

  /** Pushes a friend's bubble off the king and off the other friend's. */
  function keepClear({ arena, boss }: GoContext, prison: Point) {
    const others = (arena.raid.prisons ?? []).filter((q) => q !== prison);
    if (boss) keepOff(prison, boss, N.king.radius + FROM_FRIEND);
    for (const q of others)
      keepOff(prison, q, TIDEWYRM.prison.radius + FROM_FRIEND);
  }

  /** The friends' bubbles roll to their spots and wait there; three hits pop one. */
  function driftFriends(ctx: GoContext, dt: number) {
    const { arena } = ctx;
    const lagoon = lagoonOf(ctx);
    for (const prison of [...(arena.raid.prisons ?? [])]) {
      const p = fighter(ctx, prison.playerId);
      if (!p) {
        lagoon.freeFromPrison(prison.playerId, false);
        continue;
      }
      moveTo(prison, spotOf(p), N.friends.roll * dt);
      keepClear(ctx, prison);
      p.x = prison.x;
      p.y = prison.y;
      for (const pop of lagoon.popsOn(
        prison,
        TIDEWYRM.prison.radius,
        p.id,
        swinging,
      ))
        prison.hits += pop.hits;
      if (prison.hits < TIDEWYRM.prison.hits) continue;
      lagoon.freeFromPrison(p.id, true);
      const line = OUT_LINES[p.character];
      if (line) arena.raid.message = line;
    }
  }

  return {
    step(ctx, dt) {
      if (beats[beat]?.(ctx, dt)) beat++;
      swinging.clear();
      lagoonOf(ctx).stepBubblesAlone(dt);
    },
    botInput(ctx, bot, input) {
      const { raid } = ctx.arena;
      const still = { ...blankInput(), aimX: input.aimX, aimY: input.aimY };
      // Sealed: it waits for you (its own mashing opens nothing here).
      const sealed = raid.prisons ?? [];
      if (sealed.some((q) => q.playerId === bot.id)) return still;
      const seat = raiders.indexOf(bot.id);
      if (state.islandAt !== undefined || poppedAt !== undefined)
        return walkTo(bot, still, offset(N.mosaic, AT_HOME[seat]));
      const place = BESIDE[seat];
      const king = state.king;
      // Before the bubbles: your friends hurry to either side of the king.
      if (!king)
        return bot.id === playerId
          ? undefined
          : walkTo(bot, still, spotOf(bot));
      // The player's seat (the balance runs): your friends first, then the king.
      const yours = bot.id === playerId;
      const friend = yours && nearest(bot, sealed);
      const at = friend || king;
      if (!friend && (king.pips[bot.id] ?? 0) >= N.king.pipsEach)
        return yours ? still : guard(ctx, still, playerId);
      const radius = friend ? TIDEWYRM.prison.radius : N.king.radius;
      const from = radius + (yours ? SWINGS_FROM : SHOOTS_FROM);
      const swing = Math.floor(ctx.arena.time * 4) % 2 === 0;
      const aimed = { ...still, aimX: at.x, aimY: at.y, basic: swing };
      if (Math.hypot(at.x - bot.x, at.y - bot.y) > from) {
        const side = normalize(place.x, place.y);
        const spot = { x: side.x * from * 0.9, y: side.y * from * 0.9 };
        return walkTo(bot, aimed, offset(at, spot));
      }
      if (swing && yours) swinging.add(bot.id);
      return aimed;
    },
  };
}

const offset = (at: Point, by: Point) => ({ x: at.x + by.x, y: at.y + by.y });

/** A fighter on its feet, by id. */
const fighter = ({ arena }: GoContext, id?: string) =>
  arena.heroes().find((p) => p.id === id && p.hp > 0);

const nearest = <T extends Point>(from: Point, all: readonly T[]) =>
  [...all].sort(
    (a, b) =>
      Math.hypot(a.x - from.x, a.y - from.y) -
      Math.hypot(b.x - from.x, b.y - from.y),
  )[0];

/** Moves `at` straight out until it is `least` px from `from`. */
function keepOff(at: Point, from: Point, least: number) {
  const far = Math.hypot(at.x - from.x, at.y - from.y);
  if (far >= least) return;
  const out = normalize(at.x - from.x || 1, at.y - from.y);
  at.x = from.x + out.x * least;
  at.y = from.y + out.y * least;
}

/** One step toward `to`: true once it is there. */
function moveTo(at: Point, to: Point, step: number) {
  const left = Math.hypot(to.x - at.x, to.y - at.y);
  if (left > 0) {
    const go = Math.min(left, step) / left;
    at.x += (to.x - at.x) * go;
    at.y += (to.y - at.y) * go;
  }
  return left <= step;
}

/** Move the boss `step` px toward a spot: true once it is there. */
function stepTo(boss: Fighter, to: Point, step: number) {
  if (Math.hypot(to.x - boss.x, to.y - boss.y) > 1)
    boss.angle = Math.atan2(to.y - boss.y, to.x - boss.x);
  return moveTo(boss, to, step);
}

/** Each friend's own spot to wait at, left to right as they stand, so none crosses the king. */
function friendSpots(friends: readonly (Fighter | undefined)[]) {
  const spots = new Map(
    friends
      .filter((p) => !!p)
      .sort((a, b) => a.x - b.x)
      .map((p, i) => [p.id, N.friends.spots[i]]),
  );
  return ({ id, x, y }: Fighter): Point => spots.get(id) ?? { x, y };
}

/** The panic volley's last bubble: thrown at you, and wide. */
function missYou({ arena, boss }: GoContext, playerId: string) {
  const you = arena.heroes().find((p) => p.id === playerId);
  if (!you || !boss) return;
  const d = normalize(you.x - boss.x, you.y - boss.y);
  const far = Math.hypot(you.x - boss.x, you.y - boss.y);
  // Past your side by more than your body and the bubble's together.
  const wide = Math.max(0.5, Math.atan2(95, Math.max(1, far)));
  const a = Math.atan2(d.y, d.x) + (you.x < boss.x ? wide : -wide);
  (arena.raid.bubbles ??= []).push({
    id: ++arena.serial,
    x: boss.x + Math.cos(a) * 60,
    y: boss.y + Math.sin(a) * 60,
    vx: Math.cos(a) * TIDEWYRM.bubbles.speed,
    vy: Math.sin(a) * TIDEWYRM.bubbles.speed,
    until: arena.time + TIDEWYRM.bubbles.life,
  });
}

/** Who a volley is thrown at: you, then a friend who is out, in turn. */
function volleyTarget({ arena }: GoContext, turn: number) {
  const out = arena
    .heroes()
    .filter(
      (p) => p.hp > 0 && !arena.raid.prisons?.some((q) => q.playerId === p.id),
    );
  return out[turn % Math.max(1, out.length)];
}

/** Its pips lit: it shoots the loose bubbles headed for you. */
function guard({ arena }: GoContext, input: Input, playerId: string): Input {
  const you = arena.heroes().find((p) => p.id === playerId);
  const headed = you
    ? (arena.raid.bubbles ?? []).filter(
        (b) =>
          Math.hypot(b.x - you.x, b.y - you.y) < GUARDS &&
          (you.x - b.x) * b.vx + (you.y - b.y) * b.vy > 0,
      )
    : [];
  const bubble = you && nearest(you, headed);
  if (!bubble) return input;
  return {
    ...input,
    aimX: bubble.x,
    aimY: bubble.y,
    basic: Math.floor(arena.time * 4) % 2 === 0,
  };
}
