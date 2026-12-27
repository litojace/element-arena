/**
 * Roaming the Plaza with the joystick over a modelled connection and a
 * modelled phone: where does the server's correction pull you?
 *
 * plaza-correction-sim.ts runs laps of the dash track at a steady 60
 * frames. This one walks the way a player does (a stick that wanders, walks
 * and stops, a dash now and then) and models what a phone does to the
 * browser's own clock: long frames, a scene frozen behind the Shop, a tab
 * left and come back to. The browser's side follows plaza-scene.ts's frame
 * loop step for step (catch-up, the stick as sent at most every 50 ms, the
 * stamped clock, whole steps on the server's grid, the eased correction).
 *
 *   npx tsx scripts/perf/plaza-roam-sim.ts
 *
 * Environment (all optional):
 *   SECONDS=120   ONE_WAY=50  JITTER=20   the link, ms each way
 *   SPIKE=0.01    SPIKE_MS=400            a packet held (a retransmit)
 *   FPS=60        HITCH_EVERY=0 HITCH_MS=0  a long frame every so many s
 *   FREEZE_EVERY=0 FREEZE_MS=0            the scene asleep (Shop open), s / ms
 *   SEED=7        DASH=0                  no dashes (one every 2.5 s otherwise)
 *   REST_MIN=250  REST_MAX=1450           standing between walks, ms
 *   WALK_MIN=400  WALK_MAX=2600 TURN=1.2  each walk, ms, and the stick's wander
 *   OPEN=1        stay on open ground (the pitch): nothing to run into
 *   DIAG=1        print each snapshot the browser disagreed with
 *   OLD_CLOCK=1   the step clock as before 8 Dec: it loses the time the
 *                 scene was asleep and what a frame ran past one second
 *   OLD_STICK=1   walk with the stick as sent, not as the server reads it
 *   BEFORE=1      the browser's whole frame loop as before 8 Dec; in a
 *                 checkout of that code it measures the "before"
 *   OLD_STEPS=1   the browser steps a frame at a time, not on the server's
 *                 grid (PLAZA_STEP_MS): an older browser with today's server
 *   OLD_FIRST=1   before your first stick is answered, follow the server's
 *                 spot even while that stick is on its way (as before 9 Dec)
 *
 * Measured 8 Dec 2026 (180 s, eight seeds, on open ground, rests of
 * 0.3-5 s): the largest pull against your walk was 35 px at 20 ± 10 ms each
 * way, 104 px at 50 ± 20 and 232 px at 120 ± 60 before, and none after
 * (docs/network-performance.md, section 23). Roaming the whole Plaza, trees
 * and benches and all, it was 107 to 532 px until the browser and the
 * server stepped you on one grid (PLAZA_STEP_MS), and none after: `apart`,
 * the two paths' distance at the same moment, reads 0 (section 25).
 */
import { PlazaWorld } from "../../apps/server/src/plaza.js";
import {
  PlazaPrediction,
  type PlazaVerdict,
} from "../../apps/client/src/plaza/plaza-predict.js";
import { PlazaStepClock } from "../../apps/client/src/plaza/plaza-step-clock.js";
import {
  PLAZA,
  PLAZA_PITCH,
  plazaBody,
  plazaCollide,
  plazaDash,
  plazaDashWay,
  plazaStep,
  plazaStick,
  PLAZA_STEP_MS,
  type PlazaState,
} from "../../packages/shared/src/plaza.js";

