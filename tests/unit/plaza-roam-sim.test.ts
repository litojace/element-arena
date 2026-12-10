import { describe, expect, it } from "vitest";
import { PlazaWorld } from "../../apps/server/src/plaza";
import {
  PLAZA,
  plazaBody,
  plazaStep,
  plazaStick,
} from "../../packages/shared/src/plaza";
import { roam, type RoamOptions } from "../../scripts/perf/plaza-roam-sim";

const T0 = Date.parse("2026-11-02T21:16:00.000Z");
const profile = {
  name: "Me",
  title: null,
  titleColor: null,
  level: null,
  character: "voltkit",
  skin: null,
};

/*
 * The Plaza's rubber band (owner, 8 Dec: "thỉnh thoảng bị giật lại"): the
 * real PlazaWorld and the browser's prediction, walking the way a player
 * does over a modelled connection and a modelled phone
 * (scripts/perf/plaza-roam-sim.ts). On open ground the browser and the
 * server walk you the same way, so any pull is the prediction's own fault.
 */
const LINKS = [
  { oneWay: 20, jitter: 10 },
  { oneWay: 50, jitter: 20 },
  { oneWay: 120, jitter: 60 },
] as const;
const SEEDS = [1, 2, 3];
const each = (o: RoamOptions) =>
  LINKS.flatMap((link) =>
    SEEDS.map((seed) => ({
      link,
      seed,
      ...roam({ seconds: 90, open: true, ...link, seed, ...o }),
    })),
  );
/** Nothing the eye would catch: no frame moved over 2 px, and no run of
 * small ones adds up to a step back. */
const quiet = (rows: ReturnType<typeof each>) => {
  for (const r of rows) {
    const where = `${r.link.oneWay}±${r.link.jitter} ms, seed ${r.seed}: ${JSON.stringify(r)}`;
    expect(r.pulled, where).toBe(0);
    expect(r.maxBack, where).toBeLessThan(6);
    expect(r.snaps, where).toBe(0);
    expect(r.restGap, where).toBeLessThan(4);
  }
};

// (Each test runs the model for a few minutes of play: seconds here, more on
// a busy CI runner.)
describe("roaming the Plaza on open ground", { timeout: 60_000 }, () => {
  it("walks, dashes and stops with no pull, rests short or long", () => {
    // Rests past three seconds were the rubber band: the stop you stood on
    // was forgotten, and each start drew you back a network trip's walk
    // (20 px at 50 ms each way, 100 px at 150 ms).
    quiet(each({ restMin: 300, restMax: 5000 }));
  });

  it("walks off cleanly after the scene slept behind the Shop", () => {
    quiet(each({ freezeEvery: 10, freezeMs: 3000 }));
  });

  it("the old step clock shows the fault this guards (asleep, it lost the time)", () => {
    const rows = each({ freezeEvery: 10, freezeMs: 3000, oldClock: true });
    // The server played the next walk up to 0.4 s early: on, and back.
    expect(Math.max(...rows.map((r) => r.maxBack))).toBeGreaterThan(40);
    expect(rows.reduce((n, r) => n + r.pulledBack, 0)).toBeGreaterThan(40);
  });

  it("rides out a phone's dropped frames, short and long", () => {
    // The snapshots that queue up behind a long frame used to be compared
    // with where you stood before it: on a whole hitch, and back.
    quiet(each({ hitchEvery: 3, hitchMs: 150 }));
    quiet(each({ hitchEvery: 7, hitchMs: 600 }));
  });

  it("holds at a slow phone's frame rates", () => {
    quiet(each({ fps: 30 }));
    quiet(each({ fps: 20 }));
    quiet(each({ fps: 12 }));
  });

  it("rides out packets held less than the server's rewind", () => {
    quiet(each({ spike: 0.03, spikeMs: 300 }));
  });

  it("runs where the server runs you, and ends there", () => {
    const run = (oldStick: boolean) =>
      SEEDS.map((seed) =>
        roam({ seconds: 120, open: true, dash: false, seed, oldStick }),
      );
    for (const r of run(false)) {
      expect(r.restGap).toBeLessThan(0.01);
      expect(r.apart).toBeLessThan(1e-4);
    }
    // (With the stick as sent, a rounded diagonal is up to 0.7% long: the
    // browser outran the server's copy of you. The rule itself is below.)
    // (Standing still now lines the two up again, so it no longer adds up
    // from walk to walk: the most one walk gains.)
    expect(Math.max(...run(true).map((r) => r.apart))).toBeGreaterThan(0.3);
  });
});

