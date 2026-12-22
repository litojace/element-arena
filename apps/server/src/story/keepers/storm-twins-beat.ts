/**
 * Chapter 7's story phase, "One Beat" (docs/story/chapter-7.md on
 * claude/story-design, section 8): at 5% health the twins can't be hurt and
 * turn on each other, and the ribbon between them brightens over two
 * seconds. At its fullest Coilemur strikes Crackle, and the player strikes
 * Fizz in the same moment: half a second either side is in sync. Three in
 * sync and the twins ring together; three missed and the ribbon snaps, and
 * the phase starts again. Between beats one twin bolts at its rival and the
 * ribbon sweeps the Ring like a skipping rope.
 *
 * What counts as the player's strike (this session's rules, so that the
 * beat can't be won by never letting go of the button): the first hit of
 * each cast on Fizz, never what a zone or a burn does later. The first
 * strike while the ribbon brightens is the beat's answer, right or wrong;
 * once the phase has eased, a strike too soon costs nothing.
 *
 * Nobody goes down in it: the player's health stops at 1 (phase-goes.ts),
 * and nothing in it hurts an ally, so Coilemur is there for every beat.
 */
import {
  blankInput,
  normalize,
  type Fighter,
  type GameEvent,
} from "../../../../../packages/shared/src/index.js";
import {
  STORM_TWINS,
  type StormPoint,
} from "../../../../../packages/shared/src/raid-storm-twins.js";
import {
  STORY_LINES,
  type StoryLine,
} from "../../../../../packages/shared/src/story/lines.js";
import {
  ONE_BEAT,
  ribbonPoints,
  ribbonSag,
  ribbonSweeps,
  type OneBeatState,
  type RibbonSwing,
} from "../../../../../packages/shared/src/story/one-beat.js";
import type { RaidStoryContext, RaidStoryPhase } from "../../raid-story.js";
import { StormTwinsArena } from "../../raid-storm-twins.js";
import type { KeeperSeats } from "./keeper.js";
import { phaseInGoes, type GoContext, type PhaseGo } from "./phase-goes.js";
import {
  keepTail,
  playerSeat,
  strikeCrackle,
} from "./storm-twins-beat-moves.js";

/** How the twins move in it. */
const RING = {
  /** The part of the Ring they keep to, clear of a phone's HUD. */
  box: { x0: 400, y0: 310, x1: 1200, y1: 630 },
  /** How far apart they pull, and the closest a lane may end (px). */
  apart: { least: 300, most: 520 },
  /** Pulling apart; and walking in from outside the box, as it begins (px/s). */
  pulls: 45,
  walksIn: 150,
  /** A lane swings its twin this far round the other, and ends this far from it (radians, px). */
  round: 0.85,
  lands: 440,
  /** They hold still this long before a beat, so a strike in time lands (s). */
  still: 0.6,
};
/** Voltkit counts this long before the beat (s). */
const COUNTS_AT = 1;
/** Coilemur shares the twins out this long before the first glow (s). */
const PAIRS_UP_AT = 1.8;

/** The Storm Twins' own room (a phase only they can play). */
function twinsRoom(ctx: RaidStoryContext): StormTwinsArena {
  if (ctx.arena instanceof StormTwinsArena) return ctx.arena;
  throw new Error(
    `One Beat is the Storm Twins' phase, not ${ctx.arena.raid.boss}'s (room ${ctx.arena.code})`,
  );
}

/**
 * The strikes `by` lands on `target`, as they happen: the first hit of each
 * cast, at the moment it landed.
 */
export function strikesOn(target: string, by: string, since: number) {
  let seen = since;
  /** Abilities cast and not landed yet. */
  const cast = new Set<string>();
  return (events: readonly GameEvent[], now: number) => {
    const landed: number[] = [];
    for (const e of events) {
      if (e.id <= seen) continue;
      seen = e.id;
      if (!e.abilityId) continue;
      if (e.kind === "cast" && e.owner === by) cast.add(e.abilityId);
      else if (
        e.kind === "hit" &&
        e.source === by &&
        e.target === target &&
        !e.miss &&
        cast.delete(e.abilityId)
      )
        landed.push(e.at ?? now);
    }
    return landed;
  };
}

