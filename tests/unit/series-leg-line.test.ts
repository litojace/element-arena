import { describe, expect, it } from "vitest";
import { heelBegins, toesBegin } from "../../scripts/series/props/heel";

/** From an ankle down to its sole (props/foot.ts draws, so only in a browser). */
const SOLE = 11.5;

describe("where the back of a leg over its body has a line", () => {
  it("is only the sole of one that hangs", () => {
    const [none, all] = heelBegins({ x: 0, y: 20 });
    expect(none).toBeGreaterThan(20);
    expect(all).toBeLessThanOrEqual(20 + SOLE);
  });
  it("is under the ankle too in a run, that ankle beside its hip", () => {
    const [none] = heelBegins({ x: -6, y: 5 });
    expect(none).toBeGreaterThan(5);
  });
  it("goes by the way out of a body that lies", () => {
    expect(heelBegins({ x: 20, y: 0 }, { x: 1, y: 0 })).toEqual(
      heelBegins({ x: 0, y: 20 }),
    );
  });
});

describe("the toes of a leg drawn up under its body", () => {
  /** From its ankle to its toes' end, and to its heel's (props/foot.ts). */
  const TIP = 18,
    HEEL = -12;
  it.each([-1, 1] as const)("keep their edge, its heel none (%i)", (toes) => {
    const ankle = { x: 3 * toes, y: 4 },
      { way, span } = toesBegin(ankle, 0.5, toes),
      along = (far: number) =>
        (ankle.x + way.x * far) * way.x + (ankle.y + way.y * far) * way.y;
    expect(along(TIP)).toBeGreaterThan(span[1]);
    expect(along(HEEL)).toBeLessThan(span[0]);
  });
});
