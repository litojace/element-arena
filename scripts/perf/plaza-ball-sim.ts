/**
 * Playing Orb Ball over a modelled connection: how true is the ball you see?
 *
 * The real PlazaWorld on one side, and on the other the browser's side of
 * plaza-scene.ts's frame loop (its stamped clock, whole steps on the server's
 * grid, the eased correction of your walk) with one of the browser's balls
 * (`BallClient`): today's, or an older app's kept as it shipped. A seeded
 * player who sees only what is drawn walks behind the ball and shoots at the
 * right goal with a person's hand: an aim a few degrees off, a run-up a few
 * px to one side.
 *
 *   npx tsx scripts/perf/plaza-ball-sim.ts          # both drills, every link
 *   SHOTS=200 SEED=3 npx tsx scripts/perf/plaza-ball-sim.ts
 *
 * Two drills: `shots` (nobody else on the pitch, the ball put down at rest
 * somewhere new each time) and `play` (the bots in, the ball in play).
 * What is measured, all on one clock (the moment the server plays your
 * inputs, which is what the browser runs ahead to):
 *   - response: from you reaching the ball as drawn to it moving (ms);
 *   - gap: how far the ball drawn is from the server's at that moment (px),
 *     in the 0.8 s after each of your kicks, or all the time (`play`);
 *   - goals: shots of yours that go in, on the server.
 */
import { PlazaWorld } from "../../apps/server/src/plaza.js";
import { PlazaPrediction } from "../../apps/client/src/plaza/plaza-predict.js";
import { PlazaStepClock } from "../../apps/client/src/plaza/plaza-step-clock.js";
import {
  PLAZA,
  PLAZA_PITCH,
  PLAZA_STEP_MS,
  plazaBallStart,
  plazaBody,
  plazaCollide,
  plazaDash,
  plazaDashWay,
  plazaStep,
  plazaStick,
  type PlazaBall,
  type PlazaBody,
  type PlazaState,
} from "../../packages/shared/src/plaza.js";
import { oldBallClient } from "./plaza-ball-clients.js";

/** The browser's ball, as the frame loop drives it. */
export interface BallClient {
  /** A snapshot came: `lagMs` behind the browser's own timeline. */
  state(s: PlazaState, lagMs: number, now: number): void;
  /** One frame has stepped you (`me`, as drawn) by `dt` seconds. */
  frame(me: PlazaBody, dt: number, now: number): void;
  /** Where the ball is drawn. */
  drawn(): { x: number; y: number; z: number };
  /** The ball's rules this client asks the server for, if any. */
  readonly rules?: number;
}

export interface BallOptions {
  drill: "shots" | "play";
  client?: () => BallClient;
  /** Shots taken (`shots`) or seconds played (`play`). */
  count?: number;
  /** The link: ms each way, plus 0..jitter. */
  oneWay?: number;
  jitter?: number;
  fps?: number;
  seed?: number;
  /** A person's hand: degrees the aim is off, px the run-up is off (sd). */
  aimOff?: number;
  sideOff?: number;
}
export interface BallResult {
  kicks: number;
  goals: number;
  /** Share of kicks that went in (%). */
  scored: number;
  responseMs: number;
  gapMean: number;
  gapP95: number;
  gapMax: number;
  /** How far the drawn kick's heading is from the server's (degrees, mean). */
  turned: number;
  /** … and the server's from where you aimed (degrees, mean; `shots`). */
  offAim: number;
}

/** An ordered link (as over a WebSocket): never overtakes. */
class Link<T> {
  private q: { at: number; v: T }[] = [];
  private last = 0;
  constructor(private delay: () => number) {}
  send(now: number, v: T) {
    this.last = Math.max(this.last, now + this.delay());
    this.q.push({ at: this.last, v });
  }
  get next() {
    return this.q[0]?.at ?? Infinity;
  }
  take(now: number) {
    const out: T[] = [];
    while (this.next <= now) out.push(this.q.shift()!.v);
    return out;
  }
}

/** What the drill reaches into the world for: its ball, bots and leads. */
interface WorldInside {
  copies: Map<number, { ball: PlazaBall; bots: unknown[] }>;
  visitors: Map<string, { lead: number | null }>;
}

