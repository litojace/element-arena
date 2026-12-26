/**
 * A match of Orb Ball: the ball, the pitch bots and whoever plays, stepped
 * PLAZA_STEP_MS at a time. The server runs the one that counts; the browser
 * runs the same one on from each snapshot to your own moment (a network trip
 * ahead of it), with the path you really walked and the bots' own thinking,
 * so it shows the ball where the server will have it
 * (apps/client/src/plaza/plaza-ball-view.ts).
 *
 * Nothing here is random: a bot's choices follow from the match itself, or
 * the browser would guess them wrong.
 */
import {
  PLAZA,
  PLAZA_PITCH,
  PLAZA_STEP_MS,
  inPitch,
  plazaBallRoll,
  plazaBallStart,
  plazaCollide,
  plazaStep,
  type PlazaBall,
  type PlazaBody,
} from "./plaza.js";
import {
  BALL_CONTACT,
  BALL_OVER,
  PLAZA_KICK,
  holdBall,
  launchBall,
  meetsBall,
  plazaKick,
  pushed,
  touchBall,
  type BallBody,
  type BallRules,
  type PitchSide,
  type Way,
} from "./plaza-ball.js";

/** A pitch bot: two a side, one in goal and one in the field, for good. */
export interface PitchBot {
  /** Its walker id. */
  id: number;
  side: PitchSide;
  /** It keeps its side's goal; the other of the two goes for the ball. */
  keeper: boolean;
  body: PlazaBody;
  /** The way it pushes until it thinks again. */
  stick: Way;
  /** The way it means the ball to go (length 1): not always where it runs,
   * or a bot chasing back would run the ball into its own goal. */
  aim: Way;
  /** Getting over a shot, or the ball just taken off it: seconds until it
   * may shoot again, jogging till then. */
  rest: number;
  /** What it is at, and for how much longer it won't change its mind (ms). */
  job: PitchJob;
  kept: number;
}
/** A shot someone took, at a moment of the match. */
export interface PitchKick {
  t: number;
  aim: Way;
}
/** A player at the pitch, as the match asks about them: on nobody's side,
 * and free to shoot at either goal. */
export interface PitchPerson {
  id: number;
  rules: BallRules;
  /** Their body at `t` (ms on the match's clock). */
  at(t: number): BallBody;
  /** Their shots from `from` up to `to` (ms), oldest first. */
  kicks(from: number, to: number): readonly PitchKick[];
}
export interface PitchMatch {
  /** The moment it is stepped to (ms). */
  t: number;
  ball: PlazaBall;
  bots: PitchBot[];
  /** Who touched the ball last. */
  last: number | null;
  /** Who just shot it, and for how long they don't touch it (ms). */
  shy: { id: number; left: number } | null;
  /** Until the bots think again (ms). */
  think: number;
  /** A number that says how far off the bots' next shot goes (SHOTS). */
  shots: number;
}
/** A goal: the side that scored, and who touched the ball last. */
export interface PitchGoal {
  side: PitchSide;
  scorer: number | null;
}

/** Tuned with scripts/perf/plaza-goal-rates.ts (docs/orb-ball.md). */
export const PITCH_BOT = {
  /** How often a bot thinks (ms). */
  think: 50,
  /** Its pace, of a player's: to the ball, with it at its feet (you can
   * catch it), along its goal line, and to its place while others play. */
  pace: 0.75,
  carry: 0.6,
  guard: 0.42,
  jog: 0.5,
  /** The ball taken off it by the other side: this long out of it (s). */
  beaten: 0.6,
  /** Its shot: speed (px/s), from how far of the goal, how often (s), and
   * how far off it can go (degrees either way). */
  kick: 600,
  range: 300,
  every: 1.2,
  miss: 10,
  /** It shoots at the middle of the mouth or this far to either side, past
   * whoever leaves this much room beside the shot (px). */
  corner: 45,
  gap: 26,
  /** With the ball this near its own goal line it boots it away (px). */
  clear: 240,
  /** Keeping goal: how far off the line (nearer, the crossbar covers an end
   * of the longest name, "Đội trưởng"), and how far either way of the middle
   * (px). */
  line: 36,
  posts: 47,
  /** A keeper goes out to a ball no person has, this near its goal line. */
  sweep: 150,
  /** Chasing back: how much it runs home against out to the side (px, to
   * 70 to the side). */
  chase: 190,
  /** A near tie for the ball goes to the one in the field (px). */
  tie: 24,
  /** An opponent this near the ball, in its way (within 60 degrees), is
   * taken on round the side (degrees), or the two would pass the ball back
   * and forth between them for good. */
  block: 78,
  round: 75,
} as const;
/**
 * With nobody but the bots at the ball (nobody within `near` px of it), a ball
 * that comes into a side's end (PITCH_BOT.clear) isn't booted out again at
 * once: within the first `band` px of it that side's bots rest for `wait`
 * seconds. Booting it to and fro they scored once in over two minutes. (By
 * their rest, not by another `clear`: an app without this rule is told of it,
 * and guesses right.)
 */