/** One go at the phase, from its first glow. */
function beatGo(ctx: GoContext, seats: KeeperSeats): PhaseGo {
  const room = twinsRoom(ctx);
  const [fizz, crackle] = room.twins();
  const strikes = strikesOn(
    fizz.id,
    seats.playerId,
    room.events.at(-1)?.id ?? 0,
  );
  const from =
    room.time + (ctx.lost ? ONE_BEAT.leadIn.again : ONE_BEAT.leadIn.first);
  const beat: OneBeatState = {
    fizz: fizz.id,
    crackle: crackle.id,
    fizzAt: { x: fizz.x, y: fizz.y },
    from,
    at: from + ONE_BEAT.glow,
    window: ctx.eased ? ONE_BEAT.easedWindow : ONE_BEAT.window,
    lit: [],
    misses: 0,
  };
  room.raid.story!.beat = beat;
  let turn = newTurn();
  let beats = 0;
  let pairedUp = ctx.lost > 0;
  const seat = playerSeat(room);

  const say = (line: StoryLine) => (room.raid.message = line);
  const miss = (ctx: GoContext, line: StoryLine) => {
    turn.answered = true;
    beat.misses++;
    beat.missedAt = room.time;
    if (beat.misses < ONE_BEAT.misses) return void say(line);
    beat.snappedAt = room.time;
    ctx.lose();
  };
  /** The strikes since the last tick, against this beat. */
  const judge = (ctx: GoContext) => {
    for (const at of strikes(room.events, room.time)) {
      if (turn.answered || at < beat.from) continue;
      if (Math.abs(at - beat.at) <= beat.window) {
        turn.answered = true;
        beat.lit.push(at);
        ctx.count(beat.lit.length);
        if (beat.lit.length >= ONE_BEAT.beats) ring(ctx);
        // The row says what to do again, so the next count is heard anew.
        else say(STORY_LINES.c7Together);
      } else if (at < beat.at && !ctx.eased) {
        beat.spentAt = at;
        miss(ctx, STORY_LINES.c7TooSoon);
      }
    }
    if (!turn.answered && room.time > beat.at + beat.window)
      miss(ctx, STORY_LINES.c7Missed);
  };
  /** Both ring: nothing hurts anymore, and the ribbon hangs slack. */
  const ring = (ctx: GoContext) => {
    ctx.clear();
    beat.rangAt = room.time;
    beat.swing = undefined;
    say(STORY_LINES.c7RingTogether);
  };
  /** The beat's clock: the count, the lane and the swing after it, the next glow. */
  const keepTime = (ctx: GoContext) => {
    const now = room.time;
    if (!pairedUp && now >= from - PAIRS_UP_AT) {
      pairedUp = true;
      say(STORY_LINES.c7YoursIsFizz);
    }
    if (!turn.counted && !turn.answered && now >= beat.at - COUNTS_AT) {
      turn.counted = true;
      say(STORY_LINES.c7Count);
    }
    if (!turn.bolted && now >= beat.at + ONE_BEAT.lane.after) {
      turn.bolted = true;
      bolt(ctx, room, beats % 2 ? fizz : crackle, seats);
    }
    if (!turn.swung && now >= beat.at + ONE_BEAT.swing.after) {
      turn.swung = true;
      room.clearBeam();
      beat.swing = nextSwing(now, beats, ctx.eased ? 0 : beat.misses);
    }
    if (now >= beat.at + ONE_BEAT.rest) {
      beats++;
      beat.from = beat.at + ONE_BEAT.rest;
      beat.at = beat.from + ONE_BEAT.glow;
      beat.spentAt = undefined;
      turn = newTurn();
      seat.nextBeat();
    }
  };

  return {
    step(ctx, dt) {
      if (beat.rangAt !== undefined) {
        if (room.time < beat.rangAt + ONE_BEAT.rings) return;
        ctx.finish(true);
        say(STORY_LINES.c7RingTogether);
        return;
      }
      judge(ctx);
      if (beat.rangAt !== undefined || beat.snappedAt !== undefined) return;
      keepTime(ctx);
      ctx.land();
      pullApart(room, beat, dt);
      swingRibbon(room, beat);
    },
    botInput(_ctx, bot, input) {
      if (bot.id === seats.playerId) return seat.play(bot, beat);
      if (bot.character === "coilemur") return strikeCrackle(room, bot, beat);
      return keepTail(room, bot, beat);
    },
  };
}

/** What a beat has had so far: its answer, Voltkit's count, its lane, its swing. */
const newTurn = () => ({
  answered: false,
  counted: false,
  bolted: false,
  swung: false,
});

/** The swing after beat `n`, wider and faster for each miss before it. */
function nextSwing(from: number, n: number, misses: number): RibbonSwing {
  const { sweeps, reach, grows } = ONE_BEAT.swing;
  const grown = grows ** misses;
  return {
    from,
    sweeps: sweeps / grown,
    reach: reach * grown,
    side: n % 2 ? -1 : 1,
  };
}

/** Who strikes each twin: the player Fizz, Coilemur Crackle. */
function strikerOf(room: StormTwinsArena, twin: Fighter, seats: KeeperSeats) {
  const isFizz = room.twins()[0] === twin;
  return room
    .heroes()
    .find((p) =>
      isFizz ? p.id === seats.playerId : p.character === "coilemur",
    );
}

