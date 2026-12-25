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
  touchBall,
  type BallBody,
  type BallRules,
  type PitchSide,
  type Way,
} from "./plaza-ball.js";

/** A pitch bot in play, or waiting at the touchline (`out`). */
export interface PitchBot {
  /** Its walker id. */
  id: number;
  side: PitchSide;
  out: boolean;
  body: PlazaBody;
  /** The way it pushes until it thinks again. */
  stick: Way;
  /** The way it means the ball to go (length 1): not always where it runs,
   * or a bot chasing back would run the ball into its own goal. */
  aim: Way;
  /** Getting over a shot, or the ball just taken off it: seconds until it
   * may shoot again, jogging till then. */
  rest: number;
}
/** A shot someone took, at a moment of the match. */
export interface PitchKick {
  t: number;
  aim: Way;
}
/** A player at the pitch, as the match asks about them. */
export interface PitchPerson {
  id: number;
  side: PitchSide | null;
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
  /** Shots the bots have taken: where the next one goes wrong. */
  shots: number;
}
/** A goal: the side that scored, and who touched the ball last. */
export interface PitchGoal {
  side: PitchSide;
  scorer: number | null;
}

/** Tuned for a contest (scripts/perf/plaza-goal-rates.ts, five-minute
 * matches of one person and a bot against two): an aim 5 degrees off wins
 * about 6-3, one 15 degrees off 3-4. */
export const PITCH_BOT = {
  /** How often a bot thinks (ms). */
  think: 50,
  /** Its pace, of a player's: to its place, with the ball at its feet (you
   * can catch it), and along its goal line. */
  pace: 0.82,
  carry: 0.6,
  guard: 0.6,
  jog: 0.5,
  easy: 0.45,
  /** The ball taken off it by the other side: this long out of it (s). */
  beaten: 0.4,
  /** Its shot: speed (px/s), from how far of the goal, how often (s), and
   * how far off it can go (degrees either way). */
  kick: 600,
  range: 260,
  every: 1.2,
  miss: 13,
  /** With the ball this near its own goal line it boots it away (px). */
  clear: 240,
  /** Keeping goal while its teammate goes for the ball: how far off the
   * line, and how far either way of the middle (px). */
  line: 50,
  upfield: 120,
  posts: 45,
  /** Chasing back: how much it runs home against out to the side (px, to
   * 70 to the side). */
  chase: 190,
  /** A near tie for the ball goes to the first, so they don't swap (px). */
  tie: 24,
  /** It leaves the ball to a person on its side unless it is this much
   * nearer to it (px). */
  give: 70,
  /** An opponent this near the ball, in its way (within 60 degrees), is
   * taken on round the side (degrees), or the two would pass the ball back
   * and forth between them for good. */
  block: 78,
  round: 75,
} as const;
/** Where the bots wait while people play in their place: the grass south of
 * the pitch, side by side, facing it. */
export const PITCH_BENCH = {
  x: (PLAZA_PITCH.x0 + PLAZA_PITCH.x1) / 2,
  y: PLAZA_PITCH.y1 + 46,
  gap: 64,
} as const;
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
const MID_Y = (PLAZA_PITCH.y0 + PLAZA_PITCH.y1) / 2,
  MOUTH_Y = (PLAZA_PITCH.gy0 + PLAZA_PITCH.gy1) / 2;
const turnedBy = (w: Way, a: number): Way => ({
  x: w.x * Math.cos(a) - w.y * Math.sin(a),
  y: w.x * Math.sin(a) + w.y * Math.cos(a),
});
/** Toward a spot at `pace` of full speed; still once there. */
const toward = (from: Way, x: number, y: number, pace: number, near = 8) => {
  const dx = x - from.x,
    dy = y - from.y,
    d = Math.hypot(dx, dy);
  return d < near ? { x: 0, y: 0 } : { x: (dx / d) * pace, y: (dy / d) * pace };
};

