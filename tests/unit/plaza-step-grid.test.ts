import { describe, expect, it } from "vitest";
import { PLAZA_INPUT, PlazaWorld } from "../../apps/server/src/plaza";
import {
  PLAZA,
  PLAZA_HURDLES,
  PLAZA_LAMPS,
  PLAZA_LAP_START,
  PLAZA_PITCH,
  PLAZA_STEP_MS,
  plazaBody,
  plazaCollide,
  plazaDash,
  plazaDashWay,
  plazaStep,
  plazaStick,
  trackPoint,
  type PlazaBody,
} from "../../packages/shared/src/plaza";

/*
 * One grid of steps for the browser and the server (PLAZA_STEP_MS). The
 * Plaza's pull back near scenery (owner, 8 Dec: "thỉnh thoảng bị giật
 * lại"): the browser stepped you a frame at a time and the server a tick at
 * a time, each cut where an input fell, and plazaCollide slides a body
 * along a tree at a speed that depends on the step. Now both run whole
 * steps of 10 ms at the same moments of your own clock.
 */
const T0 = Date.parse("2026-11-02T21:16:00.000Z");
const profile = {
  name: "Me",
  title: null,
  titleColor: null,
  level: null,
  character: "voltkit",
  skin: null,
};
const TICK = 1000 / PLAZA.tick,
  Q = PLAZA_STEP_MS;
type Stick = { x: number; y: number };
/** What the browser does at `t` (ms on its clock, on the grid). */
type Act =
  | { t: number; stick: Stick; late?: number }
  | { t: number; dash: true; late?: number };

/**
 * A browser on the grid from its ms 1000 to `end` and the real PlazaWorld,
 * which hears each input `late` ms after its stamp (60 unless the act says
 * otherwise). `frame` steps the browser as it did before, a frame of that
 * many ms at a time, with the same stamps.
 */
function play(
  start: Stick,
  acts: Act[],
  end: number,
  o: {
    late?: number;
    frame?: number;
    trips?: "step" | "moment";
    /** Run the server this far (ms; a second and a half past `end`). */
    until?: number;
  } = {},
) {
  let real = 0;
  const world = new PlazaWorld(
    () => 0.5,
    () => T0 + real,
  );
  world.join("me", "acc", profile, T0);
  Object.assign(world.bodyOf("me")!, start);
  const C = plazaBody(start.x, start.y);
  const inbox: { at: number; go: () => void }[] = [];
  let s = 0,
    lastAt = 0;
  // In order, as over a WebSocket: one held up holds those after it.
  const post = (t: number, late: number, go: (timing: object) => void) => {
    const timing = { s: ++s, t };
    lastAt = Math.max(lastAt, t + late);
    inbox.push({ at: lastAt, go: () => go(timing) });
  };
  const late = o.late ?? 60;
  // Standing still, the lead learns the link.
  post(500, late, (tm) => world.input("me", 0, 0, tm));
  let stick: Stick = { x: 0, y: 0 },
    tripped = false;
  const todo = [...acts].sort((a, b) => a.t - b.t);
  const act = (now: number) => {
    while (todo[0] && todo[0].t <= now) {
      const a = todo.shift()!;
      if ("stick" in a) {
        stick = plazaStick(a.stick.x, a.stick.y);
        const sent = a.stick;
        post(a.t, a.late ?? late, (tm) =>
          world.input("me", sent.x, sent.y, tm),
        );
      } else {
        const way = plazaDashWay(C);
        if (plazaDash(C, plazaStick(way.x, way.y)))
          post(a.t, a.late ?? late, (tm) => world.dash("me", way.x, way.y, tm));
      }
    }
  };
  if (o.frame) {
    // As before: a frame at a time, whatever its length.
    for (let t = 1000; t < end; t += o.frame) {
      act(t);
      plazaStep(C, stick, Math.min(o.frame, end - t) / 1000);
    }
  } else
    for (let t = 1000; t < end; t += Q) {
      act(t);
      if (plazaStep(C, stick, Q / 1000).tripped) {
        tripped = true;
        if (o.trips === "moment")
          // An older browser: the moment it fell, and the whole stumble.
          post(
            Math.round(t + Q - (PLAZA.stunSeconds - C.stun) * 1000),
            late,
            (tm) => world.trip("me", PLAZA.stunSeconds, tm),
          );
        else {
          const left = C.stun;
          post(t, late, (tm) => world.trip("me", left, tm, true));
        }
      }
    }
  act(end);
  /** Run the server to `ms` (its clock is the browser's here). */
  let tick = TICK;
  const serverTo = (ms: number) => {
    for (;;) {
      const next = Math.min(tick, inbox[0]?.at ?? Infinity);
      if (next > ms) break;
      real = next;
      if (inbox[0] && inbox[0].at === next) inbox.shift()!.go();
      else {
        world.step(TICK / 1000, T0 + real);
        tick += TICK;
      }
    }
  };
  serverTo(o.until ?? end + 1500);
  const srv = world.bodyOf("me")!;
  return {
    world,
    C,
    srv,
    tripped,
    serverTo,
    apart: Math.hypot(srv.x - C.x, srv.y - C.y),
  };
}
const visitor = (world: PlazaWorld) =>
  (
    world as unknown as {
      visitors: Map<string, { lead: number; lap: { running: boolean } }>;
    }
  ).visitors.get("me")!;