export const ALONE = { band: 40, wait: 0.42, near: 150 } as const;
/**
 * The shot count (PitchMatch.shots) is where the bots' misses come from. The
 * server draws where it starts for each kick-off, below `down` or from there
 * on: there it counts down. Always counted up, each miss turned on from the
 * last the same way round, and one side won 59% with a person looking on.
 * Far from 0, so it never gets below it.
 */
const SHOTS = { from: 100_000, down: 200_000, ways: 1000 } as const;
/** Where the count starts for a kick-off (`random`: 0 to 1). */
export const drawShots = (random: () => number) =>
  Math.floor(random() * SHOTS.ways) +
  (random() < 0.5 ? SHOTS.from : SHOTS.down + SHOTS.from);
/** When the ball counts as a person's, and what the bots do then. */
export const PITCH_YOURS = {
  /** It is theirs while they were the last to touch it and are this near;
   * a loose one, once they are this much nearer to it than any bot, and no
   * further off than `loose` (px). */
  keep: 160,
  give: 70,
  loose: 300,
  /** They run at the goal this far ahead of the ball along their push (px):
   * a turn on the ball doesn't swap who defends. */
  ahead: 150,
  /** The other side's bot goes along on its own half of the pitch's width:
   * this far behind the ball and this far in from the touchline (px). */
  behind: 170,
  wing: 90,
  /** While a person plays only one bot is at the ball: the other in the field
   * stands off, this far from it toward its own goal, and this far to the
   * side of the way there (px). */
  off: 150,
  aside: 50,
} as const;
/**
 * A bot moves like a body, and minds one job at a time. Without this each
 * turned about face over once a second, half of the time straight back again
 * (owner, 25 Dec 2026: "di chuyển nhanh hoặc đổi vị trí nhanh quá";
 * scripts/perf/plaza-bot-jerks.ts).
 */
export const PITCH_WEIGHT = {
  /** How much of full speed it can gain, lose or turn round in a second. */
  turn: 2.4,
  /** It slows down over the last so many px to a spot. */
  arrive: 45,
  /** Standing at its place it stays until that is this far off (px), and a
   * keeper on its line until this far. */
  still: 60,
  line: 14,
  /** A job is kept this long at least (ms). */
  job: 800,
  /** It changes sides of the ball, or of the pitch, once this far over (px). */
  over: 40,
  /** It reads a rolling ball: goes for where it will be in so long (s), a
   * keeper in so long. */
  reads: 0.3,
  keeperReads: 0.19,
  /** It looks another way once it goes over so much of full speed across. */
  face: 0.2,
} as const;
/** No thinking before the next news (ms): bots that think by other rules than
 * the browser's own (an older server's, or an older browser's) are walked on
 * the way they go, not guessed wrong. */
export const PITCH_HOLD = 1000;
/** What a bot is at. The two it does to one side or the other are two jobs
 * each: it keeps its side as it keeps its job. */
export const PITCH_JOB = {
  guards: 0,
  goes: 1,
  offUp: 2,
  offDown: 3,
  alongUp: 4,
  alongDown: 5,
} as const;
export type PitchJob = (typeof PITCH_JOB)[keyof typeof PITCH_JOB];
/** A person this far outside the pitch can't touch the ball (px). */
export const PITCH_NEAR = 60;

/** Further than this in one step is no walk or dash (px). */
const WALK_JUMP = 60;
/**
 * Where a player's body went, step by step: the match asks where it was at
 * any moment. The server writes the path it played your inputs along, the
 * browser the one it walked you on; both read it here, so they agree.
 */
