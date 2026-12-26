/**
 * Finds Orb Ball takes that tell a story, offline, by the pitch's own rules:
 *
 *   npx tsx scripts/instagram/reels-2-0/tools/orb-story-search.ts goal|saved [n] [seed]
 *
 * goal: in from outside, a long dribble, a goal in the RIGHT net.
 * saved: a shot the LEFT keeper saves, the loose ball, a second shot, in.
 */
import {
  pitchMatch,
  stepPitch,
  type PitchBot,
  type PitchKick,
  type PitchPerson,
} from "../../../../packages/shared/src/plaza-pitch";
import {
  PLAZA_STEP_MS,
  plazaBody,
  plazaStep,
} from "../../../../packages/shared/src/plaza";
import { OrbPlayer, type OrbPlan, type P } from "./orb-player";

export interface Story extends OrbPlan {
  ball: P;
  roll: P;
  keeper0: P;
  field0: P;
  keeper1: P;
  field1: P;
  from: P;
}
interface Frame {
  t: number;
  me: P;
  ball: P;
  bots: P[];
}
interface Told {
  goal: 0 | 1 | null;
  mine: boolean;
  t: number;
  kicks: number[];
  /** Who had the ball, in turn: [walker, when, how fast the ball came]. */
  had: [number, number, number][];
  frames: Frame[];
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

export function tell(
  s: Story,
  seconds = 7,
  /** Given up on: no need to play it to the end. */
  hopeless: (t: number, kicks: number[], had: Told["had"]) => boolean = () =>
    false,
): Told {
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
  const me = plazaBody(...s.from),
    player = new OrbPlayer(s),
    kicks: PitchKick[] = [],
    had: Told["had"] = [],
    frames: Frame[] = [];
  let stick: P = [0, 0],
    a = { x: me.x, y: me.y, speed: 0, stick },
    b = a;
  let t0 = 0;
  const person: PitchPerson = {
    id: 1,
    rules: 3,
    at(t) {
      const at = t <= t0 ? a : b;
      return {
        x: at.x,
        y: at.y,
        z: 0,
        speed: at.speed,
        dash: 0,
        stick: { x: at.stick[0], y: at.stick[1] },
      };
    },
    kicks: (from, to) => kicks.filter((k) => k.t >= from && k.t < to),
  };
  for (let t = 0; t < seconds * 1000; t += PLAZA_STEP_MS) {
    if (t % 50 === 0) {
      if (hopeless(t / 1000, player.kicks, had)) break;
      frames.push({
        t: t / 1000,
        me: [me.x, me.y],
        ball: [m.ball.x, m.ball.y],
        bots: m.bots.map((b) => [b.body.x, b.body.y] as P),
      });
      const did = player.step({
        t: t / 1000,
        me: [me.x, me.y],
        ball: [m.ball.x, m.ball.y],
        mine: m.last === 1,
      });
      stick = did.stick;
      if (did.kick) kicks.push({ t, aim: { x: did.kick[0], y: did.kick[1] } });
    }
    a = { x: me.x, y: me.y, speed: me.speed, stick };
    plazaStep(me, { x: stick[0], y: stick[1] }, PLAZA_STEP_MS / 1000);
    b = { x: me.x, y: me.y, speed: me.speed, stick };
    t0 = t;
    const last = m.last,
      speed = Math.hypot(m.ball.vx, m.ball.vy),
      goal = stepPitch(m, [person], PLAZA_STEP_MS);
    if (m.last !== null && m.last !== last)
      had.push([m.last, (t + PLAZA_STEP_MS) / 1000, speed]);
    if (goal)
      return {
        goal: goal.side,
        mine: goal.scorer === 1,
        t: (t + PLAZA_STEP_MS) / 1000,
        kicks: player.kicks,
        had,
        frames,
      };
  }
  return {
    goal: null,
    mine: false,
    t: seconds,
    kicks: player.kicks,
    had,
    frames,
  };
}

/**
 * How far (px) the goal's shot goes past the nearest bot. They touch it at
 * 40 px, and the film runs a tick off this: a hair's margin is a save there.
 */
const CLEAR = 52;
export function clearance({ frames: f, kicks }: Told): number {
  let least = Infinity;
  for (let i = 1; i < f.length; i++) {
    if (f[i].t <= kicks.at(-1)! + 1e-6) continue;
    for (const [n, now] of f[i].bots.entries()) {
      const was = f[i - 1].bots[n],
        x = f[i - 1].ball[0] - was[0],
        y = f[i - 1].ball[1] - was[1],
        dx = f[i].ball[0] - now[0] - x,
        dy = f[i].ball[1] - now[1] - y,
        k = Math.min(
          1,
          Math.max(0, -(x * dx + y * dy) / (dx * dx + dy * dy || 1)),
        );
      least = Math.min(least, Math.hypot(x + k * dx, y + k * dy));
    }
  }
  return least;
}

/** Why a take doesn't read, or "" (LEAD's gates, 26 Dec). */
export function unreadable(s: Story, p: Told): string {
  const f = p.frames,
    first = p.kicks[0],
    end = p.kicks.at(-1)!,
    ax = Math.sign(s.shots[0].aim[0] - 2280);
  let face = "",
    since = s.go,
    steps = 0;
  for (let i = 1; i < f.length; i++) {
    const { t, me } = f[i],
      dx = me[0] - f[i - 1].me[0],
      dy = me[1] - f[i - 1].me[1];
    if (t > end || Math.hypot(dx, dy) < 1) continue;
    const now =
      Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? "L" : "R") : dy < 0 ? "U" : "D";
    if (now !== face) {
      if (face && t - since < 0.25) return "facing flicks";
      face = now;
      since = t;
      steps++;
    }
  }
  if (steps > 2 + p.kicks.length) return "turns about";
  for (const k of p.kicks)
    for (const fr of f) {
      // A rebound is hit as it comes: at the feet on the kick itself.
      if (fr.t < k - (k === first ? 0.25 : 0) - 1e-6 || fr.t > k + 1e-6)
        continue;
      const bx = fr.ball[0] - fr.me[0],
        by = fr.ball[1] - fr.me[1],
        d = Math.hypot(bx, by);
      if (d > 64 || ax * bx < 0.75 * d) return "ball not at the feet";
    }
  for (const fr of f) {
    if (fr.t > end) break;
    for (const [i, b] of fr.bots.entries())
      if (
        Math.hypot(b[0] - fr.me[0], b[1] - fr.me[1]) < (i % 2 ? 75 : 55) &&
        fr.t > s.go
      )
        return "a bot on them";
    if (
      fr.t > s.go &&
      fr.t < first &&
      (Math.abs(fr.me[0] - fr.ball[0]) > 290 ||
        Math.abs(fr.me[1] - fr.ball[1]) > 480)
    )
      return "ball out of the picture";
  }
  const line = ax > 0 ? 2580 : 1980,
    last = f.at(-1)!;
  if (Math.abs(last.me[0] - line) > 290) return "far from the goal";
  if (p.t - end < 0.25) return "too quick";
  if (clearance(p) < CLEAR) return "past them by a hair";
  return "";
}

