import { describe, expect, it } from "vitest";
import { PoseEase } from "../../apps/client/src/pets/pose-ease";
import type { Joint, PetBone } from "../../apps/client/src/pets/pet-rig";

type Pose = Record<PetBone, Joint>;

const DT = 1 / 60;
/** A pose whose head stands at `x`. */
const pose = (x: number) =>
  ({ head: { x, y: 0, r: 0, sx: 1, sy: 1, shown: 1 } }) as unknown as Pose;

/** One frame of `trick`, `at` through it, the head posed at `x`: where it is drawn. */
function frame(ease: PoseEase, trick: string | null, at: number, x: number) {
  const P = pose(x);
  ease.step(P, trick, at, DT);
  return P.head.x;
}

describe("a pet's move cut short by the next", () => {
  it("melts out of where the first one was, and ends in the second", () => {
    const ease = new PoseEase();
    for (let i = 0; i < 5; i++) frame(ease, "tuck", i / 20, 10);
    const melt = Array.from({ length: 15 }, (_, i) =>
      frame(ease, "hop", i / 20, 0),
    );
    expect(melt[0]).toBeCloseTo(10);
    for (const [i, x] of melt.entries())
      if (i) expect(x).toBeLessThanOrEqual(melt[i - 1]);
    // Halfway through the ease it is halfway there: the pose it leaves holds
    // still while the new one is copied each frame.
    expect(melt[5]).toBeGreaterThan(3);
    expect(melt.at(-1)).toBe(0);
  });

  it("cut again in the middle, starts from where it was drawn", () => {
    const ease = new PoseEase();
    for (let i = 0; i < 5; i++) frame(ease, "tuck", i / 20, 10);
    let drawn = 0;
    for (let i = 0; i < 5; i++) drawn = frame(ease, "hop", i / 20, 0);
    expect(drawn).toBeGreaterThan(1);
    expect(frame(ease, "spin", 0, -10)).toBeCloseTo(drawn);
    expect(frame(ease, "spin", 0.05, -10)).toBeLessThan(drawn);
  });

  it("keeps its pose in the same two copies, frame after frame", () => {
    const ease = new PoseEase();
    const last = () => (ease as unknown as { last: Pose }).last;
    const seen = new Set<Pose | Joint>();
    for (const trick of ["tuck", "hop", "spin", "tuck"])
      for (let i = 0; i < 18; i++) {
        frame(ease, trick, i / 20, i);
        seen.add(last()).add(last().head);
      }
    expect(seen.size).toBeLessThanOrEqual(4);
  });
});
