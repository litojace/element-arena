/**
 * Chapter 3's story phase, "Lights On" (docs/story/chapter-3.md, section 8):
 * at 5% health every lantern in the yard goes out, and Inkpurr hides among
 * more copies than ever. Duskveil hands the player the only light there is.
 * In it the copies cast no shadow; the real one, curled up by one of the
 * north wall's empty posts, does. All fight long a shadow meant "hit that
 * one": here the lantern is hung beside it, and the player stands in its
 * light for six seconds without hitting it, while the copies walk back into
 * its shadow.
 *
 * A swipe knocks the lantern loose; if it goes out on the ground the go is
 * lost, and Duskveil has another (phase-goes.ts).
 */
import {
  normalize,
  type Fighter,
} from "../../../../../../packages/shared/src/index.js";
import { standsIn } from "../../../../../../packages/shared/src/raid-safe-place.js";
import {
  LANTERN_HIDER,
  LANTERN_POSTS,
} from "../../../../../../packages/shared/src/story/lantern.js";
import { STORY_LINES } from "../../../../../../packages/shared/src/story/lines.js";
import type { GloomshadeArena } from "../../../raid-gloomshade.js";
import type { RaidStoryContext, RaidStoryPhase } from "../../../raid-story.js";
import type { KeeperSeats } from "../keeper.js";
import { phaseInGoes, type GoContext, type PhaseGo } from "../phase-goes.js";
import { lightsOnMoves } from "./allies.js";
import { CarriedLantern } from "./carried-lantern.js";
import { LightsOnCopies } from "./copies.js";
import { LIGHTS_ON, lightsOnSetting } from "./numbers.js";

const n = LIGHTS_ON;
/** What the first go opens with, each at its time (LIGHTS_ON.says). */
const OPENING = [
  STORY_LINES.c3WhichOne,
  STORY_LINES.c3WhichOneIs,
  STORY_LINES.c3Me,
  STORY_LINES.c3StopHitting,
  STORY_LINES.c3YouCarry,
];
/** From here on "Stop hitting" has given way to the line after it (s). */
const STOP_GONE = n.says[4];
/** "Shh. That's the real one." at most this often (s). */
const SHH_EVERY = 3;
/** Moving less than this in a tick is standing still (px). */
const STILL = 1.5;

/** Inkpurr's own room: the phase is only ever played there. */
const yard = (ctx: RaidStoryContext) => ctx.arena as GloomshadeArena;

/** What a go is doing, for the raiders' moves (allies.ts). */
export interface LightsOnGo {
  lantern?: CarriedLantern;
  copies?: LightsOnCopies;
  /** Where the real one hides. */
  post: { x: number; y: number };
}

/** What the whole phase remembers, however many goes it takes. */
interface Told {
  /** "Stop hitting" has come back for a player who hit it all the same. */
  stopAgain: boolean;
}

export function lightsOn(seats: KeeperSeats): RaidStoryPhase {
  const told: Told = { stopAgain: false };
  return phaseInGoes(seats, {
    at: n.at,
    of: n.hold,
    opens: STORY_LINES.c3WhichOne,
    again: [STORY_LINES.c3Another],
    begin: () => {
      told.stopAgain = false;
    },
    go: (ctx) => new Go(seats, ctx, told),
  });
}

class Go implements PhaseGo, LightsOnGo {
  lantern?: CarriedLantern;
  copies?: LightsOnCopies;
  readonly post: { x: number; y: number };
  private readonly setting;
  private readonly startedAt: number;
  private readonly random: () => number;
  private readonly moves;
  private said = 0;
  /** Seconds the player has stood still by the post, and in the light. */
  private still = 0;
  private stood = 0;
  private last?: { x: number; y: number };
  private shhAt = -SHH_EVERY;

