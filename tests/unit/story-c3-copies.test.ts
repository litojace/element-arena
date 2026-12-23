/**
 * Inkpurr's copies in the garden show themselves once, in chapter 3's
 * opening. On every later page they have been there all along, so none may
 * pop up while the page is read.
 */
import { describe, expect, it } from "vitest";
import {
  BACKDROPS,
  type ComicBackdrop,
} from "../../apps/client/src/story/comic/backdrops";
import { COMICS } from "../../apps/client/src/story/comic/comics";

const arriving = (backdrop: ComicBackdrop) =>
  Object.values(BACKDROPS[backdrop].layers)
    .flat()
    .filter((p) => p.picture.startsWith("gardens-copy-") && p.at !== undefined);

describe("the copies in Inkwell Gardens", () => {
  it("arrive in the opening, and are there on every later page", () => {
    const pages = COMICS.filter((c) => c.id.startsWith("ch3.")).flatMap((c) =>
      c.pages.flatMap((page) =>
        page.panels
          .filter((panel) => arriving(panel.backdrop).length > 0)
          .map(() => `${c.id}/${page.id}`),
      ),
    );
    expect(pages).toEqual(["ch3.opening/gardens"]);
  });
});
