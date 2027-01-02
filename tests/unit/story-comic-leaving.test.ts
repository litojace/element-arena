/**
 * On Low graphics the cast are stills of how the panel ends. Who comes later
 * isn't there from the start (three Echoes stood on the roof before the surge
 * that wakes them, 1 Jan), and one a line speaks of stays till it leaves.
 */
import { describe, expect, it } from "vitest";
import { restCast } from "../../apps/client/src/story/comic/cast-shadow";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  actorFrame,
  ECHO_ALPHA,
  fadeInStills,
} from "../../apps/client/src/story/comic/comic-timing";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";
import { fadeStill } from "../../apps/client/src/story/comic/panel-nodes";

const one = (more: Partial<ComicActor>): ComicActor => ({
  who: "tidefin",
  pose: "idle",
  spot: { x: 50, bottom: 10, height: 35 },
  ...more,
});

describe("the fade of a still (comic-timing.ts fadeInStills)", () => {
  it("has none for somebody there all along", () => {
    expect(fadeInStills(one({}))).toBeUndefined();
    expect(fadeInStills(one({ leaves: { at: 900, ms: 400 } }))).toBeUndefined();
  });
  it("comes when its figure does", () => {
    expect(fadeInStills(one({ comes: { at: 2300, ms: 500 } }))).toEqual({
      at: 2300,
      ms: 500,
      there: 0,
    });
  });
  it("is there as soon as its figure is up, or down", () => {
    expect(fadeInStills(one({ rise: { at: 2200, ms: 300 } }))).toEqual({
      at: 2200,
      ms: 150,
      there: 0,
    });
    expect(fadeInStills(one({ fall: { at: 1150, ms: 450 } }))).toEqual({
      at: 1400,
      ms: 200,
      there: 0,
    });
  });
  it("is there as its figure gets to its spot from outside the picture", () => {
    const late = { at: 1700, ms: 300, there: 0 };
    const legs = [{ at: 500, ms: 1500, to: { x: 0, up: 0 } }];
    for (const comesIn of [
      { walkIn: { from: 52, at: 500, ms: 1500 } },
      { begins: { x: -49 }, legs },
      { begins: { up: 92 }, legs },
      { begins: { up: -35 }, legs, noShadow: "behind a thing" },
    ] as const)
      expect(fadeInStills(one(comesIn as Partial<ComicActor>))).toEqual(late);
  });
  it("is there all along if its figure is seen from the start", () => {
    const legs = [{ at: 500, ms: 1500, to: { x: 0, up: 0 } }];
    for (const goesAbout of [
      { walkIn: { from: 40, ms: 900 } },
      { begins: { x: -40, up: 30 }, legs },
      { begins: { up: -20 }, legs, noShadow: "behind a thing" },
      // (It walks off and comes back.)
      { legs: [{ at: 500, ms: 900, to: { x: 60 } }, ...legs] },
    ])
      expect(
        fadeInStills(one(goesAbout as Partial<ComicActor>)),
      ).toBeUndefined();
  });
  it("is there at a time of its own, if its page gives one", () => {
    const stillComes = { at: 4200, ms: 500 };
    for (const a of [{}, { comes: { at: 2000, ms: 500 } }])
      expect(fadeInStills(one({ ...a, stillComes }))).toEqual({
        ...stillComes,
        there: 0,
      });
  });
  it("goes when its figure does, if a line speaks of it", () => {
    const leaves = { at: 900, ms: 400, inStills: true } as const;
    expect(fadeInStills(one({ echo: true, leaves }))).toEqual({
      at: 900,
      ms: 400,
      there: ECHO_ALPHA,
    });
  });
  it("or at a time of its own, once its line is read", () => {
    const leaves = { at: 900, ms: 400, inStills: { at: 3000, ms: 700 } };
    expect(fadeInStills(one({ leaves }))).toMatchObject({ at: 3000, ms: 700 });
  });
  it("is its picture's for somebody of a layer", () => {
    const comes = { at: 900, ms: 700 };
    expect(fadeInStills(one({ layer: "mid", comes }))).toBeUndefined();
  });

  it("no figure of any comic does both: a still has one fade", () => {
    const both = COMICS.flatMap((c) =>
      c.pages.flatMap((p) =>
        p.panels.flatMap(({ actors }) =>
          actors
            .filter((a) => a.leaves && !a.layer)
            .filter((a) => a.comes ?? a.rise ?? a.fall)
            .map((a) => `${c.id}/${p.id}: ${a.who}`),
        ),
      ),
    );
    expect(both).toEqual([]);
  });
  it("nor comes in any other way if its still is to go", () => {
    const both = COMICS.flatMap((c) =>
      c.pages.flatMap((p) =>
        p.panels.flatMap(({ actors }) =>
          actors
            .filter((a) => a.leaves?.inStills)
            .filter((a) => fadeInStills({ ...a, leaves: undefined }))
            .map((a) => `${c.id}/${p.id}: ${a.who}`),
        ),
      ),
    );
    expect(both).toEqual([]);
  });

  it("nobody in a lantern's light has one: the shadow they throw would stay", () => {
    const fading = COMICS.flatMap((c) =>
      c.pages.flatMap((p) =>
        p.panels.flatMap(({ actors }) =>
          actors
            .filter((a) => a.lamp !== undefined && fadeInStills(a))
            .map((a) => `${c.id}/${p.id}: ${a.who}`),
        ),
      ),
    );
    expect(fading).toEqual([]);
  });
  it("with Reduce motion a live figure shows by the same fade, and never blinks", () => {
    const still = (a: ComicActor, ms: number) =>
      actorFrame(a, ms, ms - 16, () => true, true).alpha;
    for (const moves of [
      { rise: { at: 2200, ms: 300 } },
      { fall: { at: 1150, ms: 450 } },
      { comes: { at: 2300, ms: 500 } },
      { walkIn: { from: 52, ms: 1500 } },
      { stillComes: { at: 200, ms: 300 } },
    ]) {
      const a = one(moves),
        { at, ms } = fadeInStills(a)!;
      expect(still(a, at)).toBe(0);
      expect(still(a, at + ms / 2)).toBeCloseTo(0.5);
      expect(still(a, at + ms)).toBe(1);
    }
  });
  it("but stands there from the start if what brings it does", () => {
    const stillComes = { at: 2700, ms: 500, lowOnly: true } as const;
    const a = one({ begins: { x: -60 }, stillComes });
    expect(actorFrame(a, 0, -16, () => true, true).alpha).toBe(1);
  });
});

