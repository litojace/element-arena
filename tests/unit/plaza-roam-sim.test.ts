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

  it("ends a run where the server ends it", () => {
    const gap = (oldStick: boolean) =>
      SEEDS.map(
        (seed) =>
          roam({
            seconds: 120,
            open: true,
            dash: false,
            seed,
            oldStick,
          }).restGap,
      );
    for (const g of gap(false)) expect(g).toBeLessThan(1.2);
    // (With the stick as sent, a rounded diagonal is up to 0.7% long: the
    // browser outran the server's copy of you. The rule itself is below.)
    expect(Math.max(...gap(true))).toBeGreaterThan(Math.max(...gap(false)));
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
