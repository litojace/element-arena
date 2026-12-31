/** Shot 63: every lamp that comes back is heard on the picture it lights in. */
import { describe, expect, it } from "vitest";
import { FPS } from "../../scripts/series/engine/scene";
import {
  LAMPS_START,
  litSoFar,
} from "../../scripts/series/episodes/ep2/plan/lamps-back";
import { theShot } from "../../scripts/series/episodes/ep2/plan/timed";
import { EPISODE_2 } from "../../scripts/series/episodes/ep2/sound/script";
import { between, SPEECH } from "../../scripts/series/sound/heard";
import { makeSound } from "../../scripts/series/sound/foley";

const shot = theShot(63),
  within = EPISODE_2.sounds.filter(
    ({ at }) => at >= shot.at && at < shot.at + shot.lasts,
  ),
  wake = within.filter(({ kind }) => /^lamp-(tinks|clunks)$/.test(kind)),
  hums = within.filter(({ kind }) => kind === "lamp-stays"),
  power = (all: Float32Array) => all.reduce((sum, v) => sum + v * v, 0);
describe("the lamps that come back", () => {
  it("are heard in the first picture that shows any light of theirs", () => {
    // (One that has only just begun adds light to those that are whole.)
    const lit = LAMPS_START.map((_, nth) => {
      let frame = 0;
      while (litSoFar(frame / FPS) <= nth) frame++;
      return frame;
    });
    expect(lit).toHaveLength(LAMPS_START.length);
    expect(wake.map(({ at }) => Math.round((at - shot.at) * FPS))).toEqual(lit);
    wake.forEach(({ at }, i) =>
      expect(at - shot.at).toBeCloseTo(lit[i] / FPS, 6),
    );
  });
  it("go on humming until the picture freezes, after the last is steady", () => {
    expect(hums).toHaveLength(wake.length);
    for (const it of hums)
      expect(it.at + it.for!).toBeCloseTo(shot.at + shot.lasts, 2);
    const eye = within.find(({ kind }) => kind === "eye-opens")!;
    expect(eye.at).toBeGreaterThan(wake.at(-1)!.at + 0.2);
  });
  it("have nothing low, which could be taken for a knock", () => {
    for (const { nth, at } of wake)
      for (const kind of ["lamp-tinks", "lamp-clunks", "lamp-stays"]) {
        const one = makeSound({ kind, nth, at, for: 2 });
        expect(power(between(one, 20, 140)) / power(one), kind).toBeLessThan(
          0.02,
        );
      }
  });
  it("each have a voice of their own that a phone plays", () => {
    for (const kind of ["lamp-tinks", "lamp-clunks"]) {
      const all = wake.map(({ nth }) => makeSound({ kind, nth, at: 0 }));
      for (const one of all)
        expect(
          power(between(one, SPEECH.from, SPEECH.to)) / power(one),
          kind,
        ).toBeGreaterThan(0.5);
      expect(new Set(all.map((it) => it.slice(0, 480).join())).size).toBe(4);
    }
  });
});