export class WalkLog {
  private steps: (BallBody & { t: number })[] = [];
  /** A step ended at `t` (ms) with the body here, the stick pushed so. */
  push(t: number, b: Omit<BallBody, "stick">, stick: Way) {
    this.cut(t - 1e-6);
    // Put somewhere else (a teleport, a lost stream): no walk led there.
    const from = this.steps[this.steps.length - 1];
    if (from && Math.hypot(b.x - from.x, b.y - from.y) > WALK_JUMP)
      this.steps = [];
    this.steps.push({
      t,
      x: b.x,
      y: b.y,
      z: b.z,
      speed: b.speed,
      dash: b.dash,
      stick: { x: stick.x, y: stick.y },
    });
  }
  /** Forget what came after `t` (it is about to be walked again). */
  cut(t: number) {
    while (this.steps.length && this.steps[this.steps.length - 1].t > t)
      this.steps.pop();
  }
  /** Forget what came before `t`, but for the step that leads up to it. */
  trim(t: number) {
    let n = 0;
    while (n + 1 < this.steps.length && this.steps[n + 1].t <= t) n++;
    if (n) this.steps.splice(0, n);
  }
  /** The body was moved (a correction): its whole path with it. */
  shift(dx: number, dy: number) {
    for (const s of this.steps) {
      s.x += dx;
      s.y += dy;
    }
  }
  get empty() {
    return !this.steps.length;
  }
  /** The body at `t`; past the path's ends, at them. */
  at(t: number): BallBody | undefined {
    const s = this.steps;
    if (!s.length) return undefined;
    let i = s.length - 1;
    if (t >= s[i].t || !i) return s[i];
    while (i > 0 && s[i - 1].t >= t) i--;
    if (!i) return s[0];
    const a = s[i - 1],
      b = s[i],
      k = (t - a.t) / (b.t - a.t);
    // Its place between the two steps; its speed, dash and stick are those
    // of the step it is in.
    return {
      ...b,
      x: a.x + (b.x - a.x) * k,
      y: a.y + (b.y - a.y) * k,
      z: a.z + (b.z - a.z) * k,
    };
  }
}

export const pitchMatch = (t: number): PitchMatch => ({
  t,
  ball: plazaBallStart(),
  bots: [],
  last: null,
  shy: null,
  think: 0,
  shots: 0,
});

/** Push bodies that overlap apart, half each, then out of any wall. */
export function separateBodies(bots: readonly { body: PlazaBody }[]) {
  const min = PLAZA.radius * 2 + 4;
  for (let i = 0; i < bots.length; i++)
    for (let j = i + 1; j < bots.length; j++) {
      const a = bots[i].body,
        b = bots[j].body;
      let dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy);
      if (d >= min) continue;
      if (d < 0.01) {
        // Exactly on top: part them sideways.
        dx = 1;
        dy = 0;
        d = 1;
      }
      const push = (min - Math.max(d, 0.01)) / 2;
      a.x -= (dx / d) * push;
      a.y -= (dy / d) * push;
      b.x += (dx / d) * push;
      b.y += (dy / d) * push;
      plazaCollide(a);
      plazaCollide(b);
    }
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));
const MID_X = (PLAZA_PITCH.x0 + PLAZA_PITCH.x1) / 2,
  MID_Y = (PLAZA_PITCH.y0 + PLAZA_PITCH.y1) / 2,
  MOUTH_Y = (PLAZA_PITCH.gy0 + PLAZA_PITCH.gy1) / 2;
/** The goal line `side` defends. */
const ownLine = (side: PitchSide) =>
  side === 0 ? PLAZA_PITCH.x0 : PLAZA_PITCH.x1;
const turnedBy = (w: Way, a: number): Way => ({
  x: w.x * Math.cos(a) - w.y * Math.sin(a),
  y: w.x * Math.sin(a) + w.y * Math.cos(a),
});
/** Toward a spot at `pace` of full speed, slower over the last px, so it
 * comes to rest there instead of stepping past it and back. */
const toward = (from: Way, x: number, y: number, pace: number): Way => {
  const dx = x - from.x,
    dy = y - from.y,
    d = Math.hypot(dx, dy),
    k = d < 2 ? 0 : (pace * Math.min(1, d / PITCH_WEIGHT.arrive)) / d;
  return { x: dx * k, y: dy * k };
};

/** To its place there, and to stand once it does: it sets off again only when
 * that place has moved over `still` px away, not with each step of the ball. */
const placed = (
  bot: PitchBot,
  x: number,
  y: number,
  pace: number,
  still: number,
) =>
  Math.hypot(bot.stick.x, bot.stick.y) < 0.1 &&
  Math.hypot(x - bot.body.x, y - bot.body.y) < still
    ? { x: 0, y: 0 }
    : toward(bot.body, x, y, pace);

