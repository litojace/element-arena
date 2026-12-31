/**
 * The ball of the 1.0 and 1.1 apps, as they shipped: their own copy of the
 * first ball rules and the browser's prediction on them, which players who
 * don't update keep running against today's server. Frozen: never bring it
 * up to date. tests/unit/plaza-ball-old-apps.test.ts plays it over a real
 * link and holds its ball to what it was on the server it shipped with.
 */
import {
  PLAZA,
  PLAZA_PITCH,
  plazaBallStart,
  type PlazaBall,
  type PlazaBody,
} from "../../packages/shared/src/plaza.js";

/** (Their numbers, written out: today's may change.) */
const PLAZA_BALL = {
  radius: 22,
  dashKick: 860,
  minKick: 150,
  keep: 0.42,
  bounce: 0.8,
  resetSeconds: 1.5,
} as const;
const PLAZA_NET = {
  /** Ball: after you touch it, the browser's ball is trusted this long (ms)
   * past the network lag before the server's corrections apply again. */
  touchTrust: 250,
  /** Ball: corrections smaller than this are left alone (px). */
  ballDeadZone: 6,
  /** Ball: past this the browser's ball jumps to the server's (px): only a
   * restart or a lost stream. Anything nearer (someone else's kick, seen a
   * network trip late) glides over quickly: a jump of a few hundred px
   * looked like the ball vanishing (owner, 23 Nov). */
  ballSnap: 700,
  /** Ball: while your own kick is trusted, a disagreement past this is
   * still taken (someone else kicked it too) (px). */
  ballTrustMax: 220,
  /** Ball: a correction eases in with this time constant (s). */
  ballEase: 0.12,
} as const;

/**
 * Advance the ball. `bodies` touch it (with their key); returns the side that
 * scored (0 = blue, attacking right; 1 = red, attacking left) and who touched
 * it last.
 */
export function plazaBallStep<K>(
  ball: PlazaBall,
  bodies: Iterable<{ key: K; body: PlazaBody }>,
  dt: number,
  last: { key?: K },
): { goal?: 0 | 1; scorer?: K } {
  dt = Math.min(Math.max(dt, 0), 0.1);
  const P = PLAZA_PITCH,
    r = PLAZA_BALL.radius;
  if (ball.lock > 0) {
    ball.lock -= dt;
    if (ball.lock <= 0) Object.assign(ball, plazaBallStart());
    return {};
  }
  for (const { key, body: b } of bodies) {
    if (b.z > 30) continue;
    const dx = ball.x - b.x,
      dy = ball.y - b.y,
      d = Math.hypot(dx, dy),
      m = r + PLAZA.radius;
    if (d < m && d > 0) {
      const nx = dx / d,
        ny = dy / d;
      ball.x = b.x + nx * m;
      ball.y = b.y + ny * m;
      const kick =
          b.dash > 0
            ? PLAZA_BALL.dashKick
            : Math.max(PLAZA_BALL.minKick, b.speed * 1.35),
        along = ball.vx * nx + ball.vy * ny;
      if (along < kick) {
        ball.vx += nx * (kick - along);
        ball.vy += ny * (kick - along);
        if (b.dash > 0) ball.vz = 260;
      }
      last.key = key;
    }
  }
  const fromX = ball.x,
    fromY = ball.y;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  if (ball.z > 0 || ball.vz > 0) {
    ball.vz -= 900 * dt;
    ball.z = Math.max(0, ball.z + ball.vz * dt);
    if (ball.z === 0) ball.vz = ball.vz < -120 ? -ball.vz * 0.4 : 0;
  }
  const f = Math.pow(PLAZA_BALL.keep, dt);
  ball.vx *= f;
  ball.vy *= f;
  if (ball.y < P.y0 + r) {
    ball.y = P.y0 + r;
    ball.vy = Math.abs(ball.vy) * PLAZA_BALL.bounce;
  }
  if (ball.y > P.y1 - r) {
    ball.y = P.y1 - r;
    ball.vy = -Math.abs(ball.vy) * PLAZA_BALL.bounce;
  }
  // The ends. Between the posts (less the ball's own size) it can go on
  // into the goal; elsewhere the end line turns it back. A ball already in
  // the goal's mouth when it drifts sideways hits the inside of a post and
  // stays in the mouth: it used to be pulled back out onto the pitch, past
  // the line it had crossed (owner, 23 Nov: "kicked in, didn't count, slid
  // out").
  const lo = P.gy0 + 8,
    hi = P.gy1 - 8,
    mouth = ball.y > lo && ball.y < hi;
  for (const right of [false, true]) {
    const past = right ? ball.x > P.x1 - r : ball.x < P.x0 + r;
    if (!past || mouth) continue;
    // In the mouth before this step: past the line's inner edge, between
    // the posts. (Pushed into a corner by a body is not in the mouth.)
    const wasIn =
      (right ? fromX > P.x1 - r : fromX < P.x0 + r) && fromY > lo && fromY < hi;
    if (wasIn) {
      ball.y = ball.y <= lo ? lo + 0.01 : hi - 0.01;
      ball.vy =
        (ball.y < lo + 1 ? 1 : -1) * Math.abs(ball.vy) * PLAZA_BALL.bounce;
    } else {
      ball.x = right ? P.x1 - r : P.x0 + r;
      ball.vx = (right ? -1 : 1) * Math.abs(ball.vx) * PLAZA_BALL.bounce;
    }
  }
  // A goal: the ball's middle over the goal line, between the posts. (It
  // was 14 px further in, so a slow ball could stop over the line, half in
  // the net, and not count.)
  if (ball.x < P.x0 || ball.x > P.x1) {
    const right = ball.x > P.x1;
    ball.lock = PLAZA_BALL.resetSeconds;
    ball.vx = ball.vy = 0;
    const scorer = last.key;
    last.key = undefined;
    return { goal: right ? 0 : 1, scorer };
  }
  return {};
}

