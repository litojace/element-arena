// How far the Storm Twins hold on to each other (boss-life/twin-tie.ts).
import { describe, expect, it } from "vitest";
import { caughtAfter } from "../../apps/client/src/boss-life/twin-caught";
import {
  bendOf,
  tieAfter,
  twinsTogether,
} from "../../apps/client/src/boss-life/twin-tie";
import {
  stormTwinsPosts,
  type RaidState,
} from "../../packages/shared/src/raid";

const twin = (id: string, exposedUntil = 0) => ({ id, exposedUntil });
const raid = (more: object = {}) =>
  ({
    warnings: [],
    staggerUntil: 0,
    twins: [twin("a"), twin("b")],
    ...more,
  }) as unknown as RaidState;
const link = { warnings: [{ kind: "link-beam", casterId: "a" }] };

describe("the twins hold on to each other", () => {
  it("for a shared attack, whichever of them the server names", () => {
    expect(twinsTogether(raid(link), 1, true)).toBe(true);
    expect(
      twinsTogether(raid({ stormBeam: { points: [], until: 2 } }), 1, true),
    ).toBe(true);
    expect(
      twinsTogether(raid({ warnings: [{ kind: "twin-rush" }] }), 1, true),
    ).toBe(false);
  });

  it("never while one is down, exposed or staggered", () => {
    expect(twinsTogether(raid(link), 1, false)).toBe(false);
    expect(
      twinsTogether(
        raid({ ...link, twins: [twin("a"), twin("b", 5)] }),
        1,
        true,
      ),
    ).toBe(false);
    expect(twinsTogether(raid({ ...link, staggerUntil: 5 }), 1, true)).toBe(
      false,
    );
  });

  it("knows the post their beam bends round, before it is there and while it is", () => {
    const posts = stormTwinsPosts(raid());
    expect(bendOf(raid(link))).toBeUndefined();
    expect(
      bendOf(raid({ warnings: [{ kind: "link-beam", beamPost: 1 }] })),
    ).toEqual(posts[1]);
    const [a, b, c] = [1, 2, 3].map((x) => ({ x, y: 0 }));
    expect(bendOf(raid({ stormBeam: { points: [a, b, c] } }))).toEqual(b);
    expect(bendOf(raid({ stormBeam: { points: [a, c] } }))).toBeUndefined();
  });

  it("takes hold and lets go a little at a time, at once under Reduce motion", () => {
    expect(tieAfter(0, true, 0.1, false)).toBeCloseTo(0.2);
    expect(tieAfter(0.9, true, 1, false)).toBe(1);
    expect(tieAfter(1, false, 0.1, false)).toBeCloseTo(0.6);
    expect(tieAfter(0, true, 0, true)).toBe(1);
  });
});

describe("how long one has been caught out", () => {
  it("counts from the change, and plays nothing nobody saw", () => {
    let c = caughtAfter(undefined, true, 0);
    expect(c.age).toBe(Infinity);
    c = caughtAfter(c, false, 0.1);
    expect(c).toEqual({ now: false, age: 0 });
    c = caughtAfter(c, false, 0.1);
    expect(c.age).toBeCloseTo(0.1);
    expect(caughtAfter(c, true, 3, true).age).toBe(Infinity);
  });
});