export interface RoamOptions {
  seconds?: number;
  oneWay?: number;
  jitter?: number;
  spike?: number;
  spikeMs?: number;
  fps?: number;
  hitchEvery?: number;
  hitchMs?: number;
  freezeEvery?: number;
  freezeMs?: number;
  seed?: number;
  dash?: boolean;
  /** How long the player stands between walks (ms). */
  restMin?: number;
  restMax?: number;
  /** The step clock as it was: time asleep and past 1 s a frame is lost. */
  oldClock?: boolean;
  /** Walk with the stick as sent (a rounded diagonal is longer than 1). */
  oldStick?: boolean;
  /** The browser's frame loop as it was before 8 Dec, whole: the old clock
   * and stick, the path remembered once a frame, and every snapshot
   * compared the moment it comes. Run in a checkout of that code, it is
   * the "before". */
  before?: boolean;
  /** How long each walk lasts (ms). */
  walkMin?: number;
  walkMax?: number;
  /** How fast the stick turns while you walk (rad/s, either way). */
  turn?: number;
  /** Stay on open ground (the middle of the pitch): each walk heads for a
   * spot in it, so nothing is run into. Without it you roam the whole
   * Plaza, trees, benches and walls included. */
  open?: boolean;
  /** Print each snapshot the browser disagreed with by 4 px or more. */
  diag?: boolean;
  /** The browser steps a frame at a time, as before it stepped on the
   * server's grid (PLAZA_STEP_MS): an older browser against today's server. */
  oldSteps?: boolean;
  /** Before your first stick of the visit is answered, the browser follows
   * the server's spot even while that stick is on its way, as it did before
   * 9 Dec (PlazaPrediction.awaitingFirst): the first walk or dash after
   * coming in was drawn back toward where you stood. */
  oldFirst?: boolean;
  /** When the player first walks off (ms; 500 unless given). */
  firstWalkAt?: number;
  /** Dash this long after each walk starts (ms), the first walk too; unset,
   * a dash every 2.5 s of walking, none in the first 2.5 s. */
  dashAfter?: number;
}
export interface RoamResult {
  frames: number;
  /** Frames the correction moved you over 2 px. */
  pulled: number;
  /** … of them against your walk, or while you stood still. */
  pulledBack: number;
  /** The largest eased pull in one frame, and in one run of frames (px). */
  maxPull: number;
  maxRun: number;
  /** The largest run against your walk or standing still (px). */
  maxBack: number;
  /** Jumps straight to the server (past PLAZA_PREDICT.snap), and the largest. */
  snaps: number;
  maxSnap: number;
  /** How far the browser and the server are apart once both stand still (px, the largest). */
  restGap: number;
  /** The furthest the browser's path was from the server's at the same
   * moment (px, unrounded, over every snapshot compared). */
  apart: number;
}

