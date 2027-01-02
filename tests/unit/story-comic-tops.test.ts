// The tops somebody is up on are one list (tops.ts): painted in a backdrop, or
// a prop's own. What stands there is measured on the page by comic-feet.ts.
import { describe, expect, it } from "vitest";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type { Backdrop } from "../../apps/client/src/story/comic/backdrops/backdrop";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { topsOf, topUnder } from "../../apps/client/src/story/comic/tops";

const rock = {
  picture: "sandstorm-rock",
  spot: { x: 30, bottom: 10, height: 100 },
};

/** Listed things somebody is in, not up on a top of. */
const INSIDE = ["the coil of rope", "the pond"];

describe("the tops somebody is up on", () => {
  it("finds a prop's top where the prop stands, by its name", () => {
    expect(topsOf("the rock", undefined, [rock])).toEqual([
      { back: expect.closeTo(102.8), front: expect.closeTo(87.2) },
    ]);
    expect(topsOf("its log", undefined, [rock])).toEqual([]);
    expect(topsOf(undefined, undefined, [rock])).toEqual([]);
  });
  it("finds the tread of a stair the feet are on", () => {
    const { floor } = BACKDROPS["high-steps-stair"] as Backdrop;
    const treads = topsOf("the stair", floor);
    expect(topUnder(treads, 15.3)?.back).toBe(17);
    expect(topUnder(treads, 44)?.back).toBe(44.5);
  });
  it("has a front edge under every back edge", () => {
    for (const [name, place] of Object.entries(BACKDROPS))
      for (const { what, tops } of (place as Backdrop).floor?.things ?? [])
        for (const { back, front } of tops ?? [])
          expect(back, `${what}, ${name}`).toBeGreaterThan(front);
  });
  // A rock 4% of its figure's height deep had both feet on it, and still it
  // looked as if it hovered (1 Jan): paint such a top deeper.
  it("has props deep enough for two feet", () => {
    const thin = COMICS.flatMap((c) =>
      c.pages.flatMap((p) =>
        p.panels.flatMap(({ actors = [], props }) =>
          actors.flatMap((a) =>
            topsOf(a.on, undefined, props)
              .filter((t) => t.back - t.front < a.spot.height * 0.06)
              .map(() => `${a.who} on ${a.on}, ${c.id} ${p.id}`),
          ),
        ),
      ),
    );
    expect(thin).toEqual([]);
  });
  // A name that no list has is no check at all: the boulder of ice was one.
  it("knows the top of everybody up on a thing its place lists", () => {
    const unknown = COMICS.flatMap((c) =>
      c.pages.flatMap((p) =>
        p.panels.flatMap(({ backdrop, actors = [], props }) => {
          const { floor } = BACKDROPS[backdrop] as Backdrop;
          const listed = new Set(
            floor?.things
              ?.map((t) => t.what)
              .filter((what) => !INSIDE.includes(what)),
          );
          return actors
            .filter((a) => a.on && listed.has(a.on) && !a.lies && !a.floats)
            .filter((a) => !topsOf(a.on, floor, props).length)
            .map((a) => `${a.who} on ${a.on}, ${c.id} ${p.id}`);
        }),
      ),
    );
    expect(unknown).toEqual([]);
  });
});
