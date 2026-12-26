/**
 * Playing Orb Ball over a modelled connection: how true is the ball you see?
 *
 * The real PlazaWorld on one side, and on the other the browser's side of
 * plaza-scene.ts's frame loop (its stamped clock, whole steps on the server's
 * grid, the eased correction of your walk) with one of the browser's balls
 * (`BallClient`): today's, or an older app's kept as it shipped. A seeded
 * player who sees only what is drawn walks behind the ball and shoots at the
 * right goal with a person's hand: an aim a few degrees off, a run-up a few
 * px to one side. With the bots in they shoot at either goal, mostly the one
 * they are nearer to when they reach the ball.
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
  inPitch,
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
import { PitchWatch, type PitchCrowd } from "./pitch-crowd.js";
import { newBallClient, oldBallClient } from "./plaza-ball-clients.js";

/** The browser's ball, as the frame loop drives it. */
export interface BallClient {
  /** The ball rules it tells the server it knows, if any. */
  readonly rules?: number;
  /** A snapshot came: `lagMs` behind the browser's own timeline, `steps`. */
  state(
    s: PlazaState,
    lagMs: number,
    now: number,
    steps: { core: number; now: number },
  ): void;
  /** A whole step ended at `core`. */
  walked?(core: number, body: PlazaBody, stick: { x: number; y: number }): void;
  /** The walk was corrected. */
  shift?(dx: number, dy: number): void;
  /** Shoot instead of dashing, if it can: `tell` sends the way and returns
   * the input's number. */
  kick?(
    core: number,
    body: PlazaBody,
    stick: { x: number; y: number },
    tell: (way: { x: number; y: number }) => number,
  ): boolean;
  /** One frame has stepped you (`me`, as drawn) by `dt` seconds, `rest` of
   * them past the last whole step. */
  frame(me: PlazaBody, dt: number, now: number, rest: number): void;
  /** Where the ball is drawn. */
  drawn(): { x: number; y: number; z: number };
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
  /** … or off by exactly this, one way or the other (degrees). */
  aimError?: number;
  /** Bad news: this share of the server's snapshots never comes (0 to 1),
   * and every so many of them one is held up this long (ms). */
  lost?: number;
  held?: { every: number; ms: number };
  sideOff?: number;
  /** The person's game (`play`): shoot or boot it at once; take care, walk
   * it into the open and shoot only from near; or only keep the ball. */
  style?: "shoots" | "careful" | "keeps";
  /** Who is at the pitch (`play`): 0, you stand beside it and watch; 1, you
   * play (the default); 2, and so does a friend, on a link of their own. */
  people?: 0 | 1 | 2;
}
export interface BallResult extends PitchCrowd {
  kicks: number;
  goals: number;
  /** Share of kicks that went in (%). */
  scored: number;
  responseMs: number;
  gapMean: number;
  gapP95: number;
  gapMax: number;
  /** Goals a minute, yours at either end and the bots' (`play`). */
  perMinute: [number, number];
  /** How far the drawn kick's heading is from the server's (degrees, mean). */
  turned: number;
  /** … and the server's from where you aimed (degrees, mean; `shots`). */
  offAim: number;
  /** Each kick: how far off the goal, and whether it went in. */
  taken: { far: number; in: boolean }[];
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
  copies: Map<
    number,
    {
      pitch: {
        match: { ball: PlazaBall; bots: unknown[] };
        score: [number, number];
      };
    }
  >;
  visitors: Map<string, { lead: number | null }>;
}

const T0 = Date.parse("2026-11-02T21:16:00.000Z");
/** The goals: the first is shot at with nobody else there. */
const GOAL = {
    x: PLAZA_PITCH.x1,
    y: (PLAZA_PITCH.gy0 + PLAZA_PITCH.gy1) / 2,
    behind: 20,
  },
  FAR_GOAL = { x: PLAZA_PITCH.x0, y: GOAL.y, behind: -20 },
  MID_X = (GOAL.x + FAR_GOAL.x) / 2;