const apart = (a: Way, b: Way) => Math.hypot(a.x - b.x, a.y - b.y);
/**
 * The bots in the order their turns come: the nearest to the ball first. The
 * order they are listed in must decide nothing: blue, listed first, had the
 * better of every ball two of them reached at once, and 57% of the goals.
 * Two exactly as near go by the shot count, odd or even.
 */
const inTurn = (m: PitchMatch): PitchBot[] =>
  [...m.bots].sort(
    (a, b) =>
      apart(a.body, m.ball) - apart(b.body, m.ball) ||
      (m.shots % 2 ? b.side - a.side : a.side - b.side),
  );

/** Whether the ball is at this bot's feet. */
const atFeet = (m: PitchMatch, b: Way) => apart(m.ball, b) < BALL_CONTACT + 10;

/** The body of the person the ball is with, or who will be first to it. */
export function ballPerson(
  m: PitchMatch,
  people: readonly PitchPerson[],
): BallBody | null {
  const Y = PITCH_YOURS;
  let first: BallBody | null = null,
    near: number = Y.loose;
  for (const p of people) {
    const b = p.at(m.t),
      d = apart(b, m.ball);
    if (!inPitch(b.x, b.y, PITCH_NEAR)) continue;
    if (m.last === p.id && d < Y.keep) return b;
    if (d < near) [first, near] = [b, d];
  }
  if (!first) return null;
  for (const bot of m.bots) {
    const d = apart(bot.body, m.ball);
    if (d < near - Y.give || (m.last === bot.id && atFeet(m, bot.body)))
      return null;
  }
  return first;
}

/** The side whose goal a person with the ball runs at: it defends, and the
 * other one lets them be. */
export function sideRunAt(ball: Way, body: BallBody): PitchSide {
  const way = pushed(body.stick)?.x ?? 0;
  return ball.x + way * PITCH_YOURS.ahead > MID_X ? 1 : 0;
}

/** Whether anybody plays: a person near the ball. (Not merely on the pitch:
 * with somebody waiting at its edge the bots stood off for them, and scored
 * once in nine minutes.) */
const played = (m: PitchMatch, people: readonly PitchPerson[]) =>
  people.some((p) => apart(p.at(m.t), m.ball) < ALONE.near);

/** Whether the ball is in the half this side defends. */
const defends = (m: PitchMatch, side: PitchSide) =>
  m.ball.x === MID_X ? m.shots % 2 === side : m.ball.x < MID_X === (side === 0);

/** Whether another bot in the field is nearer to the ball, or has it: this
 * one stands off while people play. Of two as near, the one defending does:
 * a loose ball by a goal is easier for a person to win and shoot. */
function second(m: PitchMatch, bot: PitchBot) {
  const other = m.bots.find((o) => o !== bot && !o.keeper);
  if (!other || (m.last === bot.id && atFeet(m, bot.body))) return false;
  if (m.last === other.id && atFeet(m, other.body)) return true;
  const mine = apart(bot.body, m.ball),
    theirs = apart(other.body, m.ball);
  return Math.abs(mine - theirs) < PITCH_BOT.tie
    ? defends(m, bot.side)
    : theirs < mine;
}

/** Whether this bot goes for a ball no person has: the one in the field,
 * unless its keeper is nearer to a ball by their goal. */
function chases(m: PitchMatch, bot: PitchBot) {
  const mate = m.bots.find((o) => o !== bot && o.side === bot.side),
    keeper = bot.keeper ? bot : mate?.keeper ? mate : undefined,
    field = bot.keeper ? mate : bot;
  if (!keeper || !field) return !bot.keeper;
  const sweeps =
    Math.abs(m.ball.x - ownLine(bot.side)) < PITCH_BOT.sweep &&
    apart(keeper.body, m.ball) < apart(field.body, m.ball) - PITCH_BOT.tie;
  return sweeps === bot.keeper;
}

/** The middle of the mouth of the goal `side` attacks. */
export const goalMouth = (side: PitchSide): Way => ({
  x: side === 0 ? PLAZA_PITCH.x1 : PLAZA_PITCH.x0,
  y: MOUTH_Y,
});
/** The way from `from` to just behind that mouth (length 1), and how far it
 * is (px). */
function toGoal(side: PitchSide, from: Way) {
  const mouth = goalMouth(side),
    x = mouth.x + (side === 0 ? 30 : -30) - from.x,
    y = mouth.y - from.y,
    far = Math.hypot(x, y) || 1;
  return { x: x / far, y: y / far, far };
}

