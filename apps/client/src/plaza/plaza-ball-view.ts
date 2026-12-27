/**
 * The ball as you see it: the match on the pitch (plaza-pitch.ts), run on in
 * your own timeline.
 *
 * Your fighter is a network trip ahead of the server's news, and the ball has
 * to be where your feet are, not where they were. So the browser runs the
 * same match the server does: your body step by step as you walk it, the pitch
 * bots by the thinking they do on the server, the other players on along
 * their last way. When news comes, it starts again from the server's ball at
 * the news's moment and plays the time since again, your own steps and shots
 * included (you wrote them down: `log`, `kicks`). What it finds is where the
 * server's ball will be once it has all that too, so there is nothing to
 * ignore for a while after your touch and correct later: only what another
 * player did meanwhile is news, and that glides in (`vis`).
 *
 * (Before, the ball ran in your timeline with nobody but you at it, and after
 * your touch up to 220 px of disagreement was left alone for the lag and a
 * quarter of a second more: scripts/perf/plaza-ball-sim.ts measured it.)
 */
import {
  PLAZA_STEP_MS,
  plazaBallStart,
  plazaBody,
  type PlazaBody,
  type PlazaState,
} from "../../../../packages/shared/src/plaza";
import {
  PLAZA_KICK,
  kickAim,
  type BallBody,
  type Way,
} from "../../../../packages/shared/src/plaza-ball";
import {
  PITCH_HOLD,
  PITCH_JOB,
  WalkLog,
  botAim,
  pitchMatch,
  stepPitch,
  type PitchJob,
  type PitchKick,
  type PitchMatch,
  type PitchPerson,
} from "../../../../packages/shared/src/plaza-pitch";
import type { BallMoment } from "../game-audio/pitch-tracker";

export const BALL_VIEW = {
  /** News never replays more than this (ms): past it, a lost stream. */
  replay: 1000,
  /** What the news moved glides in with this time constant (s). */
  ease: 0.09,
  /** … and a pitch bot with this one, its speed changing as smoothly. */
  botEase: 0.09,
  /** … and past this it is another place altogether: go there (px). */
  jump: 420,
  /** Your own steps kept (ms), and how often the older ones go. */
  keep: 1400,
  tidy: 250,
} as const;

/** Another player's place at a moment of the server's clock. */
export type PlaceAt = (id: number, serverMs: number) => Way | undefined;

const NO_KICKS: readonly PitchKick[] = [];
/** A shot of yours, on your step clock. */
interface MyKick extends PitchKick {
  /** Its number among your inputs (plaza-predict.ts, `send`). */
  n: number;
  /** When you took it: `t` moves on while the server hasn't heard of it. */
  took: number;
}
interface Glide {
  x: number;
  y: number;
}
/** A bot's: it goes on at the speed it was drawn at and takes up the news's
 * from there. (Gliding as the ball does, it jerked on with each news.) */
interface BotGlide extends Glide {
  vx: number;
  vy: number;
}
/** That glide `dt` seconds on: a spring that doesn't swing. */
function glideOn(g: BotGlide, dt: number) {
  const w = 1 / BALL_VIEW.botEase,
    k = Math.exp(-w * dt),
    ax = g.vx + w * g.x,
    ay = g.vy + w * g.y;
  g.x = (g.x + ax * dt) * k;
  g.y = (g.y + ay * dt) * k;
  g.vx = ax * k - w * g.x;
  g.vy = ay * k - w * g.y;
}

export class PlazaBallView {
  /** The match at your own moment (ms on your step clock). */
  private match: PitchMatch = pitchMatch(0);
  private log = new WalkLog();
  private kicks: MyKick[] = [];
  private kickedAt = -Infinity;
  private offered = false;
  /** Drawn less where it is: what the last news moved, on its way in. */
  private vis: Glide = { x: 0, y: 0 };
  private botVis = new Map<number, BotGlide>();
  private others: PitchPerson[] = [];
  /** You as the match asks for you, and all of you (set by the news). */
  private readonly mine: PitchPerson = {
    id: 0,
    rules: 1,
    at: (t) => this.log.at(t)!,
    kicks: (from, to) =>
      this.kicks.length
        ? this.kicks.filter((k) => k.t >= from && k.t < to)
        : NO_KICKS,
  };
  private everyone: PitchPerson[] = [];
  /** When the old steps were last let go (your step clock, ms). */
  private tidied = -Infinity;
  private me = 0;
  /** Whether news of a ball has come, and whether this server plays by
   * today's rules (an older one: the first kick, and no KICK). */
  started = false;
  private modern = false;
  /** Goals this visit, by walker id: yours, and those of whoever else is at
   * the pitch. */
  readonly goals = new Map<number, number>();

