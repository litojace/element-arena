/**
 * Chapter 3 with Reduce motion on: what a page is about is seen before it
 * goes. A picture that leaves is otherwise never there at all
 * (timed-picture.ts), and "Was I that rock?" is said beside no rock.
 */
import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";

const PANELS = COMICS.filter((c) => c.id.startsWith("ch3.")).flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel) => ({ at: `${comic.id}/${page.id}`, panel })),
  ),
);

/** Its props that go away and are never seen with Reduce motion on. */
const unseen = (panel: ComicPanel) =>
  (panel.props ?? []).flatMap((p) =>
    "picture" in p && p.until !== undefined && !p.always ? [p.picture] : [],
  );

describe("chapter 3 with Reduce motion on", () => {
  it("leaves out only what is motion itself: a boat's wake, a yawn going by", () => {
    expect(
      PANELS.flatMap(({ at, panel }) =>
        unseen(panel).map((picture) => `${at}: ${picture}`),
      ),
    ).toEqual([
      "ch3.opening/gardens: gardens-boat-wake",
      "ch3.yawn/nobody-finished: gardens-yawn",
    ]);
  });
});