/** The way of a bot's shot: at the part of the mouth with the most room, or
 * none while somebody stands in the way of every part. Always the middle, two
 * bots shot the ball into each other for minutes. */
function openShot(
  m: PitchMatch,
  bot: PitchBot,
  people: readonly PitchPerson[],
) {
  const mouth = goalMouth(bot.side),
    others = [
      ...m.bots.filter((o) => o !== bot).map((o) => o.body),
      ...people.map((p) => p.at(m.t)),
    ];
  let best: Way | null = null,
    room: number = PITCH_BOT.gap;
  // As open as each other: the far post, the same for both sides.
  const far = m.ball.y > MOUTH_Y ? -1 : 1;
  for (const part of [0, far, -far]) {
    const x = mouth.x - m.ball.x,
      y = mouth.y + part * PITCH_BOT.corner - m.ball.y,
      long = Math.hypot(x, y) || 1,
      way = { x: x / long, y: y / long };
    let clear = Infinity;
    for (const o of others) {
      const dx = o.x - m.ball.x,
        dy = o.y - m.ball.y,
        on = dx * way.x + dy * way.y;
      if (on > 0 && on < long)
        clear = Math.min(clear, Math.abs(dy * way.x - dx * way.y));
    }
    if (clear > room) [best, room] = [way, clear];
  }
  return best;
}

/** A bot shoots: up to PITCH_BOT.miss off, each shot elsewhere. (No pull to
 * the mouth for a bot: its misses let you win.) */
function botShoots(m: PitchMatch, bot: PitchBot, way: Way) {
  const B = PITCH_BOT,
    wrong = (((m.shots * 0.618034) % 1) * 2 - 1) * ((B.miss * Math.PI) / 180);
  launchBall(m.ball, turnedBy(way, wrong), B.kick);
  m.shots += m.shots < SHOTS.down ? 1 : -1;
  m.last = bot.id;
  m.shy = { id: bot.id, left: PLAZA_KICK.shy * 1000 };
  bot.rest = B.every;
}

/** The way this bot plays the ball, meaning it to go `aim`: straight on, or
 * round an opponent who stands in the way, on the side with more room. */
function roundThem(
  m: PitchMatch,
  bot: PitchBot,
  people: readonly PitchPerson[],
  aim: Way,
): Way {
  const B = PITCH_BOT;
  /** How far across the way (px) the nearest one blocking stands. */
  let across: number | undefined,
    nearest: number = B.block;
  const look = (b: Way) => {
    const dx = b.x - m.ball.x,
      dy = b.y - m.ball.y,
      d = Math.hypot(dx, dy);
    if (d >= nearest || dx * aim.x + dy * aim.y < d / 2) return;
    nearest = d;
    across = dy * aim.x - dx * aim.y;
  };
  for (const o of m.bots) if (o.side !== bot.side) look(o.body);
  for (const p of people) look(p.at(m.t));
  if (across === undefined) return aim;
  // Past the side they leave open; square in the way, toward the middle.
  const open =
      Math.abs(across) > 6
        ? -Math.sign(across)
        : Math.sign((MID_Y - m.ball.y) * aim.x) || 1,
    a = (open * B.round * Math.PI) / 180;
  return turnedBy(aim, a);
}

/** The way a bot means the ball to go now. */
export function botAim(
  m: PitchMatch,
  bot: PitchBot,
  people: readonly PitchPerson[],
): Way {
  const { x, y } = toGoal(bot.side, m.ball);
  return roundThem(m, bot, people, { x, y });
}

/** The bots alone take a moment over a ball that comes in (ALONE). */
function waitAlone(m: PitchMatch) {
  for (const bot of m.bots) {
    const inside = PITCH_BOT.clear - Math.abs(m.ball.x - ownLine(bot.side));
    if (inside > 0 && inside < ALONE.band)
      bot.rest = Math.max(bot.rest, ALONE.wait);
  }
}

/** What a bot does until it thinks again; a shot goes off at once.
 * `person`: the one the ball is with. Only one bot goes at them, the field
 * one of the side whose goal they run at; the rest keep their places. */
