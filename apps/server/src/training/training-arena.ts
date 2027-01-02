import {
  ARENAS,
  blankInput,
  fullHealthOf,
  leadsOut,
  pressesAction,
  TRAINING_HURT_TO,
  TRAINING_FIGHTER,
  TRAINING_RIVAL,
  TRAINING_STEPS,
  trainingAction,
  wayMove,
  type Ability,
  type CourtLayout,
  type Fighter,
  type Input,
  type Projectile,
  type Snapshot,
  type TrainingAction,
} from "../../../../packages/shared/src/index.js";
import { BotBrain } from "../bot.js";
import { Arena } from "../simulation.js";
import { Lesson, TRAINING_SPOT } from "./lesson.js";
import { BEFORE_ORB } from "./orb-steps.js";

/*
 * A new player's training match (docs/onboarding.md): one seat, one rival
 * who follows the lesson, and the only room in the game where time can
 * stand still. The stop lives in this class alone: no other room has it, and
 * the base Arena knows nothing of it.
 */

/** Nobody falls below this share of their health: the player in the last
 *  fight, the rival before it. */
const PLAYER_FLOOR = 0.4;
const RIVAL_FLOOR = 0.35;
/** The ultimate takes most of what is left: its own numbers show. */
const RIVAL_LAST = 0.05;

/** A walk that was under way when time stopped starts nothing for this many
 *  ticks (0.4 s): the stop has to be seen. */
const SETTLE_TICKS = 12;

/** How it ended: `left` is closing it without the skip. */
export type TrainingEnd = "done" | "skipped" | "left";
export interface TrainingReport {
  result: TrainingEnd;
  /** Steps learned, 0 to TRAINING_STEPS.length. */
  reached: number;
  seconds: number;
}

/** The rival's seat is a bot's (never waited for), but the lesson plays it. */
class LessonBrain extends BotBrain {
  override think(): Input {
    return blankInput();
  }
}

export class TrainingArena extends Arena {
  private lesson?: Lesson;
  /** Stopped by the player: the skip question, Settings, a turned phone. */
  private held = false;
  private wasPaused = false;
  /** Ticks since time stopped for the lesson. */
  private stoppedTicks = 0;
  private openedAt = Date.now();
  private ended = false;
  /** Coins the account was paid for it, once saved. */
  coins?: number;

  constructor(
    code: string,
    private opts: {
      /** The step to start at (an earlier try's). */
      from: number;
      replay: boolean;
      onStep?: (step: number) => void;
      onEnd?: (report: TrainingReport) => void;
    },
  ) {
    super(code);
    this.fixedCourt = "tide-pools";
  }
  get replay() {
    return this.opts.replay;
  }
  get step() {
    return this.lesson?.step ?? this.opts.from;
  }
  /** Seat the rival and go straight to the lesson: no briefing, no count. */
  open() {
    const id = `bot-${this.code}`;
    this.players[0].character = TRAINING_FIGHTER;
    Object.assign(this.add(id, CHARACTER_NAME, TRAINING_RIVAL), {
      ready: true,
      locked: true,
    });
    this.bots.set(id, new LessonBrain(id, "easy"));
    this.start();
    this.phase = "playing";
    this.lesson = new Lesson(this, this.opts.from);
  }

  /* -------------------------------------------- the stop in time */

  /** Does time stand still now? */
  get stopped() {
    return this.held || !!this.lesson?.waiting;
  }
  hold(held: boolean) {
    if (this.phase !== "playing" || held === this.held) return;
    this.held = held;
    if (held) this.forgetInputs();
  }
  /** Presses waiting for a tick must not come out when time runs again. */
  private forgetInputs() {
    const me = this.players[0];
    this.clearInputQueue();
    this.clearBufferedSkills(me.id);
    me.lastInput = {
      ...blankInput(),
      aimX: me.lastInput.aimX,
      aimY: me.lastInput.aimY,
    };
  }
  /**
   * While time stands still an input is answered and dropped, unless it is
   * the press the lesson waits for: that one starts time and is played.
   */
  override enqueue(p: Fighter, input: Input) {
    if (!this.stopped) return super.enqueue(p, input);
    if (input.seq <= p.ack) return;
    const action = trainingAction(this.step);
    const early = action === "move" && this.stoppedTicks < SETTLE_TICKS;
    if (this.held || !action || early || !pressesAction(input, action)) {
      p.ack = input.seq;
      return;
    }
    const sure = this.surePress(action, input);
    this.lesson!.pressed();
    super.enqueue(p, { ...input, ...sure });
  }
  /** A first press always works, wherever the mouse is: a skill finds its
   *  mark, and a dash that would stay in the ice goes the way shown. */
  private surePress(action: TrainingAction, input: Input): Partial<Input> {
    const way = this.lesson!.way;
    if (action === "move") return {};
    if (action === "dash")
      return way && !leadsOut(way, input) ? wayMove(way.dir) : {};
    const rival = this.players[1];
    return { aimX: rival.x, aimY: rival.y };
  }
  override drainInputs() {
    if (!this.stopped) super.drainInputs();
  }
  override tick(dt?: number) {
    if (this.phase === "paused") {
      // The player is away: nobody is left to answer the skip question.
      this.held = false;
      this.wasPaused = true;
    } else if (this.wasPaused) {
      this.wasPaused = false;
      this.lesson?.again();
    }
    if (this.stopped) return void this.stoppedTicks++;
    this.stoppedTicks = 0;
    super.tick(dt);
    if (this.phase === "finished") return this.end("done");
    if (this.phase !== "playing" || !this.lesson) return;
    // The lesson has no clock: the round ends when the rival falls.
    this.deadline = this.time + ROUND;
    const before = this.lesson.step;
    this.lesson.update();
    if (this.lesson.waiting) this.forgetInputs();
    if (this.lesson.step !== before) this.opts.onStep?.(this.lesson.step);
    // She gives up: the round is the player's.
    if (this.lesson.step >= TRAINING_STEPS.length) this.players[1].hp = 0;
  }