/**
 * A Twin Rush lane from the twin that is winning: round the other, toward
 * the side its striker stands on when there is room there, so whoever
 * strikes it has to follow.
 */
function bolt(
  ctx: GoContext,
  room: StormTwinsArena,
  twin: Fighter,
  seats: KeeperSeats,
) {
  const other = room.twins().find((t) => t !== twin)!;
  const striker = strikerOf(room, twin, seats) ?? twin;
  const now = Math.atan2(twin.y - other.y, twin.x - other.x);
  const ends = [-1, 1].map((way) => {
    const a = now + way * RING.round;
    return inRing({
      x: other.x + Math.cos(a) * RING.lands,
      y: other.y + Math.sin(a) * RING.lands,
    });
  });
  const gap = (a: StormPoint, b: StormPoint) =>
    Math.hypot(a.x - b.x, a.y - b.y);
  const worth = (end: StormPoint) =>
    gap(end, twin) -
    gap(end, striker) * 0.3 -
    Math.max(0, RING.apart.least - gap(end, other)) * 4;
  const to = worth(ends[0]) > worth(ends[1]) ? ends[0] : ends[1];
  twin.angle = Math.atan2(to.y - twin.y, to.x - twin.x);
  Object.assign(
    ctx.warn(
      "twin-rush",
      twin.x,
      twin.y,
      STORM_TWINS.rush.width,
      ONE_BEAT.lane.delay,
    ),
    { tx: to.x, ty: to.y, casterId: twin.id },
  );
}

const inRing = (p: StormPoint): StormPoint => ({
  x: Math.max(RING.box.x0, Math.min(RING.box.x1, p.x)),
  y: Math.max(RING.box.y0, Math.min(RING.box.y1, p.y)),
});

/** The twins bolt down their lanes, or pull away from each other, still for the beat. */
function pullApart(room: StormTwinsArena, beat: OneBeatState, dt: number) {
  const twins = room.twins();
  const still =
    room.time >= beat.at - RING.still && room.time <= beat.at + beat.window;
  for (const [i, twin] of twins.entries()) {
    twin.lastInput = blankInput();
    if (room.runRush(twin, dt)) continue;
    const aiming = room.raid.warnings.some((w) => w.casterId === twin.id);
    if (aiming) continue;
    const other = twins[1 - i];
    const far = Math.hypot(twin.x - other.x, twin.y - other.y);
    const away = normalize(twin.x - other.x || (i ? 1 : -1), twin.y - other.y);
    twin.angle = Math.atan2(away.y, away.x);
    const inside = inRing(twin);
    const outside = Math.hypot(inside.x - twin.x, inside.y - twin.y) > 1;
    if (!outside && (still || far >= RING.apart.most)) continue;
    const goal = outside
      ? inside
      : inRing({ x: twin.x + away.x * 20, y: twin.y + away.y * 20 });
    const d = normalize(goal.x - twin.x, goal.y - twin.y);
    const step = Math.min(
      (outside ? RING.walksIn : RING.pulls) * dt,
      Math.hypot(goal.x - twin.x, goal.y - twin.y),
    );
    twin.x += d.x * step;
    twin.y += d.y * step;
  }
  room.settleRushes();
  beat.fizzAt = { x: twins[0].x, y: twins[0].y };
}

/** The ribbon's sweep: the Link Beam's own touch, along the ribbon as it lies. */
function swingRibbon(room: StormTwinsArena, beat: OneBeatState) {
  if (!ribbonSweeps(beat.swing, room.time)) return room.clearBeam();
  const [fizz, crackle] = room.twins();
  room.raid.stormBeam = {
    points: ribbonPoints(fizz, crackle, ribbonSag(beat.swing, room.time)),
    until: room.time + 1,
  };
  room.strikeBeam();
}

/** The phase for a stage whose player and allies are these. */
export function oneBeat(seats: KeeperSeats): RaidStoryPhase {
  return phaseInGoes(seats, {
    at: ONE_BEAT.at,
    of: ONE_BEAT.beats,
    opens: STORY_LINES.c7Together,
    again: [STORY_LINES.c7Again],
    // The Encore's window stays half a second, however many goes.
    easesAfter: seats.encore ? "never" : undefined,
    begin(ctx) {
      // Neither lies staggered in it.
      for (const twin of ctx.arena.raid.twins ?? [])
        Object.assign(twin, { stagger: 0, exposedUntil: 0 });
    },
    go: (ctx) => beatGo(ctx, seats),
    hitWorth: (target, amount) =>
      seats.allies.includes(target.id) ? 0 : amount,
  });
}
