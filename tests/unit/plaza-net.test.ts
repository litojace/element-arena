import { describe, expect, it } from "vitest";
import {
  PLAZA_NET,
  ServerClock,
  SnapTrack,
} from "../../apps/client/src/plaza/plaza-net";
import { PlazaPrediction } from "../../apps/client/src/plaza/plaza-predict";

describe("other walkers between snapshots", () => {
  it("are drawn between the two snapshots around the moment", () => {
    const t = new SnapTrack();
    t.push(1000, 0, 0);
    t.push(1100, 100, 50);
    expect(t.at(1050)).toEqual({ x: 50, y: 25, z: 0 });
    expect(t.at(900)).toMatchObject({ x: 0, y: 0 });
  });

  it("carry on along their way past the newest, but not forever", () => {
    const t = new SnapTrack();
    t.push(1000, 0, 0);
    t.push(1100, 24, 0);
    expect(t.at(1150)!.x).toBeCloseTo(36);
    const far = t.at(1100 + PLAZA_NET.extrapolate + 500)!.x;
    expect(far).toBeCloseTo(24 + (24 * PLAZA_NET.extrapolate) / 100);
  });

  it("ignore a snapshot older than the newest, and forget a teleport's path", () => {
    const t = new SnapTrack();
    t.push(1000, 0, 0);
    t.push(1100, 10, 0);
    t.push(1050, 999, 999);
    expect(t.newest).toMatchObject({ t: 1100, x: 10 });
    t.reset(1200, 500, 500);
    expect(t.at(1150)).toMatchObject({ x: 500, y: 500 });
  });
});

describe("the server's clock", () => {
  it("follows the least delayed snapshot, and waits longer on an uneven network", () => {
    const steady = new ServerClock(),
      uneven = new ServerClock();
    let rnd = 7;
    const r = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 60; i++) {
      const srv = 10_000 + i * 100;
      steady.sample(srv, i * 100 + 80);
      uneven.sample(srv, i * 100 + 60 + r() * 160);
    }
    // Server time ≈ local + (server - local) for the fastest arrival.
    expect(steady.now(6000)).toBeCloseTo(6000 + 10_000 - 80, 0);
    expect(steady.delay()).toBeLessThan(PLAZA_NET.delay + 5);
    expect(uneven.delay()).toBeGreaterThan(PLAZA_NET.delay + 80);
    expect(uneven.delay()).toBeLessThanOrEqual(PLAZA_NET.maxDelay);
  });
});

describe("the lag between the server's snapshot and your timeline", () => {
  it("is the time since the acknowledged stick, less what the server has moved you with it", () => {
    const p = new PlazaPrediction();
    const s = p.send(1000);
    expect(p.lag([s, 50], 1200)).toBe(150);
    expect(p.lag([s + 9, 50], 1200)).toBeUndefined();
  });
});