/** The lead as ms of lateness (the test's server clock starts at T0). */
const leadOf = (world: PlazaWorld) => visitor(world).lead - T0;

describe("the browser and the server step you on one grid", () => {
  // Into a lamp post with clear ground round it, a little off its middle.
  const lamp = PLAZA_LAMPS[5],
    start = { x: lamp.x - 90, y: lamp.y + 2 },
    acts: Act[] = [
      { t: 1000, stick: { x: 1, y: 0 } },
      { t: 2200, stick: { x: 0, y: 0 } },
    ];

  it("slides you round a lamp post alike, to the last decimal", () => {
    // (Standing clear of everything: nothing moves you before the walk.)
    expect(plazaCollide({ ...start })).toEqual(start);
    const r = play(start, acts, 2200);
    // It did slide: a clear run of 1.2 s is 288 px.
    expect(r.C.x - start.x).toBeLessThan(270);
    expect(r.C.y - start.y).toBeGreaterThan(20);
    expect(r.apart).toBeLessThan(1e-9);
  });

  it("stepped by their own clocks, they came apart at that one lamp post", () => {
    // The fault: the browser a frame at a time, the server a tick at a
    // time. plazaCollide slides a longer step a different way.
    const walk = (ms: number) => {
      const b = plazaBody(start.x, start.y),
        stick = plazaStick(1, 0);
      for (let t = 0; t < 1200 - 1e-6; t += ms)
        plazaStep(b, stick, Math.min(ms, 1200 - t) / 1000);
      return b;
    };
    const frame = walk(1000 / 60),
      tick = walk(1000 / PLAZA.tick);
    // Past the 4 px the correction lets pass: it drew you after the server.
    expect(Math.hypot(frame.x - tick.x, frame.y - tick.y)).toBeGreaterThan(8);
  });

  it("an older browser, a frame at a time, is no further from today's server", () => {
    // Its own steps against the server's 10 ms ones: a few px, not eleven.
    const r = play(start, acts, 2200, { frame: 1000 / 60 });
    expect(r.apart).toBeLessThan(4);
  });

  it("holds whatever the link's lateness, and through a dash", () => {
    for (const late of [23, 60, 137.4]) {
      const r = play(
        start,
        [
          { t: 1000, stick: { x: 0.92, y: 0.39 } },
          { t: 1300, dash: true },
          { t: 1310, stick: { x: 1, y: -0.2 } },
          { t: 2400, stick: { x: 0, y: 0 } },
        ],
        2400,
        { late },
      );
      expect(r.apart, `${late} ms late`).toBeLessThan(1e-9);
    }
  });

  it("dashes the way it tells the server, to the last decimal", () => {
    // A stick whose direction doesn't round to thousandths.
    const b = plazaBody(0, 0);
    plazaStep(b, plazaStick(0.37, 0.61), Q / 1000);
    const way = plazaDashWay(b),
      mine = { ...b },
      theirs = { ...b };
    plazaDash(mine, plazaStick(way.x, way.y));
    // The server: the same call with what came over the wire.
    const wire = JSON.parse(JSON.stringify(way));
    plazaDash(theirs, plazaStick(wire.x, wire.y), 0.1);
    expect(mine.dashX).toBe(theirs.dashX);
    expect(mine.dashY).toBe(theirs.dashY);
    // Dashed its own way, it differed in the fourth decimal: 0.05 px a dash.
    const own = { ...b };
    plazaDash(own);
    expect(own.dashX).not.toBe(theirs.dashX);
  });
});