function think(
  m: PitchMatch,
  bot: PitchBot,
  people: readonly PitchPerson[],
  person: BallBody | null,
) {
  const b = bot.body,
    ball = m.ball,
    B = PITCH_BOT;
  if (ball.lock > 0 || !inPitch(ball.x, ball.y, 40)) {
    steer(bot, toward(b, homeX(bot), MID_Y, B.guard));
    return;
  }
  bot.aim = botAim(m, bot, people);
  if (
    Math.abs(ball.x - ownLine(bot.side)) < B.clear &&
    bot.rest <= 0 &&
    atFeet(m, b) &&
    (ball.x - b.x) * (bot.side === 0 ? 1 : -1) > -10
  )
    botShoots(m, bot, bot.aim);
  const job = jobFor(m, bot, people, person);
  if (job !== bot.job && bot.kept <= 0) {
    bot.job = job;
    bot.kept = PITCH_WEIGHT.job;
  }
  steer(bot, wayTo(m, bot, people));
}

/** What this bot had best be at now. */
function jobFor(
  m: PitchMatch,
  bot: PitchBot,
  people: readonly PitchPerson[],
  person: BallBody | null,
): PitchJob {
  const J = PITCH_JOB,
    y = bot.body.y;
  if (person ? bot.keeper : !chases(m, bot)) return J.guards;
  if (person && sideRunAt(m.ball, person) !== bot.side)
    return above(y - MID_Y, bot.job, J.alongUp, J.alongDown);
  if (!person && !bot.keeper && played(m, people) && second(m, bot))
    return above(y - m.ball.y, bot.job, J.offUp, J.offDown);
  return J.goes;
}
/** The job up or down of a line, `past` it by so much: the one it is at,
 * until it is well over. */
const above = (past: number, now: PitchJob, up: PitchJob, down: PitchJob) =>
  past < (now === up ? 1 : now === down ? -1 : 0) * PITCH_WEIGHT.over
    ? up
    : down;

/** The way its job takes it (a stick: length 1 is full speed). */
function wayTo(m: PitchMatch, bot: PitchBot, people: readonly PitchPerson[]) {
  const J = PITCH_JOB;
  switch (bot.job) {
    case J.guards:
      return guards(m, bot);
    case J.alongUp:
    case J.alongDown:
      return goesAlong(m, bot, bot.job === J.alongUp);
    case J.offUp:
    case J.offDown:
      return standsOff(m, bot, bot.job === J.offUp);
    default:
      return goesFor(m, bot, people);
  }
}
/** It turns and gathers speed toward that way as a body does. */
function steer(bot: PitchBot, way: Way) {
  const { stick } = bot,
    x = way.x - stick.x,
    y = way.y - stick.y,
    most = (PITCH_WEIGHT.turn * PITCH_BOT.think) / 1000,
    k = Math.min(1, most / (Math.hypot(x, y) || 1));
  bot.stick = { x: stick.x + x * k, y: stick.y + y * k };
}

/** Where a bot waits for the kick-off: in its goal, or its own half. */
const homeX = (bot: PitchBot) =>
  ownLine(bot.side) +
  (bot.side === 0 ? 1 : -1) * (bot.keeper ? PITCH_BOT.line : 190);

/** It keeps the goal, along its line with the ball. It is no wall: a shot at
 * the far post beats it. */
function guards(m: PitchMatch, bot: PitchBot) {
  const B = PITCH_BOT,
    x = ownLine(bot.side) + (bot.side === 0 ? B.line : -B.line);
  return placed(
    bot,
    x,
    clamp(
      m.ball.y + m.ball.vy * PITCH_WEIGHT.keeperReads,
      MOUTH_Y - B.posts,
      MOUTH_Y + B.posts,
    ),
    Math.abs(bot.body.x - x) > 60 ? B.pace : B.guard,
    PITCH_WEIGHT.line,
  );
}

/** A person runs at the other goal: it goes along behind them, on the half
 * of the width it is on already, and never crosses to the ball. */
function goesAlong(m: PitchMatch, bot: PitchBot, up: boolean) {
  const P = PLAZA_PITCH,
    Y = PITCH_YOURS,
    back = bot.side === 0 ? -Y.behind : Y.behind;
  return placed(
    bot,
    clamp(m.ball.x + back, P.x0 + 100, P.x1 - 100),
    up ? P.y0 + Y.wing : P.y1 - Y.wing,
    PITCH_BOT.jog,
    PITCH_WEIGHT.still,
  );
}

/** Another bot has the ball: between it and the goal, not on top of it. */
function standsOff(m: PitchMatch, bot: PitchBot, up: boolean) {
  const own = toGoal(bot.side === 0 ? 1 : 0, m.ball),
    far = Math.min(PITCH_YOURS.off, own.far / 2),
    aside = up ? -PITCH_YOURS.aside : PITCH_YOURS.aside;
  return placed(
    bot,
    m.ball.x + own.x * far,
    m.ball.y + own.y * far + aside,
    PITCH_BOT.pace,
    PITCH_WEIGHT.still,
  );
}

