/**
 * The stage's escort in its room (packages/shared/src/story/escort.ts has
 * who they are and their numbers): seated on the player's side, moved by
 * this alone, hunted by some of the foes. The room asks it who hunts it and
 * loses the stage when it has no health left (story-spire.ts).
 */
import {
  RULES,
  blankInput,
  blocked,
  move,
  normalize,
  type Fighter,
  type Input,
  type Vec,
} from "../../../../packages/shared/src/index.js";
import {
  STORY_ESCORTS,
  type EscortSnapshot,
  type EscortStep,
  type EscortWalk,
  type StoryEscortId,
} from "../../../../packages/shared/src/story/escort.js";
import type { StorySnapshot } from "../../../../packages/shared/src/story/room-plan.js";
import type { Arena } from "../simulation.js";
import { ESCORT_OPENINGS, type EscortOpening } from "./escort-openings.js";

/** The champion whose kit a body names and never uses: one with no passive. */
const BODY_KIT = "voltkit";
/** It stands once it hasn't moved for this long (s): no flicker between steps. */
const STANDS_AFTER = 0.15;
const apart = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/** The open spot nearest a point. */
function openSpot(at: Vec): Vec {
  for (let reach = 0; reach <= 240; reach += 10)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const spot = {
        x: at.x + Math.cos(a) * reach,
        y: at.y + Math.sin(a) * reach,
      };
      if (!blocked(spot.x, spot.y)) return spot;
    }
  return at;
}

export class StoryEscort {
  readonly fighter: Fighter;
  readonly row;
  /** Its lowest share of health so far (the goal `escort-above`). */
  lowest = 1;
  private doing: EscortStep = "stand";
  private since: number;
  private movedAt = -Infinity;
  private hitAt?: number;
  /** Its scene before the first wave, if it has one (escort-openings.ts). */
  private readonly opening?: EscortOpening;
  /** Where it is: no push, pull or carry moves it but this. */
  private at: Vec;
  /** Its whole health: its own, not its kit's. */
  private readonly health: number;
  /** The foes in the order they came: who hunts it. */
  private readonly came: string[] = [];
  private lastHit = 0;
  private lastSqueak = -Infinity;
  private heldUpSince?: number;
  private still = { x: 0, y: 0, since: 0 };
  private standing = new Map<string, number>();

  constructor(
    private readonly arena: Arena,
    private readonly body: StoryEscortId,
    name: string,
    private readonly playerId: string,
  ) {
    this.row = STORY_ESCORTS[body];
    this.health = this.row.health;
    this.fighter = arena.add(`story-escort-${arena.code}`, name, BODY_KIT);
    Object.assign(this.fighter, {
      body,
      hp: this.health,
      team: 0,
      ready: true,
      locked: true,
    });
    arena.walls();
    this.at = openSpot(this.row.at ?? this.player ?? this.fighter);
    this.since = arena.time;
    this.place();
    const { player } = this;
    if (player)
      this.opening = ESCORT_OPENINGS[body]?.(this.fighter, player, arena.time);
  }

  /** Its opening is still going: no foe comes yet. */
  get opens() {
    return !!this.opening && !this.opening.done;
  }

  private get player() {
    return this.arena.players.find((p) => p.id === this.playerId);
  }
  private foes() {
    const side = this.arena.teamOf(this.fighter);
    return this.arena.players.filter(
      (p) => p.hp > 0 && !p.out && this.arena.teamOf(p) !== side,
    );
  }

  private place() {
    Object.assign(this.fighter, {
      ...this.at,
      vx: 0,
      vy: 0,
      lastInput: blankInput(),
    });
  }

  /** How ready a foe is to go for `p` (Arena.botTargetWeight), or no say. */
  weight(p: Fighter, foe: Fighter | undefined): number | undefined {
    if (!foe || this.arena.teamOf(foe) === this.arena.teamOf(this.fighter))
      return undefined;
    if (!this.came.includes(foe.id)) this.came.push(foe.id);
    const { hunted } = this.row;
    const hunts = hunted[this.came.indexOf(foe.id) % hunted.length];
    if (p === this.fighter) return hunts ? 1 : 0;
    return hunts ? 0 : undefined;
  }

  /**
   * While its opening goes on, the allies stand where they are and watch it.
   * Then one who guards it walks back to it; any other moves as it would.
   */
  guardInput(bot: Fighter, input: Input): Input {
    if (this.opens && this.isAlly(bot))
      return { ...blankInput(), aimX: this.at.x, aimY: this.at.y };
    const guard = this.row.guard;
    if (bot.character !== guard?.champion || !this.isAlly(bot)) return input;
    if (bot.hp <= 0 || apart(bot, this.at) <= guard.within) return input;
    const d = normalize(this.at.x - bot.x, this.at.y - bot.y);
    return { ...input, dx: d.x, dy: d.y };
  }
  private isAlly(p: Fighter) {
    return this.arena.teamOf(p) === this.arena.teamOf(this.fighter);
  }