describe("the server's side of the grid", () => {
  const open = {
    x: (PLAZA_PITCH.x0 + PLAZA_PITCH.x1) / 2,
    y: (PLAZA_PITCH.y0 + PLAZA_PITCH.y1) / 2,
  };

  it("leaves the part of a step at a tick's end for the next tick", () => {
    // The stick plays at 1010 + 63: the ticks end 7 ms into a step.
    const r = play(open, [{ t: 1010, stick: { x: 1, y: 0 } }], 1010, {
      late: 63,
      until: 1100,
    });
    r.world.join("you", "acc2", { ...profile, name: "You" }, T0);
    Object.assign(r.world.bodyOf("you")!, { x: open.x + 100, y: open.y });
    const walked = (ms: number) => (PLAZA.speed * ms) / 1000;
    const mine = r.world.view("me")!.state,
      me = mine.walkers.find((w) => w[0] === mine.me)!;
    // You are told the body as stepped (two whole steps by 1100), to the
    // last decimal, and how long it has moved with your stick.
    expect(mine.ack).toEqual([2, 20]);
    expect(me[1]).toBeCloseTo(open.x + walked(20), 9);
    expect(Number.isInteger(me[1])).toBe(false);
    // Everyone else sees you at the tick's end, in whole px.
    const theirs = r.world.view("you")!.state,
      seen = theirs.walkers.find((w) => w[0] === mine.me)!;
    expect(seen[1]).toBe(Math.round(open.x + walked(27)));
    // The next tick runs the step that was waiting, and four more.
    r.serverTo(1150);
    expect(r.world.view("me")!.state.ack).toEqual([2, 70]);
    expect(r.srv.x).toBeCloseTo(open.x + walked(70), 9);
  });

  it("plays an older browser's stamps, off the grid, at their moments", () => {
    // 16 ms of walking between two stamps that are on no grid.
    const r = play(
      open,
      [
        { t: 1003, stick: { x: 1, y: 0 } },
        { t: 1019, stick: { x: 0, y: 0 } },
      ],
      1020,
    );
    expect(r.srv.x - open.x).toBeCloseTo((PLAZA.speed * 16) / 1000, 9);
  });

  it("plays a packet held 0.7 s at its moment: your walk ends where you are", () => {
    const acts: Act[] = [
      { t: 1000, stick: { x: 1, y: 0 } },
      // The turn and the stop both sat in a stalled connection.
      { t: 1500, stick: { x: 0, y: 1 }, late: 700 },
      { t: 2000, stick: { x: 0, y: 0 }, late: 210 },
    ];
    const r = play(open, acts, 2000);
    expect(r.C.y - open.y).toBeCloseTo(PLAZA.speed * 0.5, 6);
    expect(r.apart).toBeLessThan(1e-9);
    expect(PLAZA_INPUT.rewindMs).toBeGreaterThanOrEqual(1000);
  });

  it("plays one older than a rewind reaches at the oldest step, and keeps the lead", () => {
    const r = play(
      open,
      [
        { t: 1000, stick: { x: 1, y: 0 } },
        { t: 1200, stick: { x: 0, y: 1 }, late: 1700 },
        { t: 3000, stick: { x: 0, y: 0 }, late: 60 },
      ],
      3000,
    );
    // The turn came 0.7 s too late to play at its moment: that much of the
    // walk went the old way on the server (it can't be helped) …
    expect(r.apart).toBeGreaterThan(100);
    expect(r.apart).toBeLessThan(PLAZA.speed * 0.9 * Math.SQRT2);
    // … but the lead doesn't follow it: what you do next plays on time.
    // (It rose by the lateness at once before, and held everything after.)
    expect(leadOf(r.world)).toBeCloseTo(60, 6);
  });

  it("doesn't take one held packet for the link's usual lateness", () => {
    // Standing still, a packet comes 0.7 s late; the lead may change now.
    const r = play(open, [{ t: 1000, stick: { x: 0, y: 0 }, late: 760 }], 1000);
    expect(leadOf(r.world)).toBeCloseTo(60, 6);
  });

  describe("after a stop that came alone, 0.8 s late", () => {
    // Nothing else came in the two seconds before it: the lead took it for
    // the link's usual lateness.
    const stalled: Act[] = [
      { t: 1000, stick: { x: 0.2, y: 0 } },
      { t: 3500, stick: { x: 0, y: 0 }, late: 800 },
    ];
    /** A second's walk, its start and its stop this late. */
    const walk = (start: number, stop: number) =>
      play(
        open,
        [
          ...stalled,
          { t: 7000, stick: { x: 0, y: 1 }, late: start },
          { t: 8000, stick: { x: 0, y: 0 }, late: stop },
        ],
        8000,
      );

    it("teaches the long lead", () => {
      expect(leadOf(play(open, stalled, 5000).world)).toBeCloseTo(800, 6);
    });

    it("the next walk ends where you are, its start late too", () => {
      const r = walk(740, 60);
      expect(r.C.y - open.y).toBeCloseTo(PLAZA.speed, 6);
      // Before: 82 px. The start was held to the lead, the stop to 0.4 s.
      expect(r.apart).toBeLessThan(1e-9);
    });

    it("the next walk ends where you are, its stop late", () => {
      // Before: 58 px.
      expect(walk(60, 300).apart).toBeLessThan(1e-9);
    });

    it("a start on time brings the lead down at once", () => {
      expect(leadOf(walk(60, 60).world)).toBeCloseTo(60, 6);
    });
  });
});