/** Where the ball will be by the time it gets there, or a moment on. */
function readBall(ball: PlazaBall, from: Way): PlazaBall {
  const far = Math.max(0, apart(ball, from) - BALL_CONTACT),
    t = Math.min(PITCH_WEIGHT.reads, far / PLAZA.speed);
  return {
    ...ball,
    x: clamp(ball.x + ball.vx * t, PLAZA_PITCH.x0, PLAZA_PITCH.x1),
    y: clamp(ball.y + ball.vy * t, PLAZA_PITCH.y0, PLAZA_PITCH.y1),
  };
}

/** It goes for the ball: round behind it, on with it, and a shot. One path
 * runs into the next, with no edge to step to and fro over. */
function goesFor(m: PitchMatch, bot: PitchBot, people: readonly PitchPerson[]) {
  const b = bot.body,
    ball = readBall(m.ball, b),
    B = PITCH_BOT,
    /** The way from the ball to the goal it attacks. */
    { x: ux, y: uy, far } = toGoal(bot.side, ball),
    pace = bot.rest > 0 ? B.jog : B.pace,
    dx = ball.x - b.x,
    dy = ball.y - b.y,
    /** How far behind the ball it is, and how far beside that line. */
    along = dx * ux + dy * uy,
    across = -dx * uy + dy * ux,
    wide = Math.abs(across),
    d = Math.hypot(dx, dy);
  // Behind it, the goal ahead: shoot when near enough.
  if (
    along > 0 &&
    wide < 16 &&
    far < B.range &&
    bot.rest <= 0 &&
    atFeet(m, b)
  ) {
    const way = openShot(m, bot, people);
    if (way) botShoots(m, bot, way);
  }
  /** Behind the ball, in line with it: on through it; beside that line, to
   * the spot behind it first. */
  const line = 1 - clamp((wide - 14) / 24, 0, 1),
    back = 52 * (1 - line),
    on = toward(
      b,
      ball.x - ux * back,
      ball.y - uy * back,
      d < 66 && along > 0
        ? pace + (Math.min(pace, B.carry) - pace) * line
        : pace,
    ),
    behind = clamp((along - 8) / 26, 0, 1);
  if (behind === 1) return on;
  // On the wrong side of it: round it, not through it, by the side it is on
  // (or is going to); well past it when it is rolling at the goal behind you.
  const going = -bot.stick.x * uy + bot.stick.y * ux,
    s = across - going * 40 > 0 ? -1 : 1,
    /** How far beside the ball it still has to get. */
    out = clamp((62 - wide) / 20, -1, 1) * 70,
    run = ball.vx * ux + ball.vy * uy < -40 ? B.chase : 40,
    down = Math.max(run, 30 - along),
    round = toward(
      b,
      b.x - ux * down - uy * s * out,
      b.y - uy * down + ux * s * out,
      pace,
    );
  return {
    x: round.x + (on.x - round.x) * behind,
    y: round.y + (on.y - round.y) * behind,
  };
}

/** Near enough to touch or hold the ball within a step: nobody further off
 * need be looked at (PLAZA_DRIBBLE.hold is the furthest, 74 px, and a step's
 * walk and roll are under 20). */
const inReach = (ball: Way, x: number, y: number) =>
  Math.abs(ball.x - x) < 120 && Math.abs(ball.y - y) < 120;

interface Toucher {
  id: number;
  rules: BallRules;
  hold: boolean;
  from: Way;
  to: BallBody;
}