  constructor(
    private readonly seats: KeeperSeats,
    ctx: GoContext,
    private readonly told: Told,
  ) {
    const { arena, lost, eased } = ctx;
    this.setting = lightsOnSetting(seats.encore, eased);
    this.startedAt = arena.time;
    this.random = seeded(arena.raid.seed + lost * 7919);
    this.moves = lightsOnMoves(seats, this);
    // Somewhere else each go, never the post nearest the player.
    const me = this.player(ctx);
    const far = (p: { x: number; y: number }) =>
      me ? Math.hypot(p.x - me.x, p.y - me.y) : 0;
    const posts = [...LANTERN_POSTS].sort((a, b) => far(b) - far(a));
    this.post = posts[Math.floor(this.random() * (posts.length - 1))];
    if (lost === 0) this.snuff(ctx);
    else this.hide(ctx);
  }

  private player(ctx: RaidStoryContext): Fighter | undefined {
    return ctx.arena.heroes().find((p) => p.id === this.seats.playerId);
  }
  /** The first go: the yard's lanterns die over a second, as snuffed ones do. */
  private snuff(ctx: RaidStoryContext) {
    ctx.arena.raid.lanterns?.forEach((l, lantern) => {
      if (l.lit) ctx.warn("snuff", l.x, l.y, n.light, n.dark).lantern = lantern;
    });
  }
  /** Dark: the copies are everywhere, and the real one is by its post. */
  private hide(ctx: RaidStoryContext) {
    const { arena, boss } = ctx;
    ctx.clear();
    for (const l of arena.raid.lanterns ?? [])
      Object.assign(l, { lit: false, hits: 0 });
    if (boss) {
      boss.x = this.post.x + LANTERN_HIDER.dx;
      boss.y = this.post.y + LANTERN_HIDER.dy;
      boss.angle = Math.PI / 2;
      boss.statuses = [];
    }
    // Whatever marked it, or opened its core, is over with the fight.
    Object.assign(arena.raid, {
      exposedUntil: 0,
      staggerUntil: 0,
      revealUntil: 0,
    });
    this.copies = new LightsOnCopies(
      ctx,
      this.setting,
      this.random,
      arena.time + this.setting.every,
    );
  }

  step(ctx: GoContext, dt: number) {
    const { arena, lost } = ctx;
    const age = arena.time - this.startedAt;
    if (lost === 0)
      while (this.said < OPENING.length && age >= n.says[this.said])
        arena.raid.message = OPENING[this.said++];
    if (!this.copies) {
      if (age < n.dark) return;
      this.hide(ctx);
    }
    if (!this.lantern?.hung)
      this.stopHitting(ctx, lost > 0 || age >= STOP_GONE);
    if (!this.lantern) {
      if (age >= n.lit[lost ? 1 : 0]) this.light(ctx);
    } else if (!this.stepLantern(ctx, dt)) return;
    this.stepCopies(ctx, dt);
    const { boss } = ctx;
    if (boss) yard(ctx).stepCurses(dt, boss);
  }

  /**
   * Until the lantern hangs nothing answers a hit on the real one, so the
   * first after "Stop hitting" has `gone` brings the line back, once.
   */
  private stopHitting(ctx: GoContext, gone: boolean) {
    const room = yard(ctx);
    const struck = room.heldStruckBy === this.seats.playerId;
    room.heldStruckBy = undefined;
    if (!struck || !gone || this.told.stopAgain) return;
    this.told.stopAgain = true;
    ctx.arena.raid.message = STORY_LINES.c3StopHitting;
  }

  /** Duskveil lights its own (or whoever stands beside the player). */
  private light(ctx: GoContext) {
    const { arena } = ctx;
    const allies = arena
      .heroes()
      .filter((p) => this.seats.allies.includes(p.id) && p.hp > 0);
    const by =
      allies.find((p) => p.character === "duskveil") ??
      allies[0] ??
      this.player(ctx);
    if (!by) return;
    this.lantern = new CarriedLantern(arena, by, this.setting.fallen);
  }