  /* --------------------------------------- a lesson nobody loses */

  override damageLimit(target: Fighter) {
    if (!this.lesson) return super.damageLimit(target);
    const mine = target === this.players[0];
    const { id } = this.lesson;
    if (!mine && id === "finish") return super.damageLimit(target);
    // One hit hurts before the last fight: the one the green orb is for.
    if (mine && id !== "finish" && id !== "heal") return 0;
    const full = fullHealthOf(target, this.mode, this.players.length);
    return Math.max(0, target.hp - full * this.floorOf(mine, id));
  }
  private floorOf(mine: boolean, step?: string) {
    if (mine) return step === "heal" ? TRAINING_HURT_TO : PLAYER_FLOOR;
    return step === "ultimate" ? RIVAL_LAST : RIVAL_FLOOR;
  }
  override damage(
    target: Fighter,
    amount: number,
    owner: string,
    ability?: Ability,
  ) {
    super.damage(target, amount, owner, ability);
    if (ability && owner === this.players[0].id && target === this.players[1])
      this.lesson?.countHit(ability.id);
  }
  protected override screened(pr: Projectile) {
    const dies = super.screened(pr);
    if (dies && pr.owner === this.players[1].id) this.lesson?.countBlocked();
    return dies;
  }
  override botInput() {
    return this.lesson?.rivalInput() ?? blankInput();
  }
  /** One round, no hazards, no wall that rises. */
  override get introRounds() {
    return 1;
  }
  override stepArena() {}
  /** Before the last fight only the lesson's orbs come, for the player. */
  override stepOrbs() {
    if (this.lesson?.id === "finish") super.stepOrbs();
    else this.takeOrbs();
  }
  protected override mayTakeOrb(p: Fighter) {
    return p === this.players[0] || this.lesson?.id === "finish";
  }
  override orbTaken() {
    this.lesson?.orb.take(this.time);
  }
  /** The meter fills at the gold orb, not before. */
  override chargeUlt(p: Fighter, amount: number) {
    const before = p.ult ?? 0;
    super.chargeUlt(p, amount);
    if (p === this.players[0] && this.lesson && !this.lesson.mayFill)
      p.ult = Math.max(before, Math.min(p.ult!, BEFORE_ORB));
  }
  protected override playsCourts() {
    return true;
  }
  override layout(): CourtLayout {
    const { obstacles, orbs } = ARENAS["tide-pools"];
    return { obstacles, orbs, hazards: [] };
  }

  /* --------------------------------------------------- its ending */

  /** The player chose to skip. */
  skip() {
    this.end("skipped");
  }
  /** The seat was given up (left, or away too long). */
  override forfeit(winnerId: string) {
    this.end("left");
    super.forfeit(winnerId);
  }
  private end(result: TrainingEnd) {
    if (this.ended) return;
    this.ended = true;
    this.opts.onEnd?.({
      result,
      reached: result === "done" ? TRAINING_STEPS.length : this.step,
      seconds: Math.round((Date.now() - this.openedAt) / 1000),
    });
  }
  /** Where the player is to walk now. */
  private get spot() {
    return this.lesson?.id === "move" ? TRAINING_SPOT : this.lesson?.orb.spot;
  }
  override snapshot(remaining = 0): Snapshot {
    return {
      ...super.snapshot(remaining),
      training: {
        step: this.step,
        waiting: !!this.lesson?.waiting,
        held: this.held,
        ...(this.spot ? { spot: this.spot } : {}),
        ...(this.lesson?.id === "heal" && this.lesson.orb.taken
          ? { healed: true }
          : {}),
        ...(this.lesson?.way ? { way: this.lesson.way } : {}),
        replay: this.replay,
        ...(this.coins !== undefined ? { coins: this.coins } : {}),
      },
    };
  }
}
/** A round's length, pushed ahead every tick. */
const ROUND = 120;
const CHARACTER_NAME = "Glacelle";