/** An element that only keeps what is set on it. */
function bareNode() {
  const classes = new Set<string>();
  const style = new Map<string, string>();
  const node = {
    classList: classes,
    style: { setProperty: (name: string, v: string) => style.set(name, v) },
  } as unknown as HTMLCanvasElement;
  return { node, classes, style };
}

it("the shape a figure throws comes and goes with it (cast-shadow.ts)", () => {
  const thrown = (more: Partial<ComicActor>) => {
    const { node, classes, style } = bareNode();
    restCast(node, one(more));
    return [classes.has("is-fading"), style.get("--go"), style.get("--there")];
  };
  expect(thrown({})).toEqual([false, undefined, undefined]);
  expect(thrown({ comes: { at: 2300, ms: 500 } })).toEqual([
    true,
    "2300ms",
    "0.000",
  ]);
  expect(thrown({ leaves: { at: 900, ms: 400, inStills: true } })).toEqual([
    true,
    "900ms",
    "1.000",
  ]);
});

it("a still's element has its fade (panel-nodes.ts fadeStill)", () => {
  const { node, classes, style } = bareNode();
  fadeStill(node, { at: 900, ms: 400 }, 0.5);
  expect([...classes]).toEqual(["is-fading"]);
  expect(Object.fromEntries(style)).toEqual({
    "--there": "0.500",
    "--go": "900ms",
    "--over": "400ms",
  });
});