/** A second person: runs at the ball and shoots at the nearer goal, give or
 * take a person's hand. */
function joinFriend(world: PlazaWorld, random: () => number) {
  const profile = { title: null, titleColor: null, level: null, skin: null };
  world.join(
    "friend",
    "acc-friend",
    { ...profile, name: "Friend", character: "voltkit" },
    T0,
    2,
  );
  Object.assign(world.bodyOf("friend")!, {
    x: PLAZA_PITCH.x1 - 150,
    y: PLAZA_PITCH.y0 + 60 + random() * 300,
  });
}
function friendPlays(
  world: PlazaWorld,
  ball: PlazaBall,
  t: number,
  random: () => number,
) {
  const me = world.bodyOf("friend")!,
    x = ball.x - me.x,
    y = ball.y - me.y,
    d = Math.hypot(x, y) || 1;
  world.input("friend", d < 30 ? 0 : x / d, d < 30 ? 0 : y / d);
  // They look at it, and shoot, about once a second.
  if (d > 60 || t % 1000 > 1000 / PLAZA.tick) return;
  const goal = ball.x > MID_X ? GOAL : FAR_GOAL,
    a =
      Math.atan2(goal.y - ball.y, goal.x + goal.behind - ball.x) +
      (random() - 0.5) * 0.5;
  world.kick("friend", Math.cos(a), Math.sin(a));
}