describe("a hurdle on the grid", () => {
  // Hurdle 0's line, and the way round the lane through it.
  const a = PLAZA_HURDLES[0],
    mid = trackPoint(a),
    along = { x: -Math.sin(a), y: Math.cos(a) };
  {
    const m = Math.hypot(along.x, along.y);
    along.x /= m;
    along.y /= m;
  }
  const start = { x: mid.x - along.x * 150, y: mid.y - along.y * 150 },
    run: Act[] = [
      { t: 1000, stick: along },
      { t: 2500, stick: { x: 0, y: 0 } },
    ];

  it("trips the server's copy in the step your screen tripped in, at the same spot", () => {
    const r = play(start, run, 2500);
    expect(r.tripped).toBe(true);
    expect(r.apart).toBeLessThan(1e-9);
  });

  it("with the dash that carries you into it", () => {
    const r = play(start, [...run, { t: 1400, dash: true }], 2500);
    expect(r.tripped).toBe(true);
    expect(r.apart).toBeLessThan(1e-9);
  });

  it("still takes an older browser's trip, told by its moment", () => {
    const r = play(start, run, 2500, { trips: "moment" });
    expect(r.tripped).toBe(true);
    // Where it stood when the trip's moment came: within a step's walk.
    expect(r.apart).toBeLessThan(3);
  });
});

describe("a lap and a long rewind", () => {
  // Over the start line at the top of the track, running clockwise.
  const before = trackPoint(PLAZA_LAP_START - 0.12);
  const lapAfter = (acts: Act[], end: number) => {
    const r = play(before, acts, end);
    expect(r.apart).toBeLessThan(1e-9);
    return visitor(r.world).lap.running;
  };
  // A lap begun, and a stop half a second in that the connection holds
  // back: the server's copy runs on down the lane meanwhile, then is put
  // back where you stood.
  const running = (late: number) =>
    lapAfter(
      [
        { t: 1000, stick: { x: 1, y: 0 } },
        { t: 1500, stick: { x: 0, y: 0 }, late },
      ],
      1500,
    );
  // Standing before the line, then the run over it held back: the server
  // sees you cross only when the rewind puts you past it.
  const crossing = (late: number) =>
    lapAfter(
      [
        { t: 1000, stick: { x: 1, y: 0 }, late },
        { t: 1500, stick: { x: 0, y: 0 }, late: 60 },
      ],
      1500,
    );

  it("keeps the lap through a rewind as short as rewinds were", () => {
    expect(running(60)).toBe(true);
    expect(running(PLAZA_INPUT.lapMs - 60)).toBe(true);
    expect(crossing(PLAZA_INPUT.lapMs - 60)).toBe(true);
  });

  it("ends it on a longer one", () => {
    expect(running(PLAZA_INPUT.lapMs + 200)).toBe(false);
  });

  it("doesn't start one from a crossing a long rewind made: the timer would time it from now", () => {
    expect(crossing(PLAZA_INPUT.lapMs + 200)).toBe(false);
    expect(crossing(900)).toBe(false);
  });
});

describe("the body between two steps", () => {
  it("is only drawn: a part step from the stepped body, afresh each frame", () => {
    // plaza-scene.ts showBody: what a frame shows never feeds the next.
    const C = plazaBody(1000, 1000),
      stick = plazaStick(1, 0);
    const drawn: PlazaBody[] = [];
    let now = 0,
      core = 0;
    for (let f = 0; f < 120; f++) {
      now += 1000 / 60;
      while (core + Q <= now + 1e-6) {
        plazaStep(C, stick, Q / 1000);
        core += Q;
      }
      const P = { ...C };
      plazaStep(P, stick, (now - core) / 1000);
      drawn.push(P);
    }
    // Drawn at the frame's own moment: an even 4 px a frame, though the
    // steps underneath come one or two to a frame.
    for (let i = 1; i < drawn.length; i++)
      expect(drawn[i].x - drawn[i - 1].x).toBeCloseTo(PLAZA.speed / 60, 6);
    expect(C.x).toBeCloseTo(1000 + (PLAZA.speed * core) / 1000, 6);
  });
});