/** Run a ball forward `ms` with no one touching it (the shared rules). */
export function ballAhead(ball: PlazaBall, ms: number): PlazaBall {
  const b = { ...ball };
  const last: { key?: number } = {};
  let left = Math.min(Math.max(ms, 0), 1000) / 1000;
  while (left > 1e-6) {
    const dt = Math.min(left, 1 / 60);
    plazaBallStep(b, [], dt, last);
    left -= dt;
    if (b.lock > 0) break;
  }
  return b;
}

/**
 * The ball as you see it: the shared rules, run in your own timeline with
 * you touching it, kept on the server's ball run forward to now.
 */
export class BallPrediction {
  readonly ball: PlazaBall;
  /** Where the ball is drawn, less where it is (px): a jump the server
   * forced (a goal it didn't give) glides away instead of blinking. */
  readonly vis = { x: 0, y: 0 };
  private touchedAt = -Infinity;
  private owe = { x: 0, y: 0 };
  private started = false;
  /** The server's last snapshot had the ball in a goal (its restart is a jump). */
  private srvGoal = false;
  constructor(start: PlazaBall) {
    this.ball = { ...start };
  }
  /** One frame: you (and only you) touch it. Returns true if you did. */
  step(me: PlazaBody, dt: number, now: number) {
    const b = this.ball;
    const kv = Math.exp(-dt / PLAZA_NET.ballEase);
    this.vis.x *= kv;
    this.vis.y *= kv;
    // Ease in what the server corrected, before the frame's own movement.
    if (this.owe.x || this.owe.y) {
      const k = 1 - Math.exp(-dt / PLAZA_NET.ballEase);
      b.x += this.owe.x * k;
      b.y += this.owe.y * k;
      this.owe.x *= 1 - k;
      this.owe.y *= 1 - k;
    }
    if (b.lock > 0) return false;
    const d = Math.hypot(b.x - me.x, b.y - me.y);
    const touching = me.z <= 30 && d < PLAZA_BALL.radius + PLAZA.radius;
    if (touching) this.touchedAt = now;
    const last: { key?: number } = {};
    plazaBallStep(b, [{ key: 1, body: me }], dt, last);
    // A goal is the server's to give: the browser's ball just waits there.
    if (b.lock > 0) b.lock = 9;
    return touching;
  }
  /**
   * The server's ball `srv`, `lagMs` behind your timeline (a network trip
   * and the snapshot's age): run it forward and steer the browser's ball
   * onto it, unless you touched the ball too recently for the server to
   * have seen that yet.
   */
  server(srv: PlazaBall, lagMs: number, now: number) {
    const b = this.ball;
    if (!this.started || srv.lock > 0) {
      // A goal the server gave: the ball glides on into the net from where
      // you see it (it used to blink there).
      if (this.started && !this.srvGoal) {
        this.vis.x += b.x - srv.x;
        this.vis.y += b.y - srv.y;
      }
      this.started = true;
      this.srvGoal = srv.lock > 0;
      Object.assign(b, srv);
      this.owe = { x: 0, y: 0 };
      return;
    }
    if (b.lock > 0) {
      const ox = b.x,
        oy = b.y;
      Object.assign(b, ballAhead(srv, lagMs));
      // The browser saw a goal the server didn't give: back in play,
      // gliding out of the net to where the server has it. (After a goal
      // the server gave, the restart at the centre spot is a jump.)
      if (!this.srvGoal && b.lock <= 0) {
        this.vis.x += ox - b.x;
        this.vis.y += oy - b.y;
      }
      this.srvGoal = false;
      this.owe = { x: 0, y: 0 };
      return;
    }
    this.srvGoal = false;
    const target = ballAhead(srv, lagMs);
    const dx = target.x - b.x,
      dy = target.y - b.y,
      err = Math.hypot(dx, dy);
    const trusting = now - this.touchedAt < lagMs + PLAZA_NET.touchTrust;
    if (err > PLAZA_NET.ballSnap) {
      Object.assign(b, target);
      this.owe = { x: 0, y: 0 };
      return;
    }
    if (trusting && err <= PLAZA_NET.ballTrustMax) return;
    // Take the server's speed; ease the position (no visible jump).
    b.vx = target.vx;
    b.vy = target.vy;
    b.vz = target.vz;
    if (Math.abs(target.z - b.z) > 30) b.z = target.z;
    this.owe = err < PLAZA_NET.ballDeadZone ? { x: 0, y: 0 } : { x: dx, y: dy };
  }
}
