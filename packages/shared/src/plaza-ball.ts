/**
 * How you play the ball in Orb Ball: a soft dribble that follows your stick,
 * a shot that goes where you aim, and the exact moment a body meets the ball.
 * The server and the browser run the very same functions, so a kick leaves at
 * one moment, one angle and one speed on both (plaza-pitch.ts runs a whole
 * match of it).
 *
 * The 1.0 and 1.1 apps predict the ball with their own copy of the first
 * rules (plazaBallBump in plaza.ts). Told a ball that moves by other rules,
 * they would draw it wrong until the news came, so a player's touch follows
 * these only when their browser says it knows them: `ball: PLAZA_BALL_RULES`
 * when it joins the Plaza. Anyone else keeps the first kick.
 */
import {
  PLAZA,
  PLAZA_BALL,
  PLAZA_PITCH,
  plazaBallBump,
  type PlazaBall,
} from "./plaza.js";

/** The ball rules this build plays by, sent with `plaza-join`. */
export const PLAZA_BALL_RULES = 2;
/** The rules a touch follows: the first ones, or today's. */
export type BallRules = 1 | 2;
/** 0 = blue, which attacks the right goal; 1 = red, the left one. */
export type PitchSide = 0 | 1;
export interface Way {
  x: number;
  y: number;
}

/** The middles of a body and the ball it touches are this far apart (px). */
export const BALL_CONTACT = PLAZA_BALL.radius + PLAZA.radius;
/** A body higher than this (jumping) passes over the ball (px). */
export const BALL_OVER = 30;

export const PLAZA_KICK = {
  /** A shot's speed (px/s) and lift, a dash's as it always was. */
  speed: PLAZA_BALL.dashKick,
  lift: 260,
  /** KICK works with the ball's middle within this of yours (px)… */
  reach: 84,
  /** … and, once offered, stays until the ball is this far (no flicker). */
  leave: 98,
  /** The server lets a kick reach this much further: your screen showed the
   * ball a moment ahead of it (px). */
  slack: 30,
  /** One shot at most this often (s), and what the server lets off. */
  every: 0.35,
  everySlack: 0.1,
  /** The ball gets clear of the one who shot it before they can touch it
   * again (s): a shot back past your own feet isn't stopped by them. */
  shy: 0.25,
  /** A shot aimed beside the goal you attack is turned to its mouth by at
   * most this much (degrees), and this far inside the posts (px). Light:
   * from half the pitch a shot 10 degrees off the goal's middle goes in 82
   * times in 100 (59 without), one 15 degrees off never; a pull of
   * 8 turned that one in 82 times in 100 (scripts/perf/plaza-goal-rates.ts). */
  pull: 3,
  inside: 14,
  /** Running through the ball in a dash: this much of the way is where you
   * aim, the rest where the ball lay from you. */
  dashAim: 0.75,
} as const;

export const PLAZA_DRIBBLE = {
  /** A touch sends the ball this much faster than you walk, at least `min`. */
  pace: 1.12,
  min: 60,
  /** It heads for a spot this far ahead of your middle (px). */
  ahead: 58,
  /** You keep hold of it while it is within this (px)… */
  hold: 74,
  /** … and not behind your back (the cosine of the angle off your stick). */
  behind: -0.35,
  /** How it keeps to the spot: its pull (1/s) and how fast it settles (s). */
  spring: 7,
  settle: 0.07,
  /** A ball that rolls into you standing is stopped dead but for this. */
  trapPush: 40,
  trapKeep: 0.25,
} as const;
/** A stick pushed less than this is standing. */
const STANDING = 0.2;

/** Someone at the ball: a player's or a bot's body, and the way they push. */
export interface BallBody {
  x: number;
  y: number;
  z: number;
  /** Speed over their last step (px/s), and seconds of dash left. */
  speed: number;
  dash: number;
  stick: Way;
}

const DEG = Math.PI / 180;
const unit = (x: number, y: number): Way => {
  const m = Math.hypot(x, y);
  return m > 1e-9 ? { x: x / m, y: y / m } : { x: 1, y: 0 };
};
/** The way a stick is pushed (length 1), or null while standing. */
export function pushed(stick: Way): Way | null {
  return Math.hypot(stick.x, stick.y) > STANDING
    ? unit(stick.x, stick.y)
    : null;
}

/**
 * A light hand for a shot that is nearly on target: aimed inside the mouth
 * of the goal `side` attacks, it goes exactly as aimed; aimed up to
 * PLAZA_KICK.pull degrees beside it, it is turned that much toward the near
 * post's inside. Anything wider is the player's own (a pass, a clearance).
 * With no side yet, the goal it is aimed at.
 */
export function goalPull(from: Way, aim: Way, side: PitchSide | null): Way {
  const P = PLAZA_PITCH;
  if (side !== null && (side === 0) !== aim.x > 0) return aim;
  if (Math.abs(aim.x) < 1e-6) return aim;
  const line = aim.x > 0 ? P.x1 : P.x0,
    far = Math.abs(line - from.x);
  if (far < 1 || line - from.x > 0 !== aim.x > 0) return aim;
  const inside = PLAZA_KICK.inside,
    // Angles off the straight way to the goal line, down the page positive.
    top = Math.atan2(P.gy0 + inside - from.y, far),
    bottom = Math.atan2(P.gy1 - inside - from.y, far),
    now = Math.atan2(aim.y, Math.abs(aim.x)),
    most = PLAZA_KICK.pull * DEG,
    turned =
      now < top
        ? Math.min(top, now + most)
        : now > bottom
          ? Math.max(bottom, now - most)
          : now;
  // Too wide for the pull to bring it in: left as it was meant.
  if (turned < top || turned > bottom) return aim;
  return { x: Math.sign(aim.x) * Math.cos(turned), y: Math.sin(turned) };
}