/** Step the match `ms` on (PLAZA_STEP_MS, or what is left of one). */
export function stepPitch(
  m: PitchMatch,
  people: readonly PitchPerson[],
  ms: number = PLAZA_STEP_MS,
): PitchGoal | undefined {
  const dt = ms / 1000,
    end = m.t + ms;
  if (!played(m, people)) waitAlone(m);
  if (m.think <= 1e-6) {
    const person = ballPerson(m, people);
    for (const bot of inTurn(m)) think(m, bot, people, person);
    m.think += PITCH_BOT.think;
  }
  m.think -= ms;
  const touchers: Toucher[] = [],
    turns = inTurn(m);
  for (const bot of turns) {
    const from = { x: bot.body.x, y: bot.body.y },
      { face } = bot.body;
    plazaStep(bot.body, bot.stick, dt);
    if (Math.abs(bot.stick.x) < PITCH_WEIGHT.face) bot.body.face = face;
    bot.kept = Math.max(0, bot.kept - ms);
    bot.rest = Math.max(0, bot.rest - dt);
    const { x, y, z, speed, dash: dashing } = bot.body;
    if (!inReach(m.ball, x, y)) continue;
    touchers.push({
      id: bot.id,
      rules: 2,
      hold: false,
      from,
      to: { x, y, z, speed, dash: dashing, stick: bot.aim },
    });
  }
  separateBodies(turns);
  const kicks: { p: PitchPerson; k: PitchKick; body: BallBody }[] = [];
  for (const p of people) {
    const from = p.at(m.t),
      to = p.at(end);
    for (const k of p.kicks(m.t, end)) kicks.push({ p, k, body: from });
    if (!inPitch(to.x, to.y, PITCH_NEAR) || !inReach(m.ball, to.x, to.y))
      continue;
    const { id, rules } = p;
    touchers.push({ id, rules, hold: rules >= 2, from, to });
  }
  // Most steps nobody is near it: it only rolls.
  const goal =
    touchers.length || kicks.length
      ? playBall(m, touchers, kicks, dt)
      : plazaBallRoll(m.ball, dt);
  m.t = end;
  if (m.shy && (m.shy.left -= ms) <= 0) m.shy = null;
  if (goal === undefined) return undefined;
  const scorer = m.last;
  m.last = null;
  m.shy = null;
  return { side: goal, scorer };
}

/** The ball through one step: each shot and each touch at its own moment. */
function playBall(
  m: PitchMatch,
  touchers: readonly Toucher[],
  kicks: { p: PitchPerson; k: PitchKick; body: BallBody }[],
  dt: number,
): PitchSide | undefined {
  const ball = m.ball;
  if (ball.lock > 0) return plazaBallRoll(ball, dt);
  const holder = touchers.find((o) => o.hold && o.id === m.last);
  if (holder && m.shy?.id !== holder.id) holdBall(ball, holder.to, dt);
  const done = new Set<number>();
  /** Seconds of the step gone. */
  let gone = 0;
  const pos = (o: Toucher, at: number): Way => ({
    x: o.from.x + ((o.to.x - o.from.x) * at) / dt,
    y: o.from.y + ((o.to.y - o.from.y) * at) / dt,
  });
  const roll = (to: number) => {
    const goal = to > gone ? plazaBallRoll(ball, to - gone) : undefined;
    gone = Math.max(gone, to);
    return goal;
  };
  for (let n = 0; n < 6; n++) {
    let next: Toucher | undefined,
      at = dt;
    for (const o of touchers) {
      if (done.has(o.id) || m.shy?.id === o.id || o.to.z > BALL_OVER) continue;
      const s = meetsBall(ball, pos(o, gone), o.to, dt - gone);
      if (s === null) continue;
      const when = gone + s * (dt - gone);
      if (!next || when < at) [next, at] = [o, when];
    }
    const kick = kicks[0],
      kickAt = kick ? clamp((kick.k.t - m.t) / 1000, gone, dt) : Infinity;
    if (kick && kickAt <= at) {
      kicks.shift();
      const goal = roll(kickAt);
      if (goal !== undefined) return goal;
      shoot(m, kick.p, kick.k, kick.body);
      done.add(kick.p.id);
      continue;
    }
    if (!next) break;
    const goal = roll(at);
    if (goal !== undefined) return goal;
    const shot = touchBall(ball, { ...next.to, ...pos(next, at) }, next.rules);
    takenBy(m, next.id);
    if (shot) m.shy = { id: next.id, left: PLAZA_KICK.shy * 1000 };
    done.add(next.id);
  }
  return roll(dt);
}

/** The ball is `id`'s now; a bot who had it is beaten, unless its own
 * teammate has taken it on. */
function takenBy(m: PitchMatch, id: number) {
  const bot = (who: number | null) => m.bots.find((b) => b.id === who),
    loser = bot(m.last);
  if (loser && loser.id !== id && loser.side !== bot(id)?.side)
    loser.rest = Math.max(loser.rest, PITCH_BOT.beaten);
  m.last = id;
}

/** A player's KICK, if the ball is in reach of them on the server too. */
function shoot(m: PitchMatch, p: PitchPerson, k: PitchKick, body: BallBody) {
  if (apart(m.ball, body) > PLAZA_KICK.reach + PLAZA_KICK.slack) return;
  plazaKick(m.ball, k.aim);
  takenBy(m, p.id);
  m.shy = { id: p.id, left: PLAZA_KICK.shy * 1000 };
}