/*
 * The whole Plaza, trees, benches, lamp posts and walls included: what was
 * left of the rubber band after the open ground was quiet. plazaCollide
 * slides a body along a thing at a speed that depends on the step, the
 * browser stepped you a frame at a time and the server a tick at a time,
 * and a second of rubbing along anything left the two a body's width apart
 * (107 to 532 px at the worst, three minutes a seed). Now both step you on
 * one grid (PLAZA_STEP_MS), and their paths are the same to the last
 * decimal: `apart` is the distance between them at the same moment.
 */
describe("roaming the whole Plaza", { timeout: 120_000 }, () => {
  const whole = (o: RoamOptions) => each({ open: false, ...o });
  /** One path: nothing to correct at all. */
  const one = (rows: ReturnType<typeof each>, px = 1e-3) => {
    quiet(rows);
    for (const r of rows)
      expect(r.apart, `${r.link.oneWay} ms, seed ${r.seed}`).toBeLessThan(px);
  };

  it("walks you into and round things with no pull: one path, to the last decimal", () => {
    one(whole({ restMin: 300, restMax: 5000 }));
  });

  it("at a slow phone's frame rate, and through its short dropped frames", () => {
    one(whole({ fps: 20 }));
    one(whole({ hitchEvery: 3, hitchMs: 150 }));
  });

  it("after the scene slept behind the Shop", () => {
    one(whole({ freezeEvery: 10, freezeMs: 3000 }));
  });

  it("rides out a connection that stalls for most of a second", () => {
    // A retransmit, a cell handover: every input it held is played at its
    // moment (the server rewinds a second). It reached 0.4 s before, and
    // the lead rose for the rest of the walk: 100 pulls a minute here.
    const rows = whole({ spike: 0.01, spikeMs: 700 });
    for (const r of rows) {
      const where = `${r.link.oneWay} ms, seed ${r.seed}: ${JSON.stringify(r)}`;
      expect(r.pulled, where).toBe(0);
      expect(r.maxBack, where).toBeLessThan(6);
      expect(r.snaps, where).toBe(0);
    }
  });

  it("an older browser, a frame at a time, shows the fault this guards", () => {
    // (And still plays: no worse than it did against the server before.)
    const rows = whole({ restMin: 300, restMax: 5000, oldSteps: true });
    expect(Math.max(...rows.map((r) => r.apart))).toBeGreaterThan(40);
    expect(rows.reduce((n, r) => n + r.pulled, 0)).toBeGreaterThan(20);
  });
});

/*
 * The first thing you do after coming in. Until the server has answered
 * your first stick or dash, its spot for you is from before you moved. The
 * browser followed it all the same once you were 100 px away (or stood
 * still again): a dash as the first thing you did was drawn back by 38 to
 * 72 px at 120 ms each way in the real scene, a first walk by 60 px at
 * 400 ms, and then on again when the answer came. Now you are left alone while that
 * first input is on its way (PlazaPrediction.awaitingFirst).
 */
