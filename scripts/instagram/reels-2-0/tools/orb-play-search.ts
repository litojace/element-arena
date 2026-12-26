/**
 * Searches Orb Ball set-ups for a Reel take offline, by the pitch's own rules
 * (packages/shared/src/plaza-pitch.ts), as tools/orb-shot-search.ts does, but
 * with play before the shot: the bots play on from a laid start while one
 * person walks a path in from outside the pitch; at `go` they make for the
 * ball, win it, and KICK it from right beside it (`close` px) at one net.
 *
 *   npx tsx scripts/instagram/reels-2-0/tools/orb-play-search.ts right|left [n]
 */
import {
  pitchMatch,
  stepPitch,
  type PitchBot,
  type PitchKick,
  type PitchPerson,
} from "../../../../packages/shared/src/plaza-pitch";
import {
  plazaBody,
  plazaStep,
  PLAZA_STEP_MS,
  type PlazaBody,
} from "../../../../packages/shared/src/plaza";

export type P = [number, number];
export interface Take {
  ball: P;
  /** The ball's speed as the take starts (px/s): a pass or a clearance. */
  roll: P;
  keeper0: P;
  field0: P;
  keeper1: P;
  field1: P;
  /** Where the person starts, and the way in they walk until `go` (s). */
  from: P;
  path: P;
  go: number;
  aim: P;
  /** KICK only with the ball's middle this near theirs (px)… */
  close: number;
  /** …and once they have run with it this long (s). */
  carry: number;
  /** "strike": a first-touch shot (strike()), no carry. */
  style?: "strike";
}
export interface Played {
  goal: 0 | 1 | null;
  scorer: number | null;
  /** When the goal went in, when they kicked, how far the ball was. */
  t: number;
  kickT: number | null;
  kickD: number | null;
  /** When they first touched the ball, and who had it just before. */
  touchT: number | null;
  tookFrom: number | null;
  /** Where the ball and bots were every 0.1 s, for a look. */
  trace: string[];
  /** Once a frame: the time, the person, the ball and the bots. */
  frames: { t: number; me: P; ball: P; bots: P[] }[];
}

/** How far a person turns with the ball in a frame (radians): about 3.6 a
 *  second, a smooth arc rather than a snap. */
export const TURN = 0.12;
/** They KICK once heading within this of the goal (radians). */
export const FACING = 0.42;

/**
 * A person's stick for a frame, as people play: straight at the ball until
 * they have it, then turning with it toward `aim` a little each frame. The
 * recorder (plaza-direct.ts) steers with this same function.
 */
export function runAndTurn(
  me: P,
  ball: P,
  aim: P,
  heading: P | null,
  has: boolean,
  /** How far they may turn now (radians). */
  most = TURN,
): { stick: P; heading: P | null; facing: boolean } {
  if (!has) {
    const dx = ball[0] - me[0],
      dy = ball[1] - me[1],
      d = Math.hypot(dx, dy) || 1;
    const way: P = [dx / d, dy / d];
    return { stick: way, heading: way, facing: false };
  }
  const gx = aim[0] - me[0],
    gy = aim[1] - me[1],
    want = Math.atan2(gy, gx);
  const h = heading ?? [gx, gy];
  const now = Math.atan2(h[1], h[0]);
  let diff = want - now;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  const step = Math.max(-most, Math.min(most, diff));
  const a = now + step;
  const way: P = [Math.cos(a), Math.sin(a)];
  return { stick: way, heading: way, facing: Math.abs(diff - step) < FACING };
}

/** How far behind the ball a striker lines up (px), and how straight on
 *  they must be to run through it (radians). */
export const LINE_UP = { behind: 60, within: 0.44 } as const;

/**
 * A first-touch shot, as the bots kick (at contact, not off a carry: a
 * carried ball rides PLAZA_DRIBBLE.ahead, 58 px, out in front): line up
 * behind the ball on its line to `aim`, then run straight into it. `lined`:
 * running through it now. The recorder steers with this same function.
 */
export function strike(me: P, ball: P, aim: P): { stick: P; lined: boolean } {
  const gx = aim[0] - ball[0],
    gy = aim[1] - ball[1],
    g = Math.hypot(gx, gy) || 1,
    bx = ball[0] - me[0],
    by = ball[1] - me[1],
    b = Math.hypot(bx, by) || 1;
  const off = Math.acos(
    Math.max(-1, Math.min(1, (bx * gx + by * gy) / (b * g))),
  );
  if (off < LINE_UP.within) return { stick: [bx / b, by / b], lined: true };
  const sx = ball[0] - (gx / g) * LINE_UP.behind - me[0],
    sy = ball[1] - (gy / g) * LINE_UP.behind - me[1],
    sd = Math.hypot(sx, sy) || 1;
  return { stick: [sx / sd, sy / sd], lined: false };
}

/** Which way a mover faces, as the game draws them: by the larger part of
 *  their step (left, right, up, down). */
const facing = (dx: number, dy: number) =>
  Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? "L" : "R") : dy < 0 ? "U" : "D";

