/**
 * Chapter 6's story phase, "A Place to Land" (docs/story/chapter-6.md on
 * claude/story-design, section 8; its numbers and what the screen gets of
 * it: packages/shared/src/story/a-place-to-land.ts). At 5% health Lumiwick
 * climbs out of reach and its gale snuffs the three braziers. They relight
 * only while all three rings are held at once: the first ring you step
 * into is yours, the allies take the other two, and nobody can help
 * anybody. Twelve seconds held together, and it comes down by itself, lit,
 * beside Pyranda's tail.
 *
 * Embers fall in every ring (step between them) and a gust blows down each
 * one (walk into it). Only your ring can be lost: empty for three seconds,
 * the go starts again. Nothing starts until you step into a ring: the beat
 * waits for you. The braziers' flames are the count (`progress`).
 */
import {
  RULES,
  blankInput,
  normalize,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import {
  EMBERWING,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid.js";
import {
  A_PLACE_TO_LAND as P,
  inLandingRing,
  landingRingAt,
  landingSpot,
  type PlaceToLandState,
} from "../../../../../packages/shared/src/story/a-place-to-land.js";
import { STORY_LINES } from "../../../../../packages/shared/src/story/lines.js";
import type { Point } from "../../court-route.js";
import type { RaidArena } from "../../raid.js";
import type { RaidStoryContext, RaidStoryPhase } from "../../raid-story.js";
import { say, walkTo } from "./ally-moves.js";
import type { KeeperSeats } from "./keeper.js";
import { phaseInGoes, type GoContext, type PhaseGo } from "./phase-goes.js";

/** Who takes which of the rings left, and whose gets the most embers. */
const NEARER = "cindrake";
const SHAKER = "pyranda";
/** A bot walks into a gust this long before it lands (s). */
const BRACE = 0.12;
/** A brazier lit for good, as far as the phase goes (s). */
const STAYS_LIT = 60;

export function aPlaceToLand(seats: KeeperSeats): RaidStoryPhase {
  const phase = phaseInGoes(seats, {
    at: P.at,
    of: P.count,
    opens: STORY_LINES.c6NowhereToLand,
    again: [STORY_LINES.c6Again],
    easesAfter: seats.encore ? "never" : undefined,
    go: (ctx) => holdTheRings(ctx, seats, flames),
  });
  const flames = new BrazierFlames();
  /** A cleared raid sets it down: here it stays up until it lands by itself. */
  const aloft = ({ arena: { raid, time } }: RaidStoryContext) => {
    raid.airborne = true;
    raid.permanentGround = false;
    raid.exposedUntil = Math.min(raid.exposedUntil, time);
    raid.staggerUntil = Math.min(raid.staggerUntil, time);
  };
  return {
    ...phase,
    // The allies hold their rings whatever falls: nobody goes down here.
    keepsUp: [seats.playerId, ...seats.allies],
    begin(ctx) {
      flames.catch(ctx.arena);
      phase.begin(ctx);
      aloft(ctx);
    },
    step(ctx, dt) {
      phase.step(ctx, dt);
      flames.show(ctx.arena, dt);
      aloft(ctx);
    },
  };
}

/** The braziers' flames: they follow the count, and sink when it is lost. */
class BrazierFlames {
  /** How far the go has come (0-1). */
  level = 0;
  private shown: number[] = [];

  /** From how the fight left them: a lit one gutters too. */
  catch({ raid, time }: RaidArena) {
    this.shown = (raid.braziers ?? []).map((b) =>
      b.litUntil > time ? 1 : b.progress,
    );
  }
  show({ raid }: RaidArena, dt: number) {
    this.shown = this.shown.map((s) => Math.max(this.level, s - dt / P.gutter));
    raid.braziers?.forEach((b, i) => (b.progress = this.shown[i]!));
  }
}

const ringGap = (at: Point, ring: number) =>
  Math.hypot(at.x - P.rings[ring]!.x, at.y - P.rings[ring]!.y);

function holdTheRings(
  first: GoContext,
  { playerId, allies, encore }: KeeperSeats,
  flames: BrazierFlames,
): PhaseGo {
  flames.level = 0;
  const state: PlaceToLandState = {};
  first.arena.raid.story!.landing = state;
  const { eased } = first;
  const galeEvery = encore
    ? P.gale.encoreEvery
    : eased
      ? P.gale.easedEvery
      : P.gale.every;
  const emberWindup = eased ? P.embers.easedWindup : P.embers.windup;
  /** Pyranda's id: the ally's, never yours when you picked it too. */
  const shaker = first.arena
    .heroes()
    .find((p) => allies.includes(p.id) && p.character === SHAKER)?.id;
  let nextGale = Infinity;
  let nextEmbers = Infinity;
  let held = 0;
  let empty = 0;

  /** You stepped into `ring`: the others take theirs, and the clock starts. */
  const take = ({ arena }: GoContext, ring: number) => {
    const fighters = arena.heroes().filter((p) => allies.includes(p.id));
    const nearer = fighters.find((p) => p.character === NEARER) ?? fighters[0];
    const from = P.rings[ring]!;
    const others = [0, 1, 2]
      .filter((i) => i !== ring)
      // Nearest to you first; as near, nearest to the one who takes it.
      .sort(
        (a, b) =>
          Math.round(ringGap(from, a) - ringGap(from, b)) ||
          (nearer ? ringGap(nearer, a) - ringGap(nearer, b) : 0),
      );
    const holders: string[] = [];
    holders[ring] = playerId;
    [nearer, ...fighters.filter((p) => p !== nearer)].forEach((p, i) => {
      if (p) holders[others[i]!] = p.id;
    });
    Object.assign(state, { holders, yours: ring });
    nextGale = arena.time + galeEvery;
    nextEmbers = arena.time + P.embers.first;
  };

  const attack = (ctx: GoContext) => {
    const { arena } = ctx;
    if (arena.time >= nextGale - P.gale.windup) {
      gale(ctx, nextGale - arena.time);
      say(ctx, `gale-${arena.raid.story!.tries}`, STORY_LINES.c6IntoTheWind);
      nextGale += galeEvery;
      nextEmbers = nextGale - galeEvery + P.embers.first;
    } else if (
      arena.time >= nextEmbers &&
      nextEmbers + emberWindup <= nextGale - P.embers.rest
    ) {
      nextEmbers += P.embers.every;
      rainOnRings(ctx, state.holders!, emberWindup, shaker);
      say(ctx, "tail-up", STORY_LINES.c6TailUp);
    }
  };

  const everyRingHeld = ({ arena }: GoContext) =>
    state.holders!.every((id, ring) => {
      const p = arena.heroes().find((q) => q.id === id);
      return !!p && inLandingRing(p, ring, state.yours);
    });

  return {
    step(ctx, dt) {
      const { arena, boss } = ctx;
      const you = arena.heroes().find((p) => p.id === playerId);
      if (!boss || !you) return;
      if (state.wonAt !== undefined) {
        comeDown(ctx, state.wonAt, dt, shaker);
        return;
      }
      fly(boss, P.hover, P.climb * dt);
      if (!state.holders) {
        const ring = landingRingAt(you);
        if (ring < 0) return;
        take(ctx, ring);
      }
      attack(ctx);
      ctx.land();
      empty = inLandingRing(you, state.yours!, state.yours) ? 0 : empty + dt;
      if (empty >= P.empty) {
        flames.level = 0;
        return ctx.lose();
      }
      if (!everyRingHeld(ctx)) return;
      held += dt;
      ctx.count(held);
      flames.level = Math.min(1, held / P.count);
      if (held < P.count) return;
      ctx.clear();
      for (const b of arena.raid.braziers ?? [])
        b.litUntil = arena.time + STAYS_LIT;
      state.wonAt = arena.time;
    },
    botInput(ctx, bot, input) {
      const still = { ...blankInput(), aimX: input.aimX, aimY: input.aimY };
      if (!ctx.boss) return undefined;
      // It comes down lit: everyone looks, nobody strikes.
      if (state.wonAt !== undefined) {
        const look = { ...still, aimX: ctx.boss.x, aimY: ctx.boss.y };
        return bot.id === shaker
          ? walkTo(bot, look, stepOut(state.holders!.indexOf(bot.id)))
          : look;
      }
      if (state.holders)
        return holdRing(ctx, bot, still, state.holders.indexOf(bot.id));
      // A bot in the player's seat takes the ring nearest to it; the allies wait.
      if (bot.id !== playerId) return still;
      const [nearest] = [0, 1, 2].sort(
        (a, b) => ringGap(bot, a) - ringGap(bot, b),
      );
      return walkTo(bot, still, P.rings[nearest!]!);
    },
  };
}

/** Out from behind a ring's brazier, toward the middle of the three. */
function stepOut(ring: number): Point {
  const from = P.rings[ring]!;
  const d = normalize(P.middle.x - from.x, P.middle.y - from.y);
  return { x: from.x + d.x * P.step, y: from.y + d.y * P.step };
}

/** Lumiwick floats toward a spot, `step` px this tick. */
function fly(boss: Fighter, to: Point, step: number) {
  const left = Math.hypot(to.x - boss.x, to.y - boss.y);
  const d = normalize(to.x - boss.x, to.y - boss.y);
  boss.x += d.x * Math.min(left, step);
  boss.y += d.y * Math.min(left, step);
}

/** The count is full: down beside Pyranda's tail, a breath there, and it is won. */
function comeDown(
  ctx: GoContext,
  wonAt: number,
  dt: number,
  shaker: string | undefined,
) {
  const { arena, boss } = ctx;
  const tail = arena.heroes().find((p) => p.id === shaker);
  const to = tail ? landingSpot(tail) : P.middle;
  const left = wonAt + P.descent - arena.time;
  const far = Math.hypot(to.x - boss!.x, to.y - boss!.y);
  // The way left over the time left: an even pace, whatever the way.
  fly(boss!, to, left > dt ? (far * dt) / left : far);
  if (left > -P.breath) return;
  ctx.finish(true);
  arena.raid.message = STORY_LINES.c6Lands;
}

/** One gust down each ring, from Lumiwick over the middle of them. */
function gale(ctx: GoContext, seconds: number) {
  for (const ring of P.rings)
    Object.assign(
      ctx.warn("wing-gust", P.hover.x, P.hover.y, P.gale.reach, seconds),
      { tx: ring.x, ty: ring.y, spread: P.gale.spread, walkInto: true },
    );
}

/** An ember on its holder's side of each ring, and a second in Pyranda's. */
function rainOnRings(
  ctx: GoContext,
  holders: readonly string[],
  windup: number,
  shaker: string | undefined,
) {
  const drop = (ring: Point, angle: number) =>
    ctx.warn(
      "ember-rain",
      ring.x + Math.cos(angle) * P.embers.inset,
      ring.y + Math.sin(angle) * P.embers.inset,
      EMBERWING.rain.radius,
      windup,
    );
  P.rings.forEach((ring, i) => {
    const holder = ctx.arena.heroes().find((p) => p.id === holders[i]);
    const side =
      holder && ringGap(holder, i) > 8
        ? Math.atan2(holder.y - ring.y, holder.x - ring.x)
        : ctx.arena.time + i;
    drop(ring, side);
    if (holder && holder.id === shaker) drop(ring, side + P.embers.extraAt);
  });
}

// ------------------------------------------------------------------ Bots
/** Hold a ring: out from under its embers, into each gust as it lands. */
function holdRing(ctx: GoContext, bot: Fighter, still: Input, ring: number) {
  const { arena } = ctx;
  const middle = P.rings[ring];
  if (!middle) return still;
  const of = (kind: RaidWarning["kind"]) =>
    arena.raid.warnings.filter((w) => w.kind === kind);
  const gust = of("wing-gust").find((w) => w.at - arena.time <= BRACE);
  if (gust) return walkTo(bot, still, gust);
  const embers = of("ember-rain");
  const clear = (at: Point) =>
    embers.every(
      (w) => Math.hypot(w.x - at.x, w.y - at.y) > w.radius + RULES.radius + 4,
    );
  // By its middle, well inside: the line itself is for people.
  if (clear(bot) && ringGap(bot, ring) <= P.radius) return still;
  const spot = spotsIn(middle)
    .filter(clear)
    .sort(
      (a, b) =>
        Math.hypot(a.x - bot.x, a.y - bot.y) -
        Math.hypot(b.x - bot.x, b.y - bot.y),
    )[0];
  return walkTo(bot, still, spot ?? middle);
}

/** Spots inside a ring: its middle, then two rounds of twelve. */
const spotsIn = (ring: Point): Point[] => [
  ring,
  ...[0.45, 0.85].flatMap((share) =>
    Array.from({ length: 12 }, (_, i) => ({
      x: ring.x + Math.cos((i * Math.PI) / 6) * P.radius * share,
      y: ring.y + Math.sin((i * Math.PI) / 6) * P.radius * share,
    })),
  ),
];
