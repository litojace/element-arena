/** A clip's own clock against the film's (plan/pace.ts). */
import { expect, test } from "vitest";
import { cutShot, CUT_SHOTS } from "../../scripts/series/episodes/ep3/plan/cut";
import { actedAt, filmedAt } from "../../scripts/series/episodes/ep3/plan/pace";

const names = CUT_SHOTS.map(({ name }) => name);
const moments = Array.from({ length: 80 }, (_, i) => i * 0.05);

test("the two clocks undo each other, and never run backward", () => {
  for (const name of names)
    moments.forEach((t, i) => {
      expect(actedAt(name, filmedAt(name, t)), name).toBeCloseTo(t, 6);
      if (i)
        expect(filmedAt(name, t), name).toBeGreaterThan(
          filmedAt(name, moments[i - 1]),
        );
    });
});
test("a line is spoken at its own pace", () => {
  for (const name of names)
    for (const [id, at] of Object.entries(cutShot(name).lines)) {
      const end = cutShot(name).lasts;
      for (let t = at; t < end - 0.1; t += 0.1)
        if (t - at < 0.5)
          expect(actedAt(name, t + 0.1) - actedAt(name, t), id).toBeCloseTo(
            0.1,
            6,
          );
    }
});