/** Shoot: `aim` (length 1), with the pull to the goal's mouth. */
export function plazaKick(ball: PlazaBall, aim: Way, side: PitchSide | null) {
  launchBall(ball, goalPull(ball, aim, side), PLAZA_KICK.speed);
}
/** The ball leaves exactly `way` (length 1) at `speed`. */
export function launchBall(ball: PlazaBall, way: Way, speed: number) {
  ball.vx = way.x * speed;
  ball.vy = way.y * speed;
  ball.vz = PLAZA_KICK.lift * Math.min(1, speed / PLAZA_KICK.speed);
}
/** Where a KICK aims: the way the stick is pushed; standing, straight at the
 * ball from where you are. */
export function kickAim(body: Way, stick: Way, ball: Way): Way {
  return pushed(stick) ?? unit(ball.x - body.x, ball.y - body.y);
}

/**
 * When, within a step, a body going from `a` to `b` meets the ball going from
 * where it is to its velocity's end: 0..1 of the step, or null. Both walk
 * straight within a step, so the moment (and the angle the ball lies at then)
 * is the same however the two sides cut their steps.
 */
export function meetsBall(
  ball: PlazaBall,
  a: Way,
  b: Way,
  dt: number,
): number | null {
  const qx = ball.x - a.x,
    qy = ball.y - a.y,
    wx = ball.vx * dt - (b.x - a.x),
    wy = ball.vy * dt - (b.y - a.y),
    // (A hair under: two that just touched and part are not touching.)
    m = BALL_CONTACT - 0.01,
    c = qx * qx + qy * qy - m * m;
  if (c < 0) return 0;
  const k = qx * wx + qy * wy;
  if (k >= 0) return null;
  const s2 = wx * wx + wy * wy,
    root = k * k - s2 * c;
  if (root < 0) return null;
  const s = (-k - Math.sqrt(root)) / s2;
  return s <= 1 ? Math.max(0, s) : null;
}

/**
 * `body` meets the ball: put it at arm's length and send it on by the
 * toucher's rules. Returns true for a shot (a dash through it): the ball is
 * shy of them for a moment (PLAZA_KICK.shy).
 */
export function touchBall(
  ball: PlazaBall,
  body: BallBody,
  side: PitchSide | null,
  rules: BallRules,
): boolean {
  const n = unit(ball.x - body.x, ball.y - body.y);
  ball.x = body.x + n.x * BALL_CONTACT;
  ball.y = body.y + n.y * BALL_CONTACT;
  if (rules < 2) {
    plazaBallBump(ball, body, n.x, n.y);
    return false;
  }
  const way = pushed(body.stick);
  if (body.dash > 0) {
    const aim = way ?? n,
      k = PLAZA_KICK.dashAim;
    // Dashing away from it (it is behind you): only out of your way.
    if (aim.x * n.x + aim.y * n.y > PLAZA_DRIBBLE.behind) {
      plazaKick(
        ball,
        unit(aim.x * k + n.x * (1 - k), aim.y * k + n.y * (1 - k)),
        side,
      );
      return true;
    }
  }
  const along = ball.vx * n.x + ball.vy * n.y;
  if (!way) {
    // Standing: it stops at your feet.
    const D = PLAZA_DRIBBLE;
    ball.vx = n.x * D.trapPush + (ball.vx - n.x * along) * D.trapKeep;
    ball.vy = n.y * D.trapPush + (ball.vy - n.y * along) * D.trapKeep;
    return false;
  }
  const front = way.x * n.x + way.y * n.y;
  if (front > PLAZA_DRIBBLE.behind) {
    const spot = unit(
        body.x + way.x * PLAZA_DRIBBLE.ahead - ball.x,
        body.y + way.y * PLAZA_DRIBBLE.ahead - ball.y,
      ),
      speed = Math.max(PLAZA_DRIBBLE.min, body.speed * PLAZA_DRIBBLE.pace);
    ball.vx = spot.x * speed;
    ball.vy = spot.y * speed;
  } else {
    // Behind you: it no longer runs into you, and slips round your side.
    const you = body.speed * front;
    if (along < you) {
      ball.vx += n.x * (you - along);
      ball.vy += n.y * (you - along);
    }
  }
  return false;
}

/**
 * The ball at your feet: whoever touched it last and still walks with it
 * within reach keeps it just ahead of them, whichever way they turn (not a
 * turn on the heel: it rolls on). Another body's touch takes it.
 */
export function holdBall(ball: PlazaBall, body: BallBody, dt: number) {
  const way = pushed(body.stick);
  if (!way || body.dash > 0 || body.z > BALL_OVER) return;
  const D = PLAZA_DRIBBLE,
    dx = ball.x - body.x,
    dy = ball.y - body.y,
    d = Math.hypot(dx, dy);
  if (d > D.hold || dx * way.x + dy * way.y < D.behind * d) return;
  const k = 1 - Math.exp(-dt / D.settle),
    vx = way.x * body.speed + (body.x + way.x * D.ahead - ball.x) * D.spring,
    vy = way.y * body.speed + (body.y + way.y * D.ahead - ball.y) * D.spring;
  ball.vx += (vx - ball.vx) * k;
  ball.vy += (vy - ball.vy) * k;
}