if (process.argv[1]?.endsWith("orb-story-search.ts")) {
  const kind = process.argv[2],
    N = Number(process.argv[3] ?? 20000);
  let seed = Number(process.argv[4] ?? 1);
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  const r = (a: number, b: number) => Math.round(a + (b - a) * rnd());
  const saved = kind === "saved";
  const make = (): Story => {
    const ball: P = saved
      ? [r(2330, 2480), r(780, 1070)]
      : [r(2040, 2170), r(960, 1080)];
    const away = (): P => {
      for (;;) {
        const p: P = [r(2080, 2500), r(690, 1110)];
        if (Math.hypot(p[0] - ball[0], p[1] - ball[1]) > 150) return p;
      }
    };
    return {
      ball,
      roll: [r(-60, 60), r(-60, 60)],
      keeper0: [2016, r(853, 947)],
      field0: away(),
      keeper1: [2544, r(853, 947)],
      field1: away(),
      from: saved
        ? [ball[0] + r(90, 200), ball[1] + r(-110, 110)]
        : [r(1890, 2130), r(1195, 1290)],
      go: r(10, 15) / 10,
      pace: r(70, 90) / 100,
      shots: saved
        ? [
            { aim: [1950, r(870, 930)], carry: r(11, 16) / 10 },
            { aim: [1950, r(850, 950)], carry: r(0, 5) / 10 },
          ]
        : [{ aim: [2610, r(850, 950)], carry: r(13, 20) / 10 }],
    };
  };
  /** What a take must be, or why it isn't. */
  const wrong = (s: Story, p: Told): string => {
    if (!p.mine || p.goal !== (saved ? 1 : 0)) return "no goal";
    if (p.kicks.length !== s.shots.length) return "walked in";
    if (saved) {
      const after = p.had.filter(([, t]) => t > p.kicks[0]);
      if (after.length < 2 || after[0][0] !== -1 || after[0][2] < 260)
        return "no save";
      if (after[1][0] !== 1 || after.length > 2) return "others at it";
      if (p.kicks[1] - after[0][1] < 0.4) return "too soon";
    } else if (p.kicks[0] < 2.9) return "too soon";
    return unreadable(s, p);
  };
  const why: Record<string, number> = {},
    hits: { s: Story; p: Told; rob: number }[] = [];
  const near = (s: Story): Story[] => {
    const out: Story[] = [];
    for (const d of [-4, 4])
      for (const k of ["ball", "from", "field0", "field1", "keeper0"] as const)
        for (const i of [0, 1]) {
          const p = [...s[k]] as P;
          p[i] += d;
          out.push({ ...s, [k]: p });
        }
    for (const g of [-0.05, 0.05]) out.push({ ...s, go: s.go + g });
    return out;
  };
  let saves = 0;
  /** The save's story as it goes: ours, the keeper, ours. */
  const lost = (t: number, kicks: number[], had: Told["had"]) => {
    const mine = had.findIndex(([w]) => w === 1);
    if (!saved)
      return (t > 3.4 && mine < 0) || (mine >= 0 && had.length > mine + 1);
    if (t > 3 && !had.some(([w]) => w === 1)) return true;
    if (!kicks.length) return had.length > 3 || t > 4;
    const after = had.filter(([, at]) => at > kicks[0]);
    if (!after.length) return t > kicks[0] + 0.8;
    if (after[0][0] !== -1 || after[0][2] < 260) return true;
    if (after.length === 1) return t > after[0][1] + 1.6;
    return after[1][0] !== 1 || after.length > 2 || t > after[0][1] + 3;
  };
  const started = Date.now(),
    forMs = Number(process.env.MINUTES ?? 5) * 60_000;
  for (let i = 0; i < N && Date.now() - started < forMs; i++) {
    let s = make(),
      p = tell(s, 7, lost),
      w = wrong(s, p);
    if (saved && w) {
      // A save whose ball comes back to them: try second shots at it.
      const after = p.had.filter(([, t]) => t > (p.kicks[0] ?? 99));
      if (after[0]?.[0] === -1 && after[0][2] >= 260 && after[1]?.[0] === 1) {
        saves++;
        search: for (const carry of [0, 0.15, 0.3, 0.45, 0.6, 0.8])
          for (let y = 850; y <= 950; y += 10) {
            const again = {
                ...s,
                shots: [s.shots[0], { aim: [1950, y] as P, carry }],
              },
              q = tell(again, 7, lost),
              x = wrong(again, q);
            if (x !== "no goal") w = x;
            if (!x) {
              [s, p] = [again, q];
              break search;
            }
          }
      }
    }
    if (w) {
      why[w] = (why[w] ?? 0) + 1;
      continue;
    }
    console.log("found", JSON.stringify(s), p.t, `${p.kicks}`);
    hits.push({
      s,
      p,
      rob: near(s).filter((x) => !wrong(x, tell(x))).length,
    });
  }
  console.log(hits.length, "of", N, "saves", saves, JSON.stringify(why));
  hits.sort((a, b) => b.rob - a.rob);
  for (const { s, p, rob } of hits.slice(0, 5))
    console.log(
      `${rob}/22`,
      JSON.stringify(s),
      `clear ${clearance(p).toFixed(0)} goal ${p.t} kicks ${p.kicks} had ${JSON.stringify(p.had)}`,
    );
}