/**
 * Whether a scoring take reads at phone size (LEAD, 26 Dec): one run in,
 * no facing held under `hold` s from the run to just after the kick, the
 * person the nearest to the ball with nobody on them at the kick, kicking
 * side-on, and the ball over open grass for `open` s before the line.
 */
export function readable(s: Take, p: Played, hold = 0.25, open = 0.3) {
  if (p.kickT === null || p.goal === null) return { ok: false, why: "no kick" };
  const f = p.frames;
  const at = (t: number) =>
    f.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a));
  // Facings from the run's start to 0.4 s after the kick.
  let face = "",
    since = s.go,
    shortest = Infinity;
  for (let i = 1; i < f.length; i++) {
    const { t } = f[i];
    if (t < s.go || t > p.kickT + 0.4) continue;
    const dx = f[i].me[0] - f[i - 1].me[0],
      dy = f[i].me[1] - f[i - 1].me[1];
    if (Math.hypot(dx, dy) < 0.6) continue;
    const now = facing(dx, dy);
    if (now !== face) {
      if (face) shortest = Math.min(shortest, t - since);
      face = now;
      since = t;
    }
  }
  if (shortest < hold)
    return { ok: false, why: `facing ${shortest.toFixed(2)}` };
  // One run in: no step away from the ball before the first touch.
  for (let i = 1; i < f.length; i++) {
    const { t } = f[i];
    if (t < s.go || t >= (p.touchT ?? p.kickT)) continue;
    const dx = f[i].me[0] - f[i - 1].me[0],
      dy = f[i].me[1] - f[i - 1].me[1],
      bx = f[i].ball[0] - f[i].me[0],
      by = f[i].ball[1] - f[i].me[1];
    if (Math.hypot(dx, dy) > 0.6 && dx * bx + dy * by < 0)
      return { ok: false, why: "doubles back" };
  }
  // At the kick: nearest, nobody on them or on the ball.
  const k = at(p.kickT);
  const mine = Math.hypot(k.ball[0] - k.me[0], k.ball[1] - k.me[1]);
  for (const [j, b] of k.bots.entries()) {
    // The field bots well clear; a keeper only not on it (a shot near goal
    // always has the keeper near).
    const clear = j === 1 || j === 3 ? Math.max(mine, 75) : 50;
    if (Math.hypot(k.ball[0] - b[0], k.ball[1] - b[1]) < clear)
      return { ok: false, why: "a bot at the ball" };
    if (Math.hypot(k.me[0] - b[0], k.me[1] - b[1]) < 60)
      return { ok: false, why: "a bot on them" };
  }
  // Side-on: the shot mostly across the screen.
  const ax = s.aim[0] - k.ball[0],
    ay = s.aim[1] - k.ball[1];
  if (Math.abs(ay) > 0.45 * Math.hypot(ax, ay))
    return { ok: false, why: "steep" };
  // Open grass: the ball flies this long, clear of the field bots.
  if (p.t - p.kickT < open) return { ok: false, why: "too quick" };
  for (const fr of f) {
    if (fr.t < p.kickT || fr.t > p.t) continue;
    for (const [j, b] of fr.bots.entries())
      if (
        (j === 1 || j === 3) &&
        Math.hypot(fr.ball[0] - b[0], fr.ball[1] - b[1]) < 55
      )
        return { ok: false, why: "flies past a bot" };
  }
  // The ball at their feet from 0.3 s before the kick: where the game
  // carries it (PLAZA_DRIBBLE.ahead, 58 px), in front, the way they run.
  if (s.style !== "strike")
    for (const fr of f) {
      if (fr.t < p.kickT - 0.3 || fr.t > p.kickT) continue;
      const bx = fr.ball[0] - fr.me[0],
        by = fr.ball[1] - fr.me[1],
        d = Math.hypot(bx, by);
      if (d > 62) return { ok: false, why: "ball off the feet" };
      if (Math.sign(ax) * bx < 0.8 * d) return { ok: false, why: "ball aside" };
    }
  // Side-on for the last 0.4 s: running mostly across the screen, at
  // the goal (LEAD, 26 Dec).
  const r0 = at(p.kickT - 0.4);
  const rx = k.me[0] - r0.me[0],
    ry = k.me[1] - r0.me[1];
  if (Math.abs(ry) > 0.7 * Math.abs(rx) || Math.sign(rx) !== Math.sign(ax))
    return { ok: false, why: "not side-on" };
  return { ok: true, why: "" };
}

const bot = (
  id: number,
  side: 0 | 1,
  keeper: boolean,
  [x, y]: P,
): PitchBot => ({
  id,
  side,
  keeper,
  body: plazaBody(x, y),
  stick: { x: 0, y: 0 },
  aim: { x: side === 0 ? 1 : -1, y: 0 },
  rest: 0,
  job: 0,
  kept: 0,
});

