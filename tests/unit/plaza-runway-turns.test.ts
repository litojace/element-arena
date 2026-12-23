import { describe, expect, it } from "vitest";
import { PlazaWorld } from "../../apps/server/src/plaza";
import { PLAZA, onRunway } from "../../packages/shared/src/plaza";

// The Plaza has two Runway Models (Lumoth Aurora and Tidefin Glacier, both
// teal). They walked the same catwalk line and posed on the same star at
// the same time, so one was drawn over the other and the pair read as one
// model split in two (owner, 18 Dec: "NPC người mẫu ... lên sân khấu bị
// tách đôi ra 2 hình"). They take turns: one on the runway at a time.
const DT = 1 / PLAZA.tick;
const QUIET = Date.parse("2026-11-02T21:16:00.000Z");
/** A small seeded random (mulberry32), so every seed replays the same. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("the Runway Models", () => {
  for (const seed of [1, 2, 3, 7, 42]) {
    it(`take turns on the runway, never both on it at once (seed ${seed})`, () => {
      const world = new PlazaWorld(seeded(seed));
      world.join(
        "me",
        "acc-me",
        {
          name: "Ann",
          title: null,
          titleColor: null,
          level: null,
          character: "voltkit",
          skin: null,
        },
        QUIET,
      );
      const models = () =>
        (world as any).copies
          .get(1)
          .folk.filter((f: any) => f.ai === "runway" && !f.leaving);
      let now = QUIET,
        both = 0,
        walks = [0, 0];
      const was = [false, false];
      for (let t = 0; t < 240; t += DT) {
        now += DT * 1000;
        world.step(DT, now);
        const on = models().map((f: any) => onRunway(f.body.x, f.body.y));
        if (on.length === 2 && on[0] && on[1]) both++;
        on.forEach((o: boolean, i: number) => {
          if (o && !was[i]) walks[i]++;
          was[i] = o;
        });
      }
      expect(models()).toHaveLength(2);
      expect(both, "ticks with both models on the runway").toBe(0);
      // Each still gets their walks in, turn about.
      expect(walks[0]).toBeGreaterThanOrEqual(3);
      expect(walks[1]).toBeGreaterThanOrEqual(3);
    });
  }
});
