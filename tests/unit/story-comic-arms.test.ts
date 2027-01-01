import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  heldMove,
  poseKey,
} from "../../apps/client/src/story/comic/comic-actors";
import {
  actorFrame,
  motionEnds,
  type ActorFrame,
} from "../../apps/client/src/story/comic/comic-timing";
import { orderFor } from "../../apps/client/src/story/comic/comic-stage";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

// What a comic's figure does with its near arm (comic-timing.ts): it holds
// something out, or brings a mallet down.

const astrabun: ComicActor = {
  who: "astrabun",
  pose: "idle",
  facing: "down",
  spot: { x: 50, bottom: 20, height: 24 },
};
const you = { champion: "voltkit", skin: null } as const;
/** The largest step between two frames a 60th of a second apart. */
function largestStep(
  a: ComicActor,
  of: (frame: ActorFrame) => number | undefined,
  from: number,
  to: number,
) {
  let most = 0;
  for (let ms = from; ms < to; ms += 1000 / 60) {
    const one = of(actorFrame(a, ms, ms - 1, heldMove)) ?? 0;
    const next = of(actorFrame(a, ms + 1000 / 60, ms, heldMove)) ?? 0;
    most = Math.max(most, Math.abs(next - one));
  }
  return most;
}

const near = (frame: ActorFrame) => frame.arms?.near;

describe("an arm held out", () => {
  const giving = { ...astrabun, reach: { by: 1.2, at: 500, until: 3000 } };
  const at = (ms: number, still = false) =>
    actorFrame(giving, ms, ms - 16, heldMove, still).arms?.near ?? 0;

  it("goes out from `at`, stays, and is back by `until`", () => {
    expect(at(500)).toBeCloseTo(0);
    expect(at(1800)).toBeCloseTo(1.2);
    expect(at(3000)).toBeCloseTo(0);
    expect(largestStep(giving, near, 0, 3500)).toBeLessThan(0.1);
  });

  it("stays by its side with Reduce motion", () => {
    expect(at(1800, true)).toBe(0);
  });

  it("stays out to the end if nothing takes it back, in the still too", () => {
    const offering = { ...astrabun, reach: { by: 1.2, at: 500, free: true } };
    const arms = (ms: number, still: boolean) =>
      actorFrame(offering, ms, ms - 16, heldMove, still).arms;
    expect(arms(60_000, false)).toEqual({ near: 0, free: 1.2 });
    expect(arms(0, true)).toEqual({ near: 0, free: 1.2 });
    expect(orderFor(offering, you).arms).toEqual({ near: 0, free: 1.2 });
    expect(orderFor(giving, you).arms).toBeUndefined();
    expect(poseKey(orderFor(offering, you))).not.toBe(
      poseKey(orderFor(giving, you)),
    );
  });
});

describe("a mallet brought down", () => {
  const pounding = { ...astrabun, pounds: [1000, 1750] };
  const at = (ms: number) => actorFrame(pounding, ms, ms - 16, heldMove);

  it("is raised with a hop, and lands on each beat with its feet down", () => {
    for (const hit of pounding.pounds) {
      const raised = at(hit - 110),
        landed = at(hit);
      expect(raised.arms?.near).toBeLessThan(-0.2);
      expect(raised.dy).toBeLessThan(-0.1);
      expect(landed.arms?.near).toBeGreaterThan(1.1);
      expect(landed.dy).toBeCloseTo(0);
    }
    expect(at(500).arms?.near).toBeCloseTo(0);
    expect(at(2600).arms?.near).toBeCloseTo(0);
  });

  it("rises and drops over several frames, never half its hop in one", () => {
    const hop = -(at(pounding.pounds[0] - 110).dy ?? 0);
    // (Its shadow knows: as high as it hops, in percent of the panel.)
    expect(at(pounding.pounds[0] - 110).aloft).toBeCloseTo(
      hop * pounding.spot.height,
    );
    expect(largestStep(pounding, (f) => f.dy, 0, 3000)).toBeLessThan(hop / 2);
  });

  it("is part of what the panel waits for", () => {
    expect(
      motionEnds({
        backdrop: "heights-bridge",
        width: 1,
        ms: 1000,
        actors: [pounding],
      }),
    ).toBeGreaterThan(1750);
  });

  it("dents what it strikes on the beat in every comic, and sounds there or not at all", () => {
    const panels = COMICS.flatMap((c) => c.pages.flatMap((p) => p.panels));
    const pounded = panels.filter((p) => p.actors.some((a) => a.pounds));
    expect(pounded.length).toBeGreaterThan(0);
    for (const panel of pounded) {
      const hits = panel.actors.flatMap((a) => a.pounds ?? []);
      // (One sound a panel: a strike under words may go unheard.)
      const heard = (panel.cues ?? []).filter((c) => c.cue === "pound");
      if (heard.length) expect(heard.map((c) => c.at)).toEqual(hits);
      const dents = (panel.props ?? []).flatMap((p) =>
        "struck" in p && p.struck ? [p.struck.at] : [],
      );
      expect(dents).toEqual([hits]);
    }
  });
});
