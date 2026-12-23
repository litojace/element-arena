// Chapter 3's clue: Inkpurr's copies cast no shadow, whoever's face they
// wear. The one with a shadow is the real one (docs/story/chapter-3.md).
import { expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { FINALE_COMICS } from "../helpers/finale-comics";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

const isCopy = (a: ComicActor) => a.who === "inkpurrCopy" || a.copy === true;

it("no copy casts a shadow, in any comic", () => {
  const copies = [...COMICS, ...FINALE_COMICS].flatMap((comic) =>
    comic.pages.flatMap((page) =>
      page.panels.flatMap((panel) =>
        panel.actors
          .filter(isCopy)
          .map((a) => ({ at: `${comic.id} ${page.id}: ${a.who}`, a })),
      ),
    ),
  );
  expect(copies.some(({ a }) => a.copy)).toBe(true);
  expect(copies.filter(({ a }) => !a.noShadow).map(({ at }) => at)).toEqual([]);
});