export function roam(o: RoamOptions = {}): RoamResult {
  const seconds = o.seconds ?? 120,
    oneWay = o.oneWay ?? 50,
    jitter = o.jitter ?? 20,
    spike = o.spike ?? 0,
    spikeMs = o.spikeMs ?? 400,
    fps = o.fps ?? 60,
    hitchEvery = o.hitchEvery ?? 0,
    hitchMs = o.hitchMs ?? 0,
    freezeEvery = o.freezeEvery ?? 0,
    freezeMs = o.freezeMs ?? 0,
    restMin = o.restMin ?? 250,
    restMax = o.restMax ?? 1450,
    walkMin = o.walkMin ?? 400,
    walkMax = o.walkMax ?? 2600,
    old = {
      clock: !!(o.oldClock || o.before),
      stick: !!(o.oldStick || o.before),
      loop: !!o.before,
      steps: !!(o.oldSteps || o.before),
    },
    turnMax = o.turn ?? 1.2;
  let seed = o.seed ?? 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  /** An ordered link (as over a WebSocket): never overtakes. */
  class Link<T> {
    private q: { at: number; v: T }[] = [];
    private last = 0;
    send(now: number, v: T) {
      const held = random() < spike ? spikeMs : 0;
      this.last = Math.max(this.last, now + oneWay + random() * jitter + held);
      this.q.push({ at: this.last, v });
    }
    peek() {
      return this.q[0]?.at;
    }
    take(now: number) {
      const out: T[] = [];
      while (this.q.length && this.q[0].at <= now) out.push(this.q.shift()!.v);
      return out;
    }
  }
  type Up = {
    kind: "input" | "dash" | "trip";
    dx: number;
    dy: number;
    s: number;
    t: number;
    /** A trip in the step that starts at `t` (plaza-scene.ts). */
    g?: boolean;
  };

  type Snapshot = PlazaState & { exact: { x: number; y: number } };

  const T0 = Date.parse("2026-11-02T21:16:00.000Z");
  let clock = 0;
  const world = new PlazaWorld(
    () => 0.5,
    () => T0 + clock,
  );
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
  const sb = world.bodyOf("me")!;
  // Open ground: the middle of the pitch, a dash and more clear of its
  // goals, edge and floodlights (a walk can overshoot its spot by a dash).
  const OPEN = {
    x0: PLAZA_PITCH.x0 + 150,
    x1: PLAZA_PITCH.x1 - 150,
    y0: PLAZA_PITCH.y0 + 130,
    y1: PLAZA_PITCH.y1 - 130,
  };
  if (o.open) {
    sb.x = (OPEN.x0 + OPEN.x1) / 2;
    sb.y = (OPEN.y0 + OPEN.y1) / 2;
    // The pitch bots would only chase the ball around you.
    const c = (
      world as unknown as {
        copies: Map<number, { pitch: { match: { bots: unknown[] } } }>;
      }
    ).copies.get(1);
    if (c) c.pitch.match.bots = [];
  }
  const P = plazaBody(sb.x, sb.y);
  const up = new Link<Up>(),
    down = new Link<Snapshot>(),
    predict = new PlazaPrediction(),
    steps = new PlazaStepClock();
  // The browser's clocks start at an arbitrary moment, like performance.now().
  const origin = 5000;
  /** plaza-scene.ts: `last`, and the old clock (ms of steps run). */
  let last = origin,
    oldClock = 0,
    acked = false;
  /** plaza-scene.ts: `srv`, the server's latest spot for you. */
  let srv: { x: number; y: number } | null = null;
  const stepClock = () => (old.clock ? oldClock : steps.now);
  let sent = { x: 0, y: 0 },
    sentAt = 0;
  // The player: walks a while with a stick that wanders, then stands.
  let walking = false,
    until = o.firstWalkAt ?? 500,
    walkFrom = 0,
    dashed = false,
    angle = 0,
    turn = 0,
    dashAt = 0;
  let nextStep = 0,
    ticks = 0;
  const r: RoamResult = {
    frames: 0,
    pulled: 0,
    pulledBack: 0,
    maxPull: 0,
    maxRun: 0,
    maxBack: 0,
    snaps: 0,
    maxSnap: 0,
    restGap: 0,
    apart: 0,
  };
  let run = 0,
    back = 0,
    stoodFor = 0;
  const serverTo = (t: number) => {
    for (;;) {
      const next = Math.min(nextStep, up.peek() ?? Infinity);
      if (next > t) break;
      clock = next;
      if (next === up.peek()) {
        for (const m of up.take(next)) {
          const timing = { s: m.s, t: m.t };
          if (m.kind === "input") world.input("me", m.dx, m.dy, timing);
          else if (m.kind === "trip") world.trip("me", m.dx, timing, m.g);
          else world.dash("me", m.dx, m.dy, timing);
        }
        continue;
      }
      world.step(1 / PLAZA.tick, T0 + nextStep);
      if (++ticks % 2 === 0) {
        // With the server's body to the last decimal (a snapshot rounds
        // it to whole px), to measure how far apart the two really are.
        const b = world.bodyOf("me")!;
        down.send(nextStep, {
          ...world.view("me")!.state,
          exact: { x: b.x, y: b.y },
        });
      }
      nextStep += 1000 / PLAZA.tick;
    }
    clock = t;
  };
  const stamp = () => {
    const t = old.steps ? Math.round(stepClock()) : steps.core;
    return { s: predict.send(t), t };
  };
  /** The browser's clock at the last frame (performance.now()). */
  const now0 = () => last;
  let nextHitch = hitchEvery * 1000,
    nextFreeze = freezeEvery * 1000;
  let t = 0;
  while (t < seconds * 1000) {
    // The frame's length: steady, or a long one now and then.
    let frame = 1000 / fps;
    if (hitchEvery && t >= nextHitch) {
      frame = hitchMs;
      nextHitch += hitchEvery * 1000;
    }
    // Asleep behind the Shop: once you have stood still for 0.3 s
    // (plaza-scene.ts freezes then: any dash is over), no frames for a
    // while, and `last` starts afresh.
    if (
      freezeEvery &&
      t >= nextFreeze &&
      !sent.x &&
      !sent.y &&
      !walking &&
      now0() - sentAt > 300
    ) {
      nextFreeze += freezeEvery * 1000;
      t += freezeMs;
      serverTo(t);
      // Snapshots that came while asleep are handled as they arrive.
      for (const s of down.take(t)) onState(s);
      last = origin + t; // wake(): last = performance.now()
      until = Math.max(until, t); // walk off at once
    }
    t += frame;
    serverTo(t);
    for (const s of down.take(t)) onState(s);
    const now = origin + t;
    // --- plaza-scene.ts step() ---
    const moveDt = Math.max(0, Math.min(1, (now - last) / 1000));
    last = now;
    // OLD_CLOCK=1 on the grid: the clock counts only the steps run.
    if ((old.steps || !old.clock) && steps.frame(now, moveDt) && !old.clock)
      predict.record(old.steps ? steps.now : steps.core, P.x, P.y);
    const ox0 = P.x,
      oy0 = P.y;
    let tripAt: number | undefined;
    const runSteps = (span: number) => {
      // OLD_STICK=1: the stick as sent, not as the server reads it.
      const stick = old.stick ? sent : plazaStick(sent.x, sent.y);
      if (!old.steps) {
        // Whole steps on the grid the server steps you on (PLAZA_STEP_MS).
        const until = steps.now + span * 1000;
        while (steps.due(until)) {
          const at = steps.core,
            tripped = plazaStep(P, stick, PLAZA_STEP_MS / 1000).tripped;
          steps.stepped();
          predict.record(steps.core, P.x, P.y);
          // Your own trip, reported with the step it happened in.
          if (tripped)
            up.send(t, {
              kind: "trip",
              dx: P.stun,
              dy: 0,
              s: predict.send(at),
              t: at,
              g: true,
            });
        }
        steps.ran(span);
        return;
      }
      for (let left = span, h = 0; left > 1e-6; left -= h) {
        h = Math.min(0.05, left, !old.loop && P.dash > 1e-6 ? P.dash : 1);
        if (plazaStep(P, stick, h).tripped)
          tripAt =
            stepClock() +
            (span - left + h - (PLAZA.stunSeconds - P.stun)) * 1000;
        if (!old.loop)
          predict.record(stepClock() + (span - left + h) * 1000, P.x, P.y);
      }
      oldClock += span * 1000;
      steps.ran(span);
    };
    const catchUp = Math.max(0, moveDt - 0.05);
    runSteps(catchUp);
    // The stick: where the player's thumb is now.
    if (t >= until) {
      walking = !walking;
      until =
        t +
        (walking
          ? walkMin + random() * (walkMax - walkMin)
          : restMin + random() * (restMax - restMin));
      if (walking) {
        walkFrom = t;
        dashed = false;
        angle = random() * Math.PI * 2;
        turn = (random() - 0.5) * 2 * turnMax;
        if (o.open) {
          // Toward a spot on the open ground, and no further than it.
          const gx = OPEN.x0 + random() * (OPEN.x1 - OPEN.x0),
            gy = OPEN.y0 + random() * (OPEN.y1 - OPEN.y0),
            d = Math.hypot(gx - P.x, gy - P.y);
          angle = Math.atan2(gy - P.y, gx - P.x);
          turn *= 0.25;
          until = Math.min(until, t + (d / PLAZA.speed) * 1000);
        }
      }
    }
    let dir = { x: 0, y: 0 };
    if (walking) {
      angle += turn * (frame / 1000);
      dir = { x: Math.cos(angle), y: Math.sin(angle) };
    }
    // The way the dash goes, as sent (plaza-scene.ts, dash).
    const way = old.steps ? undefined : plazaDashWay(P);
    if (
      o.dash !== false &&
      walking &&
      (o.dashAfter === undefined
        ? t - dashAt >= 2500
        : !dashed && t - walkFrom >= o.dashAfter) &&
      plazaDash(P, way && plazaStick(way.x, way.y))
    ) {
      dashAt = t;
      dashed = true;
      const st = stamp();
      up.send(t, {
        kind: "dash",
        dx: way?.x ?? Math.round(P.dashX * 1000) / 1000,
        dy: way?.y ?? Math.round(P.dashY * 1000) / 1000,
        ...st,
      });
    }
    {
      const x = Math.round(dir.x * 100) / 100,
        y = Math.round(dir.y * 100) / 100,
        changed = x !== sent.x || y !== sent.y;
      if (
        (changed && now - sentAt >= 50) ||
        ((x || y) && now - sentAt >= 1000)
      ) {
        up.send(t, { kind: "input", dx: x, dy: y, ...stamp() });
        sent = { x, y };
        sentAt = now;
      }
    }
    runSteps(moveDt - catchUp);
    if (tripAt !== undefined) {
      // The browser's own trip, reported at its moment (plaza-scene.ts).
      const at = Math.round(tripAt);
      up.send(t, {
        kind: "trip",
        dx: PLAZA.stunSeconds,
        dy: 0,
        s: predict.send(at),
        t: at,
      });
    }
    const wx = P.x - ox0,
      wy = P.y - oy0;
    let pull = 0,
      against = false;
    if (acked && !old.loop) snapTo(predict.caughtUp(P));
    if (acked) {
      const bx = P.x,
        by = P.y,
        c = predict.ease(moveDt);
      // Only when there is something to ease: between two things that
      // overlap, plazaCollide moves a body again each time it is asked, and
      // the server asks once a step.
      if (old.steps || c.x || c.y) {
        P.x += c.x;
        P.y += c.y;
        plazaCollide(P);
        predict.shift(P.x - bx, P.y - by);
      }
      const cx = P.x - bx,
        cy = P.y - by;
      pull = Math.hypot(cx, cy);
      const w = Math.hypot(wx, wy);
      // Against your walk, or any pull while you stand still.
      against = w < 0.01 ? pull > 0 : cx * wx + cy * wy < 0;
    } else if (srv && (o.oldFirst || !predict.awaitingFirst(steps.core))) {
      // Before your first stick is answered (plaza-scene.ts): to the
      // server's spot, but not while that stick is on its way.
      const bx = P.x,
        by = P.y,
        err = Math.hypot(srv.x - P.x, srv.y - P.y),
        moving = Math.hypot(dir.x, dir.y) > 0.05 || P.dash > 0;
      if (err > 160 || (!moving && err < 0.05)) {
        P.x = srv.x;
        P.y = srv.y;
      } else if (moving ? err > 100 : err > 0) {
        const k = 1 - Math.exp(-moveDt / (moving ? 0.8 : 0.15));
        P.x += (srv.x - P.x) * k;
        P.y += (srv.y - P.y) * k;
      }
      const cx = P.x - bx,
        cy = P.y - by;
      pull = Math.hypot(cx, cy);
      const w = Math.hypot(wx, wy);
      against = w < 0.01 ? pull > 0 : cx * wx + cy * wy < 0;
    }
    predict.record(old.steps ? stepClock() : steps.core, P.x, P.y);
    // --- measures ---
    r.frames++;
    if (pull > 0.01) {
      run += pull;
      if (against) back += pull;
    } else {
      r.maxRun = Math.max(r.maxRun, run);
      r.maxBack = Math.max(r.maxBack, back);
      run = back = 0;
    }
    if (pull > 2) {
      r.pulled++;
      if (against) r.pulledBack++;
    }
    r.maxPull = Math.max(r.maxPull, pull);
    // Both at rest for half a second: how far apart did the walk leave them?
    const b = world.bodyOf("me")!;
    if (!sent.x && !sent.y && P.speed < 1 && b.speed < 1) {
      stoodFor += frame;
      if (stoodFor > 700)
        r.restGap = Math.max(r.restGap, Math.hypot(b.x - P.x, b.y - P.y));
    } else stoodFor = 0;
  }
  r.maxRun = Math.max(r.maxRun, run);
  r.maxBack = Math.max(r.maxBack, back);
  for (const k of [
    "maxPull",
    "maxRun",
    "maxBack",
    "maxSnap",
    "restGap",
  ] as const)
    r[k] = Math.round(r[k] * 10) / 10;
  r.apart = Math.round(r.apart * 1e6) / 1e6;
  return r;

  function onState(s: Snapshot) {
    const w = s.walkers.find((w) => w[0] === s.me)!;
    srv = { x: w[1], y: w[2] };
    if (!s.ack) return;
    acked = true;
    const res = predict.server(srv, s.ack, P);
    // The two paths at the snapshot's moment, unrounded.
    const was = predict.sentAt(s.ack[0]),
      then = was === undefined ? undefined : predict.at(was + s.ack[1]);
    if (then && !res.stale)
      r.apart = Math.max(
        r.apart,
        Math.hypot(s.exact.x - then.x, s.exact.y - then.y),
      );
    if (o.diag && res.err >= 4)
      console.log(
        `t=${Math.round(t)} off ${res.err.toFixed(1)} px (${res.dx.toFixed(1)}, ${res.dy.toFixed(1)}) ack ${s.ack} stick (${sent.x}, ${sent.y}) dash ${P.dash.toFixed(2)} speed ${P.speed.toFixed(0)} you (${P.x.toFixed(0)}, ${P.y.toFixed(0)}) server (${srv.x}, ${srv.y})`,
      );
    snapTo({ ...res, x: srv.x, y: srv.y });
  }
  function snapTo(res: PlazaVerdict | undefined) {
    if (!res?.snap) return;
    r.snaps++;
    r.maxSnap = Math.max(r.maxSnap, Math.hypot(res.x - P.x, res.y - P.y));
    predict.shift(res.x - P.x, res.y - P.y);
    P.x = res.x;
    P.y = res.y;
  }
}