export function playBall(o: BallOptions): BallResult {
  const oneWay = o.oneWay ?? 40,
    jitter = o.jitter ?? 10,
    frame = 1000 / (o.fps ?? 60),
    count = o.count ?? (o.drill === "shots" ? 100 : 120),
    ballClient = (o.client ?? oldBallClient)();
  const stream = (seed: number) => () =>
      (seed = (seed * 16807) % 2147483647) / 2147483647,
    random = stream((o.seed ?? 7) * 7919 + 13),
    // The Plaza's own dice (its townsfolk's day and how each match starts,
    // drawShots), apart from the player's shots and the link. A townsperson
    // more or less gives other matches at the same seed, by the same odds:
    // compare such a change over many seeds.
    plazaRandom = stream((o.seed ?? 7) * 104_729 + 17);
  const normal = () =>
    Math.sqrt(-2 * Math.log(random() || 1e-9)) *
    Math.cos(2 * Math.PI * random());

  let clock = 0;
  const world = new PlazaWorld(plazaRandom, () => T0 + clock);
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
    ballClient.rules,
  );
  const inside = world as unknown as WorldInside,
    pitch = inside.copies.get(1)!.pitch,
    match = pitch.match;
  if (o.drill === "shots") match.bots = [];
  const body = world.bodyOf("me")!;
  const watches = o.people === 0;
  body.x = PLAZA_PITCH.x0 + (watches ? -45 : 150);
  body.y = GOAL.y;
  if (o.people === 2) joinFriend(world, random);

  /** The server's ball at each of its ticks, on its own clock (ms). */
  const truth: { t: number; x: number; y: number; lock: number }[] = [];
  let goals = 0;
  const taken: BallResult["taken"] = [];
  const up = new Link<() => void>(() => oneWay + random() * jitter),
    down = new Link<PlazaState>(() => {
      const late = o.held && ++sentDown % o.held.every === 0 ? o.held.ms : 0;
      return oneWay + random() * jitter + late;
    });
  let sentDown = 0;
  /** An empty goal counts at the end they shot at; any, with the bots in. */
  const meant = () => o.drill === "play" || match.ball.x > GOAL.x;
  const watch = new PitchWatch();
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
      if (o.people === 2) friendPlays(world, match.ball, nextTick, random);
      for (const e of world.step(1 / PLAZA.tick, T0 + nextTick))
        if (e.type === "goal" && e.key === "me" && meant()) {
          goals++;
          if (taken.length && t < kickedAt + 2000) taken.at(-1)!.in = true;
        }
      if (match.ball.lock > 0) watch.lost();
      else
        watch.tick(
          1000 / PLAZA.tick,
          match.ball,
          (match.bots as { body: PlazaBody }[]).map((b) => b.body),
          world.bodyOf("me")!,
        );
      truth.push({
        t: nextTick,
        x: match.ball.x,
        y: match.ball.y,
        lock: match.ball.lock,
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
    if (!s.ack) return ballClient.state(s, lag, clock, steps);
    acked = true;
    const v = predict.server({ x: w[1], y: w[2] }, s.ack, C);
    if (v.snap) [C.x, C.y] = [v.x, v.y];
    ballClient.state(s, lag, clock, steps);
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
    aimY: GOAL.y + (random() - 0.5) * 0.6 * (PLAZA_PITCH.gy1 - PLAZA_PITCH.gy0),
    off:
      ((o.aimError === undefined
        ? normal() * (o.aimOff ?? 5)
        : o.aimError * (random() < 0.5 ? -1 : 1)) *
        Math.PI) /
      180,
  });
  const putDown = () => {
    Object.assign(match.ball, plazaBallStart(), {
      x: GOAL.x - 170 - random() * 230,
      y: PLAZA_PITCH.y0 + 110 + random() * 280,
    });
  };
  if (o.drill === "shots") putDown();
  /** The stick toward somewhere this far off, easing in at the end. */
  const toward = (x: number, y: number) => {
    const d = Math.hypot(x, y),
      k = d < 6 ? 0 : Math.min(1, d / 14) / d;
    return { x: x * k, y: y * k };
  };
  /** … walking round a bot that stands in the way, as anybody does. */
  const round = (x: number, y: number) => {
    const go = toward(x, y),
      d = Math.hypot(x, y) || 1;
    for (const { body: o } of match.bots as { body: PlazaBody }[]) {
      const ox = o.x - P.x,
        oy = o.y - P.y,
        along = (ox * x + oy * y) / d,
        across = (ox * y - oy * x) / d;
      if (along < 0 || along > Math.min(d, 75) || Math.abs(across) > 50)
        continue;
      const s = across > 0 ? 1 : -1;
      return toward(-y * s + x * 0.35, x * s + y * 0.35);
    }
    return go;
  };
  /** Keeping the ball: the way they go (rad), and when they look again. */
  let keepWay = 0,
    turnAt = 0;
  /** Since when you have been at the ball (ms). */
  let nearSince = Infinity,
    /** … and the goal they go for: the nearer, three times in four. */
    goal = GOAL;
  /** The stick, and whether to dash, from what is drawn. */
  const decide = (t: number) => {
    const still = { x: 0, y: 0, dash: false };
    if (t < waitTo) return still;
    // (Somebody looking on has walked there: the server knows their clock.)
    if (watches) return t < waitTo + 100 ? { ...still, x: -1 } : still;
    // On the way in: a person holds the stick through the ball.
    if (run && t < run.until) return { ...run.stick, dash: false };
    run = null;
    const b = ballClient.drawn();
    plan ??= newPlan();
    if (o.drill === "play" && ballClient.kick) {
      // With a dribble and a KICK nobody lines up behind the ball: run at
      // it, take it toward the goal, and shoot where nobody stands.
      const foes = match.bots as { body: PlazaBody }[],
        d = Math.hypot(b.x - P.x, b.y - P.y),
        far = Math.hypot(goal.x - b.x, goal.y - b.y),
        // (To where it is rolling, not where it was.)
        v = match.ball,
        lead = Math.min(0.4, d / 400);
      if (d > 80)
        return {
          ...round(b.x + v.vx * lead - P.x, b.y + v.vy * lead - P.y),
          dash: false,
        };
      /** How much room (px) the ball has that way, to the goal's distance. */
      const room = (a: number) =>
        Math.min(
          60,
          ...foes.map((k) => {
            const x = k.body.x - b.x,
              y = k.body.y - b.y,
              on = x * Math.cos(a) + y * Math.sin(a);
            return on < -10 || on > far
              ? 60
              : Math.abs(y * Math.cos(a) - x * Math.sin(a));
          }),
        );
      const best = (ways: number[]) =>
        ways.reduce((p, q) => (room(q) > room(p) + 4 ? q : p));
      const shot = best(
        [0, -44, 44].map((y) =>
          Math.atan2(goal.y + y - b.y, goal.x + goal.behind - b.x),
        ),
      );
      if (o.style === "keeps" || o.style === "careful") {
        const careful = o.style === "careful";
        if (
          careful &&
          far < 290 &&
          t - nearSince > 200 &&
          room(shot) > (far < 170 ? 14 : 24)
        ) {
          const a = shot + plan.off;
          return { x: Math.cos(a), y: Math.sin(a), dash: true };
        }
        // Away from whoever is near, where there is room (and nearer the
        // goal, if they mean to shoot).
        const free = (a: number) => {
          const x = b.x + Math.cos(a) * 110,
            y = b.y + Math.sin(a) * 110;
          if (!inPitch(x, y, -50)) return -1e3;
          return (
            Math.min(
              careful ? 130 : 300,
              ...foes.map((k) => Math.hypot(k.body.x - x, k.body.y - y)),
            ) - (careful ? Math.hypot(goal.x - x, goal.y - y) * 0.5 : 0)
          );
        };
        // A person looks up a few times a second, no more.
        if (t >= turnAt) {
          turnAt = t + 180;
          for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8;
            if (free(a) > free(keepWay) + 12) keepWay = a;
          }
        }
        const a = keepWay + plan.off;
        return { x: Math.cos(a), y: Math.sin(a), dash: false };
      }
      const pressed = foes.some(
        (k) => Math.hypot(k.body.x - b.x, k.body.y - b.y) < 70,
      );
      const open = room(shot) > 40,
        /** No gap to shoot through: take it, or boot it, round them. */
        way = open ? shot : best([0, 0.5, -0.5, 1, -1, 1.4, -1.4]),
        a = way + plan.off,
        ready = t - nearSince > (pressed ? 100 : 200);
      return {
        x: Math.cos(a),
        y: Math.sin(a),
        dash: ready && (open ? far < 330 : pressed && far > 330),
      };
    }
    const to = Math.atan2(plan.aimY - b.y, GOAL.x + 20 - b.x),
      dx = b.x - P.x,
      dy = b.y - P.y,
      /** Along and across the line you mean to shoot down. */
      along = dx * Math.cos(to) + dy * Math.sin(to),
      across = -dx * Math.sin(to) + dy * Math.cos(to);
    // Lined up behind it (the run-up's own few px off): run at it and dash.
    if (along > 30 && Math.abs(across - plan.side) < 12) {
      const a = to + plan.off,
        stick = { x: Math.cos(a), y: Math.sin(a) };
      if (along >= (ballClient.kick ? 80 : 95))
        return { ...stick, dash: false };
      run = { stick, to, until: t + 350 };
      return { ...stick, dash: true };
    }
    // Round it first, clear of it, to the spot behind.
    const bx = b.x - Math.cos(to) * 90 + Math.sin(to) * plan.side,
      by = b.y - Math.sin(to) * 90 - Math.cos(to) * plan.side;
    if (along < 30 && Math.abs(across) < 62) {
      const s = across > 0 ? -1 : 1;
      return {
        ...toward(
          -Math.cos(to) * 40 - Math.sin(to) * s * 70,
          -Math.sin(to) * 40 + Math.cos(to) * s * 70,
        ),
        dash: false,
      };
    }
    return { ...toward(bx - P.x, by - P.y), dash: false };
  };

  let news = 0;
  /** By count, not by chance: the same shots with it and without. */
  const isLost = () =>
    !!o.lost && Math.floor(++news * o.lost) > Math.floor((news - 1) * o.lost);

  const seen: { t: number; at: number; x: number; y: number; kick: number }[] =
      [],
    /** Each kick: when (browser ms) and the way it was aimed (rad). */
    aimed: { at: number; to: number }[] = [];
  /** The waits from a touch to the ball moving: their sum (ms), how many. */
  let response = 0,
    touches = 0,
    waiting: { t: number; x: number; y: number } | null = null,
    near = false;
  let t = 0,
    last = 0;
  const over = () =>
    o.drill === "shots" ? kicks >= count && t > waitTo : t > count * 1000;
  while (!over() && t < 3_600_000) {
    t += frame;
    serverTo(t);
    for (const s of down.take(t)) if (!isLost()) onState(s);
    const dt = (t - last) / 1000;
    last = t;
    steps.frame(t, dt);
    const want = decide(t);
    const shot =
      want.dash && ballClient.kick
        ? ballClient.kick(steps.core, C, want, (way) => {
            const at = stamp();
            up.send(t, () => void world.kick("me", way.x, way.y, at));
            return at.s;
          })
        : false;
    if (shot) {
      run = { ...run!, until: t + 350 };
    } else if (want.dash && !ballClient.kick) {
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
      ballClient.walked?.(steps.core, C, stick);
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
        ballClient.shift?.(C.x - bx, C.y - by);
      }
    }
    Object.assign(P, C);
    if (steps.rest > 0) plazaStep(P, stick, steps.rest);
    const before = ballClient.drawn();
    ballClient.frame(P, dt, t, steps.rest);
    const b = ballClient.drawn();

    if (Math.hypot(b.x - P.x, b.y - P.y) > 80) nearSince = Infinity;
    else if (nearSince === Infinity) {
      nearSince = t;
      if (o.drill === "play")
        goal = b.x > MID_X === random() < 0.75 ? GOAL : FAR_GOAL;
    }
    // --- measures ---
    const reach = PLAZA.radius + 22 + 1.5,
      touching = Math.hypot(before.x - P.x, before.y - P.y) < reach || !!shot;
    if (touching && !near && !waiting) waiting = { t: t - frame, ...before };
    near = touching;
    if (waiting && Math.hypot(b.x - waiting.x, b.y - waiting.y) > 2) {
      response += t - waiting.t;
      touches++;
      waiting = null;
      const counts = o.drill === "shots" || !ballClient.kick || shot;
      if (counts && t - kickedAt > 1000 && t > waitTo) {
        kicks++;
        kickedAt = t;
        taken.push({ far: Math.hypot(goal.x - b.x, goal.y - b.y), in: false });
        aimed.push({ at: t, to: run?.to ?? Math.atan2(want.y, want.x) });
        if (o.drill === "shots") {
          // The shot is away: watch it, then put the ball down again.
          plan = null;
          waitTo = Infinity;
        } else plan = null;
      }
    }
    // (Or the walk round it ended against a mast: another ball.)
    const stuck = t > waitTo + 15_000;
    if (stuck) plan = null;
    if (
      o.drill === "shots" &&
      (stuck || (waitTo === Infinity && t - kickedAt > 1800))
    ) {
      putDown();
      waiting = null;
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
  const one = (n: number) => Math.round(n * 10) / 10,
    hundredth = (n: number) => Math.round(n * 100) / 100;
  return {
    kicks,
    goals,
    scored: one((100 * goals) / Math.max(1, kicks)),
    responseMs: one(response / Math.max(1, touches)),
    gapMean: one(mean(gaps)),
    gapP95: one(gaps[Math.floor(gaps.length * 0.95)] ?? 0),
    gapMax: one(gaps.at(-1) ?? 0),
    perMinute: [
      hundredth(goals / (t / 60_000)),
      hundredth((pitch.score[0] + pitch.score[1] - goals) / (t / 60_000)),
    ],
    turned: one(mean(turned)),
    offAim: one(mean(offAim)),
    ...watch.result(),
    taken,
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
  for (const [who, client] of [
    ["1.1 app", oldBallClient],
    ["now", newBallClient],
  ] as const)
    for (const drill of ["shots", "play"] as const)
      for (const { name, ...link } of BALL_LINKS)
        console.log(
          who.padEnd(8),
          drill.padEnd(6),
          name.padEnd(7),
          JSON.stringify(
            playBall({
              drill,
              client,
              ...link,
              seed,
              count: drill === "shots" ? shots : seconds,
            }),
          ),
        );
}