  /** Your body after the step that ended at `t` (your step clock). */
  walked(t: number, body: PlazaBody, stick: Way) {
    this.log.push(t, body, stick);
    if (this.started) this.runTo(t);
    if (Math.abs(t - this.tidied) < BALL_VIEW.tidy) return;
    this.tidied = t;
    const old = t - BALL_VIEW.keep;
    this.log.trim(old);
    while (this.kicks.length && this.kicks[0].took < old) this.kicks.shift();
  }
  /** Your own path was corrected by this much. */
  shift(dx: number, dy: number) {
    this.log.shift(dx, dy);
  }

  private runTo(t: number) {
    const m = this.match,
      people = this.people();
    if (t - m.t > BALL_VIEW.replay) m.t = t - PLAZA_STEP_MS;
    while (t - m.t > 1e-3)
      stepPitch(m, people, Math.min(PLAZA_STEP_MS, t - m.t));
  }
  private people() {
    return this.log.empty ? this.others : this.everyone;
  }

  /**
   * News: the server's ball and match, with you in it where you were at
   * `mine` on your clock, run on to `now` (your last whole step). `place`
   * says where the other players are (the snapshot's moment and on from it).
   */
  news(s: PlazaState, mine: number, now: number, place: PlaceAt) {
    if (!s.ball || s.ball.length < 7) return;
    const [x, y, z, vx, vy, vz, lock] = s.ball as number[],
      p = s.pitch,
      from = Math.max(mine, now - BALL_VIEW.replay) + (p?.at ?? 0),
      was = this.drawn(),
      wasLocked = this.match.ball.lock > 0,
      bots = new Map(this.bots().map((b) => [b.id, b]));
    this.me = s.me;
    this.modern = !!p;
    const m: PitchMatch = {
      t: from,
      ball: { x, y, z, vx, vy, vz, lock },
      bots: (p?.bots ?? [])
        // (A server not yet replaced still benches some: they don't play.)
        .filter(([, , benched]) => !benched)
        .map(([id, side, , bx, by, sx, sy, rest, keeper, job, kept]) => ({
          id,
          side,
          keeper: !!keeper,
          body: plazaBody(bx, by),
          stick: { x: sx, y: sy },
          aim: { x: 0, y: 0 },
          rest,
          job: (job ?? PITCH_JOB.goes) as PitchJob,
          kept: kept ?? 0,
        })),
      last: p?.last || null,
      shy: p?.shy ? { id: p.shy[0], left: p.shy[1] } : null,
      // (An older server's bots, who have no jobs, think another way.)
      think: p?.bots.some((b) => b[9] === undefined)
        ? PITCH_HOLD
        : (p?.think ?? 0),
      shots: p?.shots ?? 0,
    };
    this.others = (p?.players ?? []).map(([id, , rules]) =>
      walkingOn(id, rules, (t) => place(id, s.now + (t - from))),
    );
    this.goals.clear();
    this.goals.set(s.me, p?.goals ?? 0);
    for (const [id, , , goals] of p?.players ?? [])
      this.goals.set(id, goals ?? 0);
    this.mine.id = this.me;
    this.mine.rules = this.modern ? 2 : 1;
    this.everyone = [this.mine, ...this.others];
    // A shot still on its way when this left the server isn't in it, though
    // its moment has passed there: it goes off as it arrives, so from here.
    // (Taken for played, it left the ball lying where you shot it from.)
    const heard = s.ack?.[0] ?? 0;
    for (const k of this.kicks) if (k.n > heard && k.t < from) k.t = from;
    this.match = m;
    const people = this.people();
    for (const bot of m.bots) bot.aim = botAim(m, bot, people);
    this.runTo(now);
    // Shown where it was, and gliding on to where it is.
    const b = this.match.ball,
      dx = was.x - b.x,
      dy = was.y - b.y,
      // Back at the centre after a goal is a jump, as it always was.
      back = wasLocked && b.lock <= 0 && s.pitch !== undefined && lock <= 0;
    this.vis =
      !this.started || Math.hypot(dx, dy) > BALL_VIEW.jump || back
        ? { x: 0, y: 0 }
        : { x: dx, y: dy };
    this.botVis.clear();
    for (const bot of m.bots) {
      const w = bots.get(bot.id);
      if (!w) continue;
      const gx = w.x - bot.body.x,
        gy = w.y - bot.body.y;
      if (Math.hypot(gx, gy) < BALL_VIEW.jump)
        this.botVis.set(bot.id, {
          x: gx,
          y: gy,
          vx: w.vx - bot.body.vx,
          vy: w.vy - bot.body.vy,
        });
    }
    this.started = true;
  }