  /** The lantern's part of the tick. False when the go ended in it. */
  private stepLantern(ctx: GoContext, dt: number): boolean {
    const lantern = this.lantern!;
    const me = this.player(ctx);
    if (!lantern.step()) {
      ctx.lose();
      return false;
    }
    if (!me) return true;
    if (lantern.hung) return this.stand(ctx, me, dt);
    const { x, y, held } = lantern.state;
    if (held !== me.id) {
      if (me.hp > 0 && Math.hypot(x - me.x, y - me.y) < n.touch)
        lantern.take(me);
      this.still = 0;
    } else {
      const byPost =
        Math.hypot(me.x - this.post.x, me.y - this.post.y) < n.hangReach;
      this.still = byPost && this.stands(me) ? this.still + dt : 0;
      if (this.still >= n.hang) lantern.hang(this.post);
    }
    this.last = { x: me.x, y: me.y };
    return true;
  }
  private stands(me: Fighter) {
    return (
      !!this.last && Math.hypot(me.x - this.last.x, me.y - this.last.y) < STILL
    );
  }
  /** The lantern hangs: six seconds in its light, the real one untouched. */
  private stand(ctx: GoContext, me: Fighter, dt: number): boolean {
    const { arena } = ctx;
    const room = yard(ctx);
    if (room.heldStruckBy === me.id) {
      this.stood = 0;
      if (arena.time - this.shhAt >= SHH_EVERY) {
        this.shhAt = arena.time;
        arena.raid.message = STORY_LINES.c3RealOne;
      }
    } else if (standsIn(me, (x, y) => this.lantern!.lights({ x, y })))
      this.stood += dt;
    room.heldStruckBy = undefined;
    ctx.count(this.stood);
    if (this.stood < n.hold) return true;
    arena.raid.warnings = [];
    arena.raid.decoys = [];
    arena.raid.curses = {};
    ctx.finish(true);
    arena.raid.message = STORY_LINES.c3StepsIn;
    return false;
  }

  /** Where the real one's shadow falls while the lantern lights it: its head. */
  private shadow(boss: Fighter) {
    if (!this.lantern?.lights(boss)) return undefined;
    const { x, y } = this.lantern.state;
    const d = normalize(boss.x - x, boss.y - y);
    return { x: boss.x + d.x * n.shadow, y: boss.y + d.y * n.shadow };
  }

  /** The copies' part: who was hit, who swiped, and what it knocked loose. */
  private stepCopies(ctx: GoContext, dt: number) {
    const { boss, arena } = ctx;
    const copies = this.copies!;
    if (!boss) return;
    const { onCopy } = yard(ctx).strikes(boss);
    const decoys = arena.raid.decoys ?? [];
    // One each a tick: here they crowd, and a swing that caught three would
    // curse three times over (the raid's stand far apart).
    const struck = new Set<string>();
    for (let i = decoys.length - 1; i >= 0; i--) {
      const { id } = decoys[i];
      const by = onCopy(decoys[i]);
      if (!by || struck.has(by.id)) continue;
      struck.add(by.id);
      // The player's own hit curses them, as in the raid. An ally only
      // bats it away: guarding the light is its part, not a wrong guess.
      if (by.id === this.seats.playerId) yard(ctx).popDecoy(i, by);
      copies.gone(id);
    }
    const lantern = this.lantern;
    const me = this.player(ctx);
    const prey = lantern?.hung ? me : lantern?.bearer;
    const inSight = [me, lantern?.state, this.shadow(boss)].filter(
      (p) => p !== undefined,
    );
    for (const from of copies.step(dt, prey, this.stood / n.hold, inSight))
      if (!lantern?.hung) lantern?.knock(from);
  }

  botInput(ctx: GoContext, bot: Fighter, input: Parameters<Moves>[2]) {
    return this.moves(ctx, bot, input);
  }
}
type Moves = ReturnType<typeof lightsOnMoves>;

/** Numbers 0–1 from a seed: the same room plays the same phase. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
