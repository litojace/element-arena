/**
 * Chapter 4's story phase, "Its Dream" (docs/story/chapter-4.md on
 * claude/story-design, section 8): Snoozaku falls all the way asleep and
 * the player reads its own dream, alone. A step lights once all three have
 * stood on its pad: the player goes first, and the allies go where they
 * have just been. Nightmare Echoes come out of the dark, after the allies
 * more than the player. A wrong rune, or the moon gone dark, and the dream
 * folds: the next go has a new one. After three runes comes a shape no pad
 * has, the mochi on Astrabun's mortar, and nothing says so: the player
 * steps on it, squish, and Snoozaku wakes up. No strike.
 *
 * Shared by every phase that can be lost, and not here: the go starting
 * again, its line, the easier setting, the player kept at 1 (phase-goes.ts).
 */
import {
  normalize,
  type CharacterId,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import {
  DREAM_RUNES,
  type DreamRune,
} from "../../../../../packages/shared/src/raid.js";
import { ITS_DREAM } from "../../../../../packages/shared/src/story/its-dream.js";
import { STORY_LINES } from "../../../../../packages/shared/src/story/lines.js";
import type { Point } from "../../court-route.js";
import type { RaidStoryPhase } from "../../raid-story.js";
import { say, walkTo } from "./ally-moves.js";
import type { KeeperSeats } from "./keeper.js";
import { phaseInGoes, type GoContext, type PhaseGo } from "./phase-goes.js";
import { RaidEchoes } from "./raid-echoes.js";
import {
  asleep,
  dreamRoom,
  hopRings,
  padOf,
  padUnder,
  tapAwake,
} from "./snoozaku-moves.js";

/** The server's own numbers of the phase; what the client draws is ITS_DREAM. */
export const NIGHTMARES = {
  /** How many come as a dream begins, how often one more, and the most at once. */
  first: 3,
  every: 10,
  most: 5,
  /** The first ones, once the dream has faded in (s). */
  after: 1.2,
  /** Eased, they come one at a time: this long after the last one fell (s). */
  easedGap: 3,
  /** What their hits are worth, and what hits on them are. */
  deals: 0.5,
  takes: 1.6,
  /** Out of the dark at the court's edge, clear of the pads. */
  entrances: [
    { x: 110, y: 450 },
    { x: 1490, y: 450 },
    { x: 300, y: 110 },
    { x: 1300, y: 110 },
    { x: 300, y: 790 },
    { x: 1300, y: 790 },
    { x: 800, y: 800 },
  ],
} as const;
/** A Lullaby Ring rolls out this often in the dream (s). */
const LULLABY = { first: 6, every: 9 } as const;
/** A step on another pad is wrong after this long on it (s): a brushed edge isn't one. */
const WRONG_AFTER = 0.2;
/** How fast the sleeper sinks into its nest (px/s). */
const SINKS = 170;
/** The raid's own colours for a right step and a broken dream (raid-somnara.ts). */
const LIT = 0x99efdd;
const BROKEN = 0xc090ff;

/** What a step asks for: a rune's pad, or the mochi in the middle. */
type Step = DreamRune | "mochi";
const spotOf = (step: Step): Point =>
  step === "mochi" ? ITS_DREAM.mortar : padOf(step);
const underfoot = (p: Fighter): Step | undefined => {
  const { x, y, radius } = ITS_DREAM.mortar;
  return Math.hypot(p.x - x, p.y - y) <= radius ? "mochi" : padUnder(p);
};

/** A new sequence: no rune twice in a row, and not the one the player stands on. */
function newRunes(count: number, notFirst: Step | undefined): DreamRune[] {
  const runes: DreamRune[] = [];
  const dice = crypto.getRandomValues(new Uint32Array(count));
  for (let i = 0; i < count; i++) {
    const before = i ? runes[i - 1] : notFirst;
    const from = DREAM_RUNES.filter((r) => r !== before);
    runes.push(from[dice[i] % from.length]);
  }
  return runes;
}

/** The phase for a stage whose player and allies are these fighters. */
export function itsDream(seats: KeeperSeats): RaidStoryPhase {
  const { playerId, allies, encore } = seats;
  let echoes: RaidEchoes;
  const isAlly = (id: string) => allies.includes(id);
  const phase = phaseInGoes(seats, {
    at: ITS_DREAM.at,
    of: ITS_DREAM.runes + 1,
    opens: STORY_LINES.c4TooMany,
    again: [STORY_LINES.c4Again],
    // The deck fades back to marble for a breath before the next dream.
    pause: ITS_DREAM.fade + 0.4,
    begin(ctx) {
      echoes = new RaidEchoes(ctx.arena, encore ? "hard" : "normal");
    },
    go: (ctx) => dreamGo(ctx, seats, echoes),
    // Two in three nightmares go after the allies, the third after anyone.
    targetWeight(p, by) {
      const order = by ? echoes.orderOf(by.id) : -1;
      if (order < 0) return undefined;
      if (order % 3 === 2) return undefined;
      return isAlly(p.id) ? 1 : p.id === playerId ? 0 : undefined;
    },
    hitWorth(target, amount, owner) {
      if (echoes.orderOf(owner) >= 0) return amount * NIGHTMARES.deals;
      if (echoes.orderOf(target.id) >= 0) return amount * NIGHTMARES.takes;
      return amount;
    },
  });
  return {
    ...phase,
    step(ctx, dt) {
      // Between two dreams as well: a folded one's nightmares never lie on
      // into the next.
      echoes.step();
      phase.step(ctx, dt);
    },
  };
}

/** One dream, from its first rune to the mochi. */
function dreamGo(
  ctx: GoContext,
  { playerId, allies, encore }: KeeperSeats,
  echoes: RaidEchoes,
): PhaseGo {
  const room = dreamRoom(ctx);
  const { raid } = room;
  const player = room.players.find((p) => p.id === playerId)!;
  const startedAt = room.time;
  const runes = newRunes(ITS_DREAM.runes, underfoot(player));
  const steps: Step[] = [...runes, "mochi"];
  const backwards = encore;
  const moon = ITS_DREAM.moon;
  const id = ++room.serial;
  raid.dream = {
    id,
    dreamerId: playerId,
    step: 0,
    length: steps.length,
    startedAt,
    until:
      startedAt + (ctx.eased ? moon.eased : encore ? moon.encore : moon.trail),
    backwards,
    stood: [],
  };
  room.storyDream = {
    id,
    runes: backwards ? [...runes].reverse() : runes,
    full: true,
    backwards,
    mochi: true,
  };
  const dream = raid.dream;
  /** The pad the player hasn't left since the last step lit: not a wrong one yet. */
  let leaving = underfoot(player);
  let wrongSince: number | undefined;
  let wokeAt: number | undefined;
  let nextLullaby = startedAt + LULLABY.first;
  let nextEcho = startedAt + NIGHTMARES.after;
  let came = 0;

  const flash = (at: Point, color: number, radius: number) => {
    room.event("raid-impact", at, color, undefined, raid.bossId);
    room.events[room.events.length - 1].raidRadius = radius;
  };
  const fold = (now: GoContext) => {
    echoes.dismiss();
    raid.dreamMistakes = (raid.dreamMistakes ?? 0) + 1;
    now.lose();
  };
  const wake = (now: GoContext) => {
    wokeAt = room.time;
    echoes.dismiss();
    now.count(steps.length);
    now.clear();
    raid.dreamsSolved = (raid.dreamsSolved ?? 0) + 1;
    raid.message = STORY_LINES.c4WakesUp;
    room.event("heal", ITS_DREAM.mortar, LIT, 0, playerId);
  };

  /** Everyone's feet this tick: who has stood on the step, and whether it is wrong or lit. */
  const readSteps = (now: GoContext) => {
    const step = steps[dream.step];
    const stood = (dream.stood ??= []);
    for (const p of room.heroes()) {
      if (p.hp <= 0 || asleep(now, p) || stood.includes(p.id)) continue;
      if (underfoot(p) !== step) continue;
      stood.push(p.id);
      const mine = raid.contributions?.[p.id];
      if (mine && step !== "mochi") mine.pillars++;
    }
    const under = underfoot(player);
    if (under !== leaving) leaving = undefined;
    if (stood.includes(playerId) && step === "mochi") return wake(now);
    // Waiting on the next right pad while the allies still cross is no
    // mistake: it counts once this step has lit.
    const early = stood.includes(playerId) && under === steps[dream.step + 1];
    const wrong =
      under && under !== "mochi" && under !== step && !leaving && !early;
    if (!wrong) wrongSince = undefined;
    else if (room.time - (wrongSince ??= room.time) >= WRONG_AFTER) {
      flash(player, BROKEN, 500);
      return fold(now);
    }
    if (stood.length < room.heroes().length) return;
    room.event("heal", spotOf(step), LIT, 0, playerId);
    dream.stood = [];
    now.count(++dream.step);
    leaving = under;
  };

  /** One more out of the dark, when its time has come. */
  const summon = (now: GoContext) => {
    if (room.time < nextEcho) return;
    const standing = echoes.standing().length;
    if (now.eased) {
      if (standing) {
        nextEcho = room.time + NIGHTMARES.easedGap;
        return;
      }
    } else if (standing >= NIGHTMARES.most) return;
    const kinds: CharacterId[] = room.heroes().map((p) => p.character);
    echoes.appear(kinds[came++ % kinds.length], NIGHTMARES.entrances, player);
    if (now.eased) nextEcho = room.time + NIGHTMARES.easedGap;
    else if (came >= NIGHTMARES.first) nextEcho += NIGHTMARES.every;
  };

  return {
    step(now, dt) {
      const boss = now.boss;
      if (!boss) return;
      sink(boss, dt);
      if (wokeAt !== undefined) {
        if (room.time < wokeAt + ITS_DREAM.wakes) return;
        now.finish(true);
        raid.message = STORY_LINES.c4WakesUp;
        return;
      }
      if (room.time >= dream.until) return fold(now);
      if (room.time >= nextLullaby) {
        nextLullaby += LULLABY.every;
        now.cast("lullaby", player);
      }
      now.land();
      // The raid's own words for a sleeper are no story line: the bar keeps ours.
      const line = raid.message;
      room.sleepStep(dt, boss);
      raid.message = line;
      summon(now);
      // The first new go says why Mind Maze doesn't help in here.
      if (now.lost === 1 && dream.step === 1)
        say(now, "cant-see-in", STORY_LINES.c4CantSeeIn);
      readSteps(now);
    },
    botInput(now, bot, input) {
      if (wokeAt !== undefined) return hush(input);
      if (bot.id === playerId) return dreamerInput(now, bot, input);
      const tap = tapAwake(now, bot, input, player, allies);
      if (tap) return tap;
      const stood = dream.stood ?? [];
      const follows = stood.includes(playerId) && !stood.includes(bot.id);
      const at = follows
        ? spotOf(steps[dream.step])
        : besidePlayer(allies.indexOf(bot.id));
      return hopRings(now, bot, walkTo(bot, { ...input, dash: false }, at));
    },
  };

  /** Behind the player, one ally on each side. */
  function besidePlayer(i: number): Point {
    return { x: player.x + (i ? 80 : -80), y: player.y + 60 };
  }

  /**
   * A bot in the player's seat (the balance runs) reads the dream as a
   * person does: it takes a moment, goes to each pad round the others, and
   * waits there for the allies.
   */
  function dreamerInput(now: GoContext, bot: Fighter, input: Input): Input {
    if (room.time < startedAt + READS) return hush(input);
    const step = steps[dream.step];
    const at = spotOf(step);
    const free = { ...input, dash: false };
    return hopRings(now, bot, walkTo(bot, free, roundPads(bot, at, step)));
  }
}
/** How long the balance runs' player takes to read a new dream (s). */
const READS = 1.2;

const hush = (input: Input): Input => ({
  ...input,
  dx: 0,
  dy: 0,
  basic: false,
  skill: -1,
  dash: false,
  jump: false,
});

/** Straight to a spot, or through the middle when another pad is on the way. */
function roundPads(from: Point, to: Point, step: Step): Point {
  const dx = to.x - from.x,
    dy = to.y - from.y;
  const length = dx * dx + dy * dy || 1;
  const crossed = DREAM_RUNES.filter((r) => r !== step && r !== padUnder(from))
    .map(padOf)
    .some((pad) => {
      const t = ((pad.x - from.x) * dx + (pad.y - from.y) * dy) / length;
      const u = Math.max(0, Math.min(1, t));
      return Math.hypot(from.x + dx * u - pad.x, from.y + dy * u - pad.y) < 75;
    });
  return crossed ? { x: 800, y: 450 } : to;
}

/** It sinks into its nest, and lies there facing the court. */
function sink(boss: Fighter, dt: number) {
  const { x, y } = ITS_DREAM.nest;
  const far = Math.hypot(x - boss.x, y - boss.y);
  if (far > 2) {
    const d = normalize(x - boss.x, y - boss.y);
    const step = Math.min(far, SINKS * dt);
    boss.x += d.x * step;
    boss.y += d.y * step;
  }
  boss.angle = Math.PI / 2;
}