  /** You are nowhere near the pitch: no news of it comes, nothing to run. */
  away() {
    this.started = false;
    this.modern = false;
    this.goals.clear();
    this.match.bots = [];
  }

  /** A frame of `dt` seconds: what the news moved glides in. */
  frame(dt: number) {
    const k = Math.exp(-dt / BALL_VIEW.ease);
    this.vis.x *= k;
    this.vis.y *= k;
    for (const g of this.botVis.values()) glideOn(g, dt);
  }

  /** The ball as drawn, `rest` seconds past your last whole step. */
  drawn(rest = 0) {
    const b = this.started ? this.match.ball : plazaBallStart(),
      on = b.lock > 0 ? 0 : rest;
    return {
      x: b.x + this.vis.x + b.vx * on,
      y: b.y + this.vis.y + b.vy * on,
      z: b.z,
      lock: b.lock,
    };
  }
  /** The ball in play as it moves now, and who had it last, for its sounds
   * (game-audio/pitch-tracker.ts); null: no news of it. */
  moment(): BallMoment | null {
    if (!this.started) return null;
    const { ball, last, bots } = this.match,
      { x, y, vx, vy, lock } = ball;
    const keeper = bots.some((b) => b.id === last && b.keeper);
    return { x, y, vx, vy, lock, last, keeper };
  }
  /** The pitch bots in your timeline, as drawn (none from an older server). */
  bots(rest = 0) {
    return this.match.bots.map(({ id, body }) => {
      const g = this.botVis.get(id);
      return {
        id,
        x: body.x + (g?.x ?? 0) + body.vx * rest,
        y: body.y + (g?.y ?? 0) + body.vy * rest,
        vx: body.vx + (g?.vx ?? 0),
        vy: body.vy + (g?.vy ?? 0),
      };
    });
  }

  /** KICK is offered: the ball lies near `body`, and this server knows it. */
  canKick(body: Pick<BallBody, "x" | "y" | "z">) {
    const b = this.match.ball;
    this.offered =
      this.modern &&
      b.lock <= 0 &&
      Math.hypot(b.x - body.x, b.y - body.y) <=
        (this.offered ? PLAZA_KICK.leave : PLAZA_KICK.reach);
    return this.offered;
  }
  /**
   * Shoot at `t` (your step clock) the way `stick` is pushed (standing: at
   * the ball), if the ball is near and the last shot long enough ago. `tell`
   * sends the way to the server and returns the input's number.
   */
  kick(t: number, body: BallBody, stick: Way, tell: (way: Way) => number) {
    if (!this.canKick(body)) return false;
    if (t - this.kickedAt < PLAZA_KICK.every * 1000) return false;
    const aim = kickAim(body, stick, this.match.ball),
      r = (n: number) => Math.round(n * 1000) / 1000,
      sent = { x: r(aim.x), y: r(aim.y) },
      len = Math.hypot(sent.x, sent.y);
    this.kickedAt = t;
    // The way it is told to the server, to the last decimal.
    const way = { x: sent.x / len, y: sent.y / len };
    this.kicks.push({ t, took: t, n: tell(sent), aim: way });
    return true;
  }
}

/** Another player, walking on from the news along their last way. */
function walkingOn(
  id: number,
  rules: 1 | 2,
  place: (t: number) => Way | undefined,
): PitchPerson {
  const step = 50;
  return {
    id,
    rules,
    kicks: () => NO_KICKS,
    at(t) {
      const here = place(t) ?? { x: -1e4, y: -1e4 },
        before = place(t - step) ?? here,
        vx = ((here.x - before.x) * 1000) / step,
        vy = ((here.y - before.y) * 1000) / step,
        speed = Math.hypot(vx, vy);
      return {
        ...here,
        z: 0,
        speed,
        dash: speed > 480 ? 0.05 : 0,
        stick: speed > 20 ? { x: vx / speed, y: vy / speed } : { x: 0, y: 0 },
      };
    },
  };
}