  /** A heal reaches it as anyone, up to its own health. */
  heal(amount: number) {
    const healed = Math.min(amount, this.health - this.fighter.hp);
    if (this.fighter.hp > 0 && healed > 0) this.fighter.hp += healed;
  }

  /** One tick, after the room moved everyone. */
  step(dt: number) {
    this.readHits();
    if (this.opening && !this.opening.done) {
      this.opening.step(dt, this.arena.time);
      this.at = { x: this.fighter.x, y: this.fighter.y };
      return;
    }
    const { player } = this;
    const { follows } = this.row;
    if (follows && player && this.fighter.hp > 0) {
      const from = { ...this.at };
      this.follow(follows, player, dt);
      if (apart(from, this.at) > 0) this.movedAt = this.arena.time;
      const calm = this.isCalm(follows.calm, player);
      if (calm) this.heal(follows.calm.heals * dt);
      this.goTo(calm ? "calm" : this.moving() ? "follow" : "stand");
    }
    this.place();
  }
  private moving() {
    return this.arena.time - this.movedAt < STANDS_AFTER;
  }
  private goTo(step: EscortStep) {
    if (this.doing === step) return;
    this.doing = step;
    this.since = this.arena.time;
  }

  /** Who was hit this tick: it squeaks when it was, and the quiet is broken. */
  private readHits() {
    const { arena, fighter } = this;
    for (const p of arena.players) {
      const before = this.standing.get(p.id) ?? p.hp;
      this.standing.set(p.id, p.hp);
      if (p.hp >= before) continue;
      this.lastHit = arena.time;
      if (p === fighter) this.hitAt = arena.time;
      const { squeak } = this.row;
      if (p !== fighter || !squeak || arena.time < this.lastSqueak + squeak)
        continue;
      this.lastSqueak = arena.time;
      for (const foe of this.foes()) arena.status(foe, "slow", squeak);
    }
    this.lowest = Math.min(this.lowest, Math.max(0, fighter.hp) / this.health);
  }

  /** Behind the player, on the side away from the nearest foe. */
  private follow(walk: EscortWalk, player: Fighter, dt: number) {
    const near = this.foes().sort(
      (a, b) => apart(a, player) - apart(b, player),
    )[0];
    const away = normalize(
      near ? player.x - near.x : this.at.x - player.x,
      near ? player.y - near.y : this.at.y - player.y,
    );
    const goal = {
      x: player.x + away.x * walk.behind,
      y: player.y + away.y * walk.behind,
    };
    const left = apart(this.at, goal);
    if (left < 4) {
      this.heldUpSince = undefined;
      return;
    }
    const speed = apart(this.at, player) > walk.far ? walk.hurry : walk.speed;
    const stride = Math.min(left, speed * dt);
    const from = { ...this.at };
    const d = normalize(goal.x - from.x, goal.y - from.y);
    move(this.at, d.x * stride, d.y * stride);
    this.fighter.angle = Math.atan2(d.y, d.x);
    // A wall in the way: only its own way round it, never for long. (Beside
    // the player with a wall behind them, it is where it can be.)
    const moving = apart(from, this.at) >= stride * 0.3;
    if (moving || apart(this.at, player) <= walk.behind) {
      this.heldUpSince = undefined;
      return;
    }
    this.heldUpSince ??= this.arena.time;
    if (this.arena.time - this.heldUpSince < walk.stuck) return;
    this.heldUpSince = undefined;
    this.at = openSpot({
      x: player.x + away.x * RULES.radius * 2,
      y: player.y + away.y * RULES.radius * 2,
    });
    this.arena.event("burst", this.at, 0x9be37a, undefined, this.fighter.id);
  }

  /** The player keeps still beside it and it is quiet: it hums and mends. */
  private isCalm(calm: EscortWalk["calm"], player: Fighter) {
    const { time } = this.arena;
    if (apart(player, this.still) > 2)
      this.still = { x: player.x, y: player.y, since: time };
    return (
      apart(this.at, player) <= calm.near &&
      time - this.still.since >= calm.still &&
      time - this.lastHit >= calm.quiet
    );
  }

  /** Its part of the story's snapshot, with its opening's. */
  snapshot(): Partial<StorySnapshot> {
    const escort: EscortSnapshot = {
      id: this.fighter.id,
      body: this.body,
      health: this.health,
      step: this.doing,
      since: this.since,
      ...(this.hitAt === undefined ? {} : { hitAt: this.hitAt }),
    };
    return { ...this.opening?.snapshot(), escort };
  }
}
