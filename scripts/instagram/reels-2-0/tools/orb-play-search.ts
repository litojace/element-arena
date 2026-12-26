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
  let was = { x: me.x, y: me.y },
    frame = -1;
  for (let t = 0; t < seconds * 1000; t += PLAZA_STEP_MS) {
    // The recorder decides once a frame, at 30 frames a second.
    if (Math.floor((t * 30) / 1000) !== frame) {
      frame = Math.floor((t * 30) / 1000);
      const b = m.ball;
      if (shot) stick = [0, 0];
      else if (t < s.go * 1000) {
        const dx = s.path[0] - me.x,
          dy = s.path[1] - me.y,
          d = Math.hypot(dx, dy);
        stick = d < 8 ? [0, 0] : [dx / d, dy / d];
      } else {
        const gx = s.aim[0] - b.x,
          gy = s.aim[1] - b.y,
          g = Math.hypot(gx, gy),
          spot: P = [b.x - (gx / g) * BEHIND, b.y - (gy / g) * BEHIND],
          off = Math.hypot(spot[0] - me.x, spot[1] - me.y);
        stick =
          off < 22
            ? [gx / g, gy / g]
            : [(spot[0] - me.x) / off, (spot[1] - me.y) / off];
        const bx = b.x - me.x,
          by = b.y - me.y,
          d = Math.hypot(bx, by),
          moving = Math.hypot(me.x - was.x, me.y - was.y) > 1;
        const carried = touchT !== null && t / 1000 - touchT >= s.carry;
        if (
          moving &&
          carried &&
          m.last === 1 &&
          d < s.close &&
          (bx * gx + by * gy) / (d * g) > 0.5
        ) {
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
  };
}
