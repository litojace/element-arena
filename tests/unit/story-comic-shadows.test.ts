// Whoever stands in the picture has a shadow, or the data says why not
// (comic-types.ts NoShadow). Owner, 22 Dec: figures looked pasted on, some
// for a `noShadow` nobody could explain, some on a backdrop with no ground.
import { describe, expect, it } from "vitest";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type { Backdrop } from "../../apps/client/src/story/comic/backdrops/backdrop";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { FINALE_COMICS } from "../helpers/finale-comics";

const figures = [...COMICS, ...FINALE_COMICS].flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.flatMap((panel) =>
      panel.actors.map((actor) => ({
        where: `${comic.id}/${page.id}: ${actor.who}`,
        ground: (BACKDROPS[panel.backdrop] as Backdrop).ground,
        actor,
      })),
    ),
  ),
);

/** Chapters whose `noShadow`s still have to get their reasons. */
const UNEXPLAINED = /^ch[23]\./;

describe("a figure with no shadow", () => {
  it("says why", () => {
    const silent = figures.filter(
      ({ where, actor }) => actor.noShadow === true && !UNEXPLAINED.test(where),
    );
    expect(silent.map((f) => f.where)).toEqual([]);
  });

  it("is only called cut off with its feet out of the frame", () => {
    const whole = figures.filter(
      ({ actor }) => actor.noShadow === "cut off" && actor.spot.bottom >= 0,
    );
    expect(whole.map((f) => f.where)).toEqual([]);
  });

  it("says why on a backdrop with no ground, too", () => {
    const lost = figures.filter(
      ({ where, ground, actor }) =>
        ground === "none" &&
        !actor.noShadow &&
        actor.spot.bottom >= 0 &&
        !UNEXPLAINED.test(where),
    );
    expect(lost.map((f) => f.where)).toEqual([]);
  });
});
