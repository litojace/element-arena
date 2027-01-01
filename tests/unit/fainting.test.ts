import { describe, expect, it, vi } from "vitest";
import { HOVERING } from "../../apps/client/src/creature-design";
import { FAINTS } from "../../apps/client/src/animation/fainting";
import { FPS, heights, steps } from "./rig-heights";

/**
 * A floating champion that is knocked out sinks as it falls over. It used to
 * lose its whole hover in the first frame of the fall, up to 7 rig units and
 * Auralynx 13 (a champion is about 75 tall).
 */
vi.mock("phaser", () => ({ default: {} }));

/** Where the bob is when it goes down matters: a few moments of it. */
const STARTS = [5000, 5700, 6400, 7100, 7800];
const STANDS = 3,
  OUT = STANDS * FPS;

describe.each(HOVERING)("%s, knocked out", (id) => {
  const falls = STARTS.map((from) =>
    heights(
      id,
      [{ seconds: STANDS }, { seconds: 1, pose: { hp: 0 } }],
      from,
    ).slice(OUT - 1),
  );

  it("never drops in one frame", () => {
    for (const fall of falls)
      expect(Math.max(...steps(fall))).toBeLessThan(1.4);
  });

  // (Its bob goes on for the one frame it is knocked out in.)
  it("never goes up again as it falls", () => {
    for (const fall of falls)
      expect(Math.max(...fall) - fall[0]).toBeLessThan(0.25);
  });

  it("is on the ground the moment it has fallen over, not before", () => {
    const lies = Math.ceil(FAINTS * FPS);
    for (const fall of falls) {
      expect(fall[lies + 1]).toBeCloseTo(0);
      expect(fall[lies - 3]).toBeGreaterThan(0.5);
    }
  });
});