const T0 = Date.parse("2026-11-02T21:16:00.000Z");
const GOAL = {
  x: PLAZA_PITCH.x1,
  y: (PLAZA_PITCH.gy0 + PLAZA_PITCH.gy1) / 2,
};

export function playBall(o: BallOptions): BallResult {
  const oneWay = o.oneWay ?? 40,
    jitter = o.jitter ?? 10,
    frame = 1000 / (o.fps ?? 60),
    count = o.count ?? (o.drill === "shots" ? 100 : 120),
    ballClient = (o.client ?? oldBallClient)();
  let seed = (o.seed ?? 7) * 7919 + 13;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const normal = () =>
    Math.sqrt(-2 * Math.log(random() || 1e-9)) *
    Math.cos(2 * Math.PI * random());

  let clock = 0;
  const world = new PlazaWorld(random, () => T0 + clock);
  world.join(
    "me",
    "acc",
    {
      name: "Me",
      title: null,
      titleColor: null,
      level: null,
      character: "voltkit",
      skin: null,
    },
    T0,
  );
  const inside = world as unknown as WorldInside,
    copy = inside.copies.get(1)!;
  if (o.drill === "shots") copy.bots.length = 0;
  const body = world.bodyOf("me")!;
  body.x = PLAZA_PITCH.x0 + 150;
  body.y = GOAL.y;

  /** The server's ball at each of its ticks, on its own clock (ms). */
  const truth: { t: number; x: number; y: number; lock: number }[] = [];
  let goals = 0;
  const up = new Link<() => void>(() => oneWay + random() * jitter),
    down = new Link<PlazaState>(() => oneWay + random() * jitter);
  let nextTick = 0,
    ticks = 0;
  const serverTo = (t: number) => {
    for (;;) {
      const next = Math.min(nextTick, up.next);
      if (next > t) break;
      clock = next;
      if (up.next <= next) {
        for (const play of up.take(next)) play();
        continue;
      }
      for (const e of world.step(1 / PLAZA.tick, T0 + nextTick))
        if (e.type === "goal" && e.key === "me" && copy.ball.x > GOAL.x)
          goals++;
      truth.push({
        t: nextTick,
        x: copy.ball.x,
        y: copy.ball.y,
        lock: copy.ball.lock,
      });
      if (++ticks % (PLAZA.tick / PLAZA.send) === 0)
        down.send(nextTick, world.view("me")!.state);
      nextTick += 1000 / PLAZA.tick;
    }
    clock = t;
  };

  // --- the browser (plaza-scene.ts) ---
  const C = plazaBody(body.x, body.y),
    P = { ...C },
    predict = new PlazaPrediction(),
    steps = new PlazaStepClock();
  let sent = { x: 0, y: 0 },
    sentAt = -Infinity,
    acked = false,
    lag = 0;
  const stamp = () => ({ s: predict.send(steps.core), t: steps.core });
  const onState = (s: PlazaState) => {
    const w = s.walkers.find((w) => w[0] === s.me)!;
    const l = predict.lag(s.ack, steps.now);
    if (l !== undefined && l < 1500) lag = l;
    ballClient.state(s, lag, clock);
    if (!s.ack) return;
    acked = true;
    const v = predict.server({ x: w[1], y: w[2] }, s.ack, C);
    if (v.snap) [C.x, C.y] = [v.x, v.y];
  };

  // --- the player ---
  /** Where this shot is run up from, and the way it is aimed (rad). */
  let plan: { side: number; aimY: number; off: number } | null = null,
    /** Not before this (ms): the ball is being put down, you are standing. */
    waitTo = 900,
    kickedAt = -Infinity,
    kicks = 0,
    /** Running through the ball: the stick held, the way meant (rad). */
    run: { stick: { x: number; y: number }; to: number; until: number } | null =
      null;
  const newPlan = () => ({
    side: normal() * (o.sideOff ?? 8),
    aimY:
      GOAL.y + (random() - 0.5) * 0.6 * (PLAZA_PITCH.gy1 - PLAZA_PITCH.gy0),
    off: (normal() * (o.aimOff ?? 5) * Math.PI) / 180,
  });
  const putDown = () => {
    Object.assign(copy.ball, plazaBallStart(), {
      x: GOAL.x - 170 - random() * 230,
      y: PLAZA_PITCH.y0 + 110 + random() * 280,
    });
  };
  if (o.drill === "shots") putDown();
  /** The stick, and whether to dash, from what is drawn. */
  const decide = (t: number) => {
    const still = { x: 0, y: 0, dash: false };
    if (t < waitTo) return still;
    // On the way in: a person holds the stick through the ball.
    if (run && t < run.until) return { ...run.stick, dash: false };
    run = null;
    const b = ballClient.drawn();
    plan ??= newPlan();
    const to = Math.atan2(plan.aimY - b.y, GOAL.x + 20 - b.x),
      dx = b.x - P.x,
      dy = b.y - P.y,
      /** Along and across the line you mean to shoot down. */
      along = dx * Math.cos(to) + dy * Math.sin(to),
      across = -dx * Math.sin(to) + dy * Math.cos(to);
    const go = (x: number, y: number) => {
      const d = Math.hypot(x, y);
      return d < 6
        ? still
        : { x: (x / d) * Math.min(1, d / 14), y: (y / d) * Math.min(1, d / 14) };
    };
    // Lined up behind it (the run-up's own few px off): run at it and dash.
    if (along > 30 && Math.abs(across - plan.side) < 12) {
      const a = to + plan.off,
        stick = { x: Math.cos(a), y: Math.sin(a) };
      if (along >= 95) return { ...stick, dash: false };
      run = { stick, to, until: t + 350 };
      return { ...stick, dash: true };
    }
    // Round it first, clear of it, to the spot behind.
    const bx = b.x - Math.cos(to) * 90 + Math.sin(to) * plan.side,
      by = b.y - Math.sin(to) * 90 - Math.cos(to) * plan.side;
    if (along < 30 && Math.abs(across) < 62) {
      const s = across > 0 ? -1 : 1;
      return {
        ...go(
          -Math.cos(to) * 40 - Math.sin(to) * s * 70,
          -Math.sin(to) * 40 + Math.cos(to) * s * 70,
        ),
        dash: false,
      };
    }
    return { ...go(bx - P.x, by - P.y), dash: false };
  };

  const seen: { t: number; at: number; x: number; y: number; kick: number }[] =
      [],
    /** Each kick: when (browser ms) and the way it was aimed (rad). */
    aimed: { at: number; to: number }[] = [];
  let response = 0,
    waiting: { t: number; x: number; y: number } | null = null,
    near = false;
  let t = 0,
    last = 0;
  const over = () =>
    o.drill === "shots" ? kicks >= count && t > waitTo : t > count * 1000;
  while (!over() && t < 3_600_000) {
    t += frame;
    serverTo(t);
    for (const s of down.take(t)) onState(s);
    const dt = (t - last) / 1000;
    last = t;
    steps.frame(t, dt);
    const want = decide(t);
    if (want.dash) {
      const way = plazaDashWay({ ...C, lastX: want.x, lastY: want.y });
      if (plazaDash(C, plazaStick(way.x, way.y))) {
        const at = stamp();
        up.send(t, () => void world.dash("me", way.x, way.y, at));
      }
    }
    const x = Math.round(want.x * 100) / 100,
      y = Math.round(want.y * 100) / 100;
    if ((x !== sent.x || y !== sent.y) && t - sentAt >= 50) {
      const at = stamp();
      up.send(t, () => void world.input("me", x, y, at));
      sent = { x, y };
      sentAt = t;
    }
    const stick = plazaStick(sent.x, sent.y),
      until = steps.now + dt * 1000;
    while (steps.due(until)) {
      plazaStep(C, stick, PLAZA_STEP_MS / 1000);
      steps.stepped();
      predict.record(steps.core, C.x, C.y);
    }
    steps.ran(dt);
    if (acked) {
      const c = predict.ease(dt);
      if (c.x || c.y) {
        const bx = C.x,
          by = C.y;
        C.x += c.x;
        C.y += c.y;
        plazaCollide(C);
        predict.shift(C.x - bx, C.y - by);
      }
    }
    Object.assign(P, C);
    if (steps.rest > 0) plazaStep(P, stick, steps.rest);
    const before = ballClient.drawn();
    ballClient.frame(P, dt, t);
    const b = ballClient.drawn();

    // --- measures ---
    const reach = PLAZA.radius + 22 + 1.5,
      touching = Math.hypot(before.x - P.x, before.y - P.y) < reach;
    if (touching && !near && !waiting) waiting = { t: t - frame, ...before };
    near = touching;
    if (waiting && Math.hypot(b.x - waiting.x, b.y - waiting.y) > 2) {
      response += t - waiting.t;
      waiting = null;
      if (t - kickedAt > 1000 && t > waitTo) {
        kicks++;
        kickedAt = t;
        aimed.push({ at: t, to: run?.to ?? Math.atan2(sent.y, sent.x) });
        if (o.drill === "shots") {
          // The shot is away: watch it, then put the ball down again.
          plan = null;
          waitTo = Infinity;
        } else plan = null;
      }
    }
    if (o.drill === "shots" && waitTo === Infinity && t - kickedAt > 1800) {
      putDown();
      waitTo = t + 900;
    }
    const lead = inside.visitors.get("me")!.lead;
    if (lead !== null)
      seen.push({
        t: steps.now + lead - T0,
        at: t,
        x: b.x,
        y: b.y,
        kick: kickedAt,
      });
  }
  // The server catches up with the last frames drawn.
  serverTo(t + 1000);

  const gaps: number[] = [];
  let i = 0;
  for (const s of seen) {
    while (i + 1 < truth.length && truth[i + 1].t < s.t) i++;
    const a = truth[i],
      c = truth[i + 1];
    if (!c || s.t < a.t || a.lock > 0 || c.lock > 0) continue;
    if (Math.hypot(c.x - a.x, c.y - a.y) > 120) continue;
    if (o.drill === "shots" && !(s.at - s.kick <= 800)) continue;
    const k = (s.t - a.t) / (c.t - a.t);
    gaps.push(
      Math.hypot(a.x + (c.x - a.x) * k - s.x, a.y + (c.y - a.y) * k - s.y),
    );
  }
  gaps.sort((a, b) => a - b);
  /** The heading of a path from `from` to `to` (ms), if it moved. */
  const heading = (
    path: { t: number; x: number; y: number }[],
    from: number,
    to: number,
  ) => {
    const a = path.find((p) => p.t >= from),
      b = path.find((p) => p.t >= to);
    if (!a || !b || Math.hypot(b.x - a.x, b.y - a.y) < 8) return undefined;
    return Math.atan2(b.y - a.y, b.x - a.x);
  };
  const apart = (a: number, b: number) =>
    (Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) * 180) / Math.PI;
  const turned: number[] = [],
    offAim: number[] = [];
  for (const k of aimed) {
    const at = seen.find((s) => s.at >= k.at)?.t;
    if (at === undefined) continue;
    const drawnWay = heading(seen, at + 20, at + 120),
      way = heading(truth, at + 50, at + 150);
    if (way === undefined) continue;
    if (drawnWay !== undefined) turned.push(apart(way, drawnWay));
    offAim.push(apart(way, k.to));
  }
  const mean = (l: number[]) =>
    l.reduce((a, b) => a + b, 0) / Math.max(1, l.length);
  const one = (n: number) => Math.round(n * 10) / 10;
  return {
    kicks,
    goals,
    scored: one((100 * goals) / Math.max(1, kicks)),
    responseMs: one(response / Math.max(1, kicks)),
    gapMean: one(mean(gaps)),
    gapP95: one(gaps[Math.floor(gaps.length * 0.95)] ?? 0),
    gapMax: one(gaps.at(-1) ?? 0),
    turned: one(mean(turned)),
    offAim: one(mean(offAim)),
  };
}

/** Round trips of 0, 80 and 200 ms, with some jitter each way (ms). */
export const BALL_LINKS = [
  { name: "0 ms", oneWay: 0, jitter: 2 },
  { name: "80 ms", oneWay: 35, jitter: 10 },
  { name: "200 ms", oneWay: 85, jitter: 30 },
] as const;

if (process.argv[1]?.endsWith("plaza-ball-sim.ts")) {
  const shots = Number(process.env.SHOTS ?? 200),
    seconds = Number(process.env.SECONDS ?? 180),
    seed = Number(process.env.SEED ?? 7);
  for (const drill of ["shots", "play"] as const)
    for (const { name, ...link } of BALL_LINKS)
      console.log(
        drill,
        name,
        JSON.stringify(
          playBall({
            drill,
            ...link,
            seed,
            count: drill === "shots" ? shots : seconds,
          }),
        ),
      );
}