describe("the first walk or dash after coming in", { timeout: 60_000 }, () => {
  const first = (o: RoamOptions) =>
    roam({ seconds: 6, open: true, jitter: 0, ...o });
  /** One path from the first step: nothing pulled, nothing to correct. */
  const clean = (r: ReturnType<typeof roam>, where: string) => {
    const all = `${where}: ${JSON.stringify(r)}`;
    expect(r.pulled, all).toBe(0);
    expect(r.maxRun, all).toBeLessThan(0.05);
    expect(r.snaps, all).toBe(0);
    expect(r.apart, all).toBeLessThan(1e-3);
    expect(r.restGap, all).toBeLessThan(0.01);
  };
  const LINKS_MS = [20, 60, 120, 250, 400];
  const walk = { dash: false },
    // A tap of the stick and the dash with it, then standing.
    dash = { dashAfter: 0, walkMin: 150, walkMax: 150 };

  it("a first walk isn't drawn back toward where you stood, on any link", () => {
    for (const oneWay of LINKS_MS)
      clean(first({ ...walk, oneWay }), `${oneWay} ms each way`);
    // With a real link's jitter, and a phone's frame rate.
    clean(first({ ...walk, oneWay: 250, jitter: 80 }), "250±80 ms");
    clean(first({ ...walk, oneWay: 250, fps: 20 }), "250 ms at 20 fps");
  });

  it("a dash as the first thing you do stays where it took you", () => {
    for (const oneWay of LINKS_MS)
      clean(first({ ...dash, oneWay }), `${oneWay} ms each way`);
    clean(first({ ...dash, oneWay: 120, jitter: 60 }), "120±60 ms");
    clean(first({ ...dash, oneWay: 120, fps: 20 }), "120 ms at 20 fps");
  });

  it("walking off the moment you come in, before the first snapshot", () => {
    for (const oneWay of [60, 250])
      clean(first({ ...walk, oneWay, firstWalkAt: 0 }), `${oneWay} ms`);
  });

  it("following the server's spot meanwhile shows the fault this guards", () => {
    // A walk needs a slow link to get 100 px from where you stood before
    // the answer comes; a dash is there in 0.18 s on any link.
    const walked = first({ ...walk, oneWay: 250, oldFirst: true }),
      dashed = first({ ...dash, oneWay: 60, oldFirst: true });
    expect(walked.maxBack, JSON.stringify(walked)).toBeGreaterThan(40);
    expect(dashed.maxBack, JSON.stringify(dashed)).toBeGreaterThan(20);
  });
});

describe("the stick you walk with", () => {
  // plaza-scene.ts walks you with plazaStick(sent): the stick as the server
  // reads it. Sent rounded to hundredths, a diagonal is longer than 1.
  const sent = { x: 0.71, y: 0.71 };
  // Two seconds down the open pitch.
  const START = { x: 2100, y: 720 },
    SECONDS = 2;
  const walk = (stick: { x: number; y: number }, seconds: number) => {
    const b = plazaBody(START.x, START.y);
    for (let i = 0; i < seconds * 60; i++) plazaStep(b, stick, 1 / 60);
    return b;
  };

  it("is as long as the server's: a diagonal doesn't outrun its copy of you", () => {
    const world = new PlazaWorld(
      () => 0.5,
      () => T0,
    );
    world.join("me", "acc", profile, T0);
    Object.assign(world.bodyOf("me")!, START);
    world.input("me", sent.x, sent.y);
    for (let i = 1; i <= SECONDS * PLAZA.tick; i++)
      world.step(1 / PLAZA.tick, T0 + (i * 1000) / PLAZA.tick);
    const server = world.bodyOf("me")!,
      clean = walk(plazaStick(sent.x, sent.y), SECONDS),
      asSent = walk(sent, SECONDS);
    expect(Math.hypot(server.x - clean.x, server.y - clean.y)).toBeLessThan(
      0.01,
    );
    // As sent: 0.4% faster, 2 px ahead after two seconds, 4 px (where the
    // correction starts to draw you back) after four.
    expect(
      Math.hypot(asSent.x - server.x, asSent.y - server.y),
    ).toBeGreaterThan(1.5);
  });
});
