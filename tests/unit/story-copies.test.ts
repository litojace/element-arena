// Chapter 3's clue: Inkpurr's copies cast no shadow, whoever's face they
// wear. The one with a shadow is the real one (docs/story/chapter-3.md).
import { expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

const isCopy = (a: ComicActor) => a.who === "inkpurrCopy" || a.copy === true;

it("no copy casts a shadow, in any comic", () => {
  const copies = COMICS.flatMap((comic) =>
    comic.pages.flatMap((page) =>
      page.panels.flatMap((panel) =>
        panel.actors
          .filter(isCopy)
          .map((a) => ({ at: `${comic.id} ${page.id}: ${a.who}`, a })),
      ),
    ),
  );
  expect(copies.some(({ a }) => a.copy)).toBe(true);
  expect(
    copies
      .filter(({ a }) => !a.noShadow || a.lamp !== undefined)
      .map(({ at }) => at),
  ).toEqual([]);
});

// Its raid's own shadow piece is him turned round on the floor, not laid down
// on it: here the lantern throws his shape, as it does his friends'.
it("the real one's shadow, in the lantern's light, is thrown by it and clear", () => {
  const shadow = COMICS.find(({ id }) => id === "ch3.shadow")!;
  const real = shadow.pages.flatMap((page) =>
    page.panels.flatMap((panel) =>
      panel.actors
        .filter((a) => a.who === "inkpurr" && !a.on)
        .map((a) => ({ at: page.id, a })),
    ),
  );
  expect(real.length).toBeGreaterThan(4);
  expect(
    real
      .filter(({ a }) => a.lamp === undefined || !a.clearShadow || a.light)
      .map(({ at }) => at),
  ).toEqual([]);
});
