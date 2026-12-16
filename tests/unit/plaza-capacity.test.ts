import { describe, expect, it } from "vitest";
import { PlazaWorld } from "../../apps/server/src/plaza";
import { PLAZA, PLAZA_SQUARE } from "../../packages/shared/src/plaza";

const profile = (name: string) => ({
  name,
  title: null,
  titleColor: null,
  level: null,
  character: "voltkit",
  skin: null,
});
const QUIET = Date.parse("2026-11-02T21:16:00.000Z");
const DT = 1 / PLAZA.tick;

/** One Plaza copy holds 50 (docs/network-performance.md, "Plaza capacity"). */
describe("Plaza capacity", () => {
  it("holds 50 in one copy and opens Plaza 2 for the 51st", () => {
    expect(PLAZA.capacity).toBe(50);
    const world = new PlazaWorld(() => 0.5);
    for (let i = 0; i < 50; i++)
      expect(
        world.join(`k${i}`, `acc-${i}`, profile(`P${i}`), QUIET).plaza,
      ).toBe(1);
    expect(world.join("late", "acc-late", profile("Late"), QUIET).plaza).toBe(
      2,
    );
    expect(world.population(1)).toBe(50);
  });

  it("keeps a full copy, all in view round the fountain, far inside a 50 ms tick", () => {
    let seed = 7;
    const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
    let now = QUIET;
    const world = new PlazaWorld(random, () => now);
    const keys: string[] = [];
    for (let i = 0; i < PLAZA.capacity; i++) {
      const key = `k${i}`;
      keys.push(key);
      world.join(key, `acc-${i}`, profile(`P${i}`), now);
      const a = (i / PLAZA.capacity) * Math.PI * 2;
      Object.assign(world.bodyOf(key)!, {
        x: PLAZA_SQUARE.x + Math.cos(a) * 160,
        y: PLAZA_SQUARE.y + Math.sin(a) * 100,
      });
    }
    // Everyone is in everyone's view: a full copy sends 50 walkers to each.
    expect(world.view("k0")!.state.walkers.length).toBeGreaterThanOrEqual(
      PLAZA.capacity,
    );
    const ticks = 40,
      t0 = performance.now();
    for (let k = 0; k < ticks; k++) {
      now += DT * 1000;
      for (const key of keys) {
        const a = random() * Math.PI * 2;
        world.input(key, Math.cos(a), Math.sin(a));
      }
      world.step(DT, now);
      if (k % 2 === 0) for (const key of keys) world.view(key);
    }
    const perTick = (performance.now() - t0) / ticks;
    // Measured about 3 ms on a laptop (scripts/perf/plaza-capacity-server.ts);
    // the limit leaves room for a slow CI runner.
    expect(
      perTick,
      `${perTick.toFixed(1)} ms per tick with ${PLAZA.capacity} visitors`,
    ).toBeLessThan(25);
  });
});