if (process.argv[1]?.endsWith("plaza-roam-sim.ts")) {
  const n = (k: string, d: number) => Number(process.env[k] ?? d);
  const options: RoamOptions = {
    seconds: n("SECONDS", 120),
    oneWay: n("ONE_WAY", 50),
    jitter: n("JITTER", 20),
    spike: n("SPIKE", 0),
    spikeMs: n("SPIKE_MS", 400),
    fps: n("FPS", 60),
    hitchEvery: n("HITCH_EVERY", 0),
    hitchMs: n("HITCH_MS", 0),
    freezeEvery: n("FREEZE_EVERY", 0),
    freezeMs: n("FREEZE_MS", 0),
    seed: n("SEED", 7),
    restMin: n("REST_MIN", 250),
    restMax: n("REST_MAX", 1450),
    dash: process.env.DASH !== "0",
    oldClock: !!process.env.OLD_CLOCK,
    oldStick: !!process.env.OLD_STICK,
    before: !!process.env.BEFORE,
    walkMin: n("WALK_MIN", 400),
    walkMax: n("WALK_MAX", 2600),
    turn: n("TURN", 1.2),
    open: !!process.env.OPEN,
    diag: !!process.env.DIAG,
    oldSteps: !!process.env.OLD_STEPS,
    oldFirst: !!process.env.OLD_FIRST,
    firstWalkAt: process.env.FIRST_WALK_AT
      ? n("FIRST_WALK_AT", 500)
      : undefined,
    dashAfter: process.env.DASH_AFTER ? n("DASH_AFTER", 0) : undefined,
  };
  console.log(JSON.stringify({ ...options, ...roam(options) }));
}