/** Whether the ball is this bot's: nobody on its side is nearer to it. */
function chases(m: PitchMatch, bot: PitchBot, people: readonly PitchPerson[]) {
  const far = (b: Way) => Math.hypot(b.x - m.ball.x, b.y - m.ball.y),
    mine = far(bot.body);
  for (const p of people)
    if (p.side === bot.side && far(p.at(m.t)) < mine + PITCH_BOT.give)
      return false;
  for (const mate of m.bots) {
    if (mate === bot || mate.out || mate.side !== bot.side) continue;
    const theirs = far(mate.body);
    if (Math.abs(mine - theirs) < PITCH_BOT.tie) {
      if (m.bots.indexOf(mate) < m.bots.indexOf(bot)) return false;
    } else if (theirs < mine) return false;
  }
  return true;
}

/** How many more (or fewer) play on this bot's side than on the other. */
function spare(m: PitchMatch, bot: PitchBot, people: readonly PitchPerson[]) {
  let n = 0;
  for (const o of m.bots) if (!o.out) n += o.side === bot.side ? 1 : -1;
  for (const p of people)
    if (p.side !== null) n += p.side === bot.side ? 1 : -1;
  return n;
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

/** Whether the ball is at this bot's feet. */
const atFeet = (m: PitchMatch, b: Way) =>
  Math.hypot(m.ball.x - b.x, m.ball.y - b.y) < BALL_CONTACT + 10;

/** A bot shoots: up to PITCH_BOT.miss off, each shot elsewhere. (No pull to
 * the mouth for a bot: its misses let you win.) */
function botShoots(m: PitchMatch, bot: PitchBot, way: Way) {
  const B = PITCH_BOT,
    wrong = (((m.shots * 0.618034) % 1) * 2 - 1) * ((B.miss * Math.PI) / 180);
  launchBall(m.ball, turnedBy(way, wrong), B.kick);
  m.shots++;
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
  for (const o of m.bots) if (!o.out && o.side !== bot.side) look(o.body);
  for (const p of people)
    if (p.side !== null && p.side !== bot.side) look(p.at(m.t));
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

/** What a bot does until it thinks again; a shot goes off at once. */
function think(m: PitchMatch, bot: PitchBot, people: readonly PitchPerson[]) {
  const b = bot.body,
    ball = m.ball,
    B = PITCH_BOT,
    P = PLAZA_PITCH;
  if (bot.out) {
    const place = m.bots.filter((o) => o.out).indexOf(bot),
      all = m.bots.filter((o) => o.out).length;
    bot.stick = toward(
      b,
      PITCH_BENCH.x + (place - (all - 1) / 2) * PITCH_BENCH.gap,
      PITCH_BENCH.y,
      B.pace,
    );
    return;
  }
  if (ball.lock > 0 || !inPitch(ball.x, ball.y, 40)) {
    bot.stick = toward(b, bot.side === 0 ? P.x0 + 150 : P.x1 - 150, MID_Y, 0.6);
    return;
  }
  /** The way from the ball to the goal it attacks. */
  const { x: ux, y: uy, far } = toGoal(bot.side, ball);
  bot.aim = botAim(m, bot, people);
  const own = bot.side === 0 ? P.x0 : P.x1,
    // One more than the other side has (the three bots alone): it takes it
    // easy, or two would walk over one.
    easy = spare(m, bot, people) > 0,
    pace = bot.rest > 0 ? B.jog : easy ? B.easy : B.pace;
  if (
    Math.abs(ball.x - own) < B.clear &&
    bot.rest <= 0 &&
    atFeet(m, b) &&
    (ball.x - b.x) * ux > -10
  )
    botShoots(m, bot, bot.aim);
  if (!chases(m, bot, people)) {
    // Its teammate goes for it: this one keeps the goal, along its line
    // with the ball. It is no wall: a shot at the far post beats it.
    const off = easy ? B.upfield : B.line,
      line = own + (bot.side === 0 ? off : -off);
    bot.stick = toward(
      b,
      line,
      clamp(ball.y, MOUTH_Y - B.posts, MOUTH_Y + B.posts),
      Math.abs(b.x - line) > 60 ? B.pace : B.guard,
      4,
    );
    return;
  }
  const dx = ball.x - b.x,
    dy = ball.y - b.y,
    along = dx * ux + dy * uy,
    across = -dx * uy + dy * ux,
    d = Math.hypot(dx, dy);
  if (along > 0 && Math.abs(across) < 16) {
    // Behind it, the goal ahead: on with it, and shoot when near enough.
    if (far < B.range && bot.rest <= 0 && atFeet(m, b))
      botShoots(m, bot, { x: ux, y: uy });
    bot.stick = toward(
      b,
      ball.x,
      ball.y,
      d < 66 ? Math.min(pace, B.carry) : pace,
    );
    return;
  }
  if (along < 34 && Math.abs(across) < 58) {
    // On the wrong side of it: round it, not through it; and well past it
    // when it is rolling at the goal behind you.
    const s = across > 0 ? -1 : 1,
      back = ball.vx * ux + ball.vy * uy < -40 ? B.chase : 40;
    bot.stick = toward(
      b,
      b.x - ux * back - uy * s * 70,
      b.y - uy * back + ux * s * 70,
      pace,
    );
    return;
  }
  bot.stick = toward(b, ball.x - ux * 52, ball.y - uy * 52, pace, 4);
}

/** Near enough to touch or hold the ball within a step: nobody further off
 * need be looked at (PLAZA_DRIBBLE.hold is the furthest, 74 px, and a step's
 * walk and roll are under 20). */
const inReach = (ball: Way, x: number, y: number) =>
  Math.abs(ball.x - x) < 120 && Math.abs(ball.y - y) < 120;

interface Toucher {
  id: number;
  side: PitchSide | null;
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
  if (m.think <= 1e-6) {
    for (const bot of m.bots) think(m, bot, people);
    m.think += PITCH_BOT.think;
  }
  m.think -= ms;
  const touchers: Toucher[] = [];
  for (const bot of m.bots) {
    const from = { x: bot.body.x, y: bot.body.y };
    plazaStep(bot.body, bot.stick, dt);
    bot.rest = Math.max(0, bot.rest - dt);
    const { x, y, z, speed, dash: dashing } = bot.body;
    if (bot.out || !inReach(m.ball, x, y)) continue;
    touchers.push({
      id: bot.id,
      side: bot.side,
      rules: 2,
      hold: false,
      from,
      to: { x, y, z, speed, dash: dashing, stick: bot.aim },
    });
  }
  separateBodies(m.bots);
  const kicks: { p: PitchPerson; k: PitchKick; body: BallBody }[] = [];
  for (const p of people) {
    const from = p.at(m.t),
      to = p.at(end);
    for (const k of p.kicks(m.t, end)) kicks.push({ p, k, body: from });
    if (!inPitch(to.x, to.y, PITCH_NEAR) || !inReach(m.ball, to.x, to.y))
      continue;
    const { id, side, rules } = p;
    touchers.push({ id, side, rules, hold: rules >= 2, from, to });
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
    const shot = touchBall(
      ball,
      { ...next.to, ...pos(next, at) },
      next.side,
      next.rules,
    );
    takenBy(m, next.id, next.side);
    if (shot) m.shy = { id: next.id, left: PLAZA_KICK.shy * 1000 };
    done.add(next.id);
  }
  return roll(dt);
}

/** The ball is `id`'s now; a bot on the other side who had it is beaten. */
function takenBy(m: PitchMatch, id: number, side: PitchSide | null) {
  const loser = m.bots.find((b) => b.id === m.last);
  if (loser && loser.id !== id && loser.side !== side)
    loser.rest = Math.max(loser.rest, PITCH_BOT.beaten);
  m.last = id;
}

/** A player's KICK, if the ball is in reach of them on the server too. */
function shoot(m: PitchMatch, p: PitchPerson, k: PitchKick, body: BallBody) {
  const d = Math.hypot(m.ball.x - body.x, m.ball.y - body.y);
  if (d > PLAZA_KICK.reach + PLAZA_KICK.slack) return;
  plazaKick(m.ball, k.aim, p.side);
  takenBy(m, p.id, p.side);
  m.shy = { id: p.id, left: PLAZA_KICK.shy * 1000 };
}