export function playTake(s: Take, seconds = 8, keepTrace = false): Played {
  const m = pitchMatch(0);
  Object.assign(m.ball, {
    x: s.ball[0],
    y: s.ball[1],
    vx: s.roll[0],
    vy: s.roll[1],
    lock: 0,
  });
  m.bots = [
    bot(-1, 0, true, s.keeper0),
    bot(-2, 0, false, s.field0),
    bot(-3, 1, true, s.keeper1),
    bot(-4, 1, false, s.field1),
  ];
  const me: PlazaBody = plazaBody(s.from[0], s.from[1]);
  const log: { t: number; x: number; y: number; speed: number; stick: P }[] = [
    { t: 0, x: me.x, y: me.y, speed: 0, stick: [0, 0] },
  ];
  const kicks: PitchKick[] = [];
  let shot = false,
    stick: P = [0, 0],
    kickT: number | null = null,
    kickD: number | null = null,
    touchT: number | null = null,
    tookFrom: number | null = null;
  const trace: string[] = [];
  const frames: Played["frames"] = [];
  const person: PitchPerson = {
    id: 1,
    rules: 3,
    at(t) {
      let a = log[0];
      for (let i = log.length - 1; i >= 0; i--)
        if (log[i].t <= t) {
          a = log[i];
          break;
        }
      return {
        x: a.x,
        y: a.y,
        z: 0,
        speed: a.speed,
        dash: 0,
        stick: { x: a.stick[0], y: a.stick[1] },
      };
    },
    kicks: (from, to) => kicks.filter((k) => k.t >= from && k.t < to),
  };
  const BEHIND = 34;
  let heading: P | null = null;
  let was = { x: me.x, y: me.y },
    frame = -1;
  for (let t = 0; t < seconds * 1000; t += PLAZA_STEP_MS) {
    // The page's world moves in ticks of 50 ms: every frame between two of
    // them sees the same match, and what it presses counts from the tick.
    if (t % 50 === 0) {
      frames.push({
        t: t / 1000,
        me: [me.x, me.y],
        ball: [m.ball.x, m.ball.y],
        bots: m.bots.map((b) => [b.body.x, b.body.y] as P),
      });
      const b = m.ball;
      if (shot) stick = [0, 0];
      else if (t < s.go * 1000) {
        const dx = s.path[0] - me.x,
          dy = s.path[1] - me.y,
          d = Math.hypot(dx, dy);
        stick = d < 8 ? [0, 0] : [dx / d, dy / d];
      } else if (s.style === "strike") {
        const st = strike([me.x, me.y], [b.x, b.y], s.aim);
        stick = st.stick;
        const d = Math.hypot(b.x - me.x, b.y - me.y),
          moving = Math.hypot(me.x - was.x, me.y - was.y) > 1;
        if (moving && st.lined && d <= s.close) {
          const gx = s.aim[0] - b.x,
            gy = s.aim[1] - b.y,
            g = Math.hypot(gx, gy);
          kicks.push({ t, aim: { x: gx / g, y: gy / g } });
          shot = true;
          kickT = t / 1000;
          kickD = d;
        }
      } else {
        const turn = runAndTurn(
          [me.x, me.y],
          [b.x, b.y],
          s.aim,
          heading,
          m.last === 1,
        );
        heading = turn.heading;
        stick = turn.stick;
        const d = Math.hypot(b.x - me.x, b.y - me.y),
          moving = Math.hypot(me.x - was.x, me.y - was.y) > 1;
        const carried = touchT !== null && t / 1000 - touchT >= s.carry;
        if (moving && carried && m.last === 1 && d < s.close && turn.facing) {
          const gx = s.aim[0] - b.x,
            gy = s.aim[1] - b.y,
            g = Math.hypot(gx, gy);
          kicks.push({ t, aim: { x: gx / g, y: gy / g } });
          shot = true;
          kickT = t / 1000;
          kickD = d;
        }
      }
      was = { x: me.x, y: me.y };
    }
    plazaStep(me, { x: stick[0], y: stick[1] }, PLAZA_STEP_MS / 1000);
    log.push({
      t: t + PLAZA_STEP_MS,
      x: me.x,
      y: me.y,
      speed: me.speed,
      stick,
    });
    if (log.length > 400) log.splice(0, log.length - 400);
    const before = m.last;
    const goal = stepPitch(m, [person], PLAZA_STEP_MS);
    if (touchT === null && m.last === 1) {
      touchT = (t + PLAZA_STEP_MS) / 1000;
      tookFrom = before;
    }
    if (keepTrace && t % 100 === 0)
      trace.push(
        `${(t / 1000).toFixed(1)} ball ${m.ball.x | 0},${m.ball.y | 0} me ${me.x | 0},${me.y | 0} bots ${m.bots.map((b) => `${b.body.x | 0},${b.body.y | 0}`).join(" ")} last ${m.last}`,
      );
    if (goal)
      return {
        goal: goal.side,
        scorer: goal.scorer,
        t: (t + PLAZA_STEP_MS) / 1000,
        kickT,
        kickD,
        touchT,
        tookFrom,
        trace,
        frames,
      };
  }
  return {
    goal: null,
    scorer: null,
    t: seconds,
    kickT,
    kickD,
    touchT,
    tookFrom,
    trace,
    frames,
  };
}
