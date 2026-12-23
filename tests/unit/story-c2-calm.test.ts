/**
 * Chapter 2 with Reduce motion on: what a line is about is seen before it
 * goes. A picture that leaves is otherwise never there at all
 * (timed-picture.ts), and "You popped those bubbles" is said beside none.
 */
import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";

const PANELS = COMICS.filter((c) => c.id.startsWith("ch2.")).flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel) => ({ at: `${comic.id}/${page.id}`, panel })),
  ),
);

/** Its props that go away and are never seen with Reduce motion on. */
const unseen = (panel: ComicPanel) =>
  (panel.props ?? []).flatMap((p) =>
    "picture" in p && p.until !== undefined && !p.always ? [p.picture] : [],
  );

const propOf = (at: string, picture: string) =>
  PANELS.find((p) => p.at === at)!.panel.props!.find(
    (p) => "picture" in p && p.picture === picture,
  )!;

describe("chapter 2 with Reduce motion on", () => {
  it("leaves out only what is motion itself: spray, a ring, a light's first flicker", () => {
    expect(
      PANELS.flatMap(({ at, panel }) =>
        unseen(panel).map((picture) => `${at}: ${picture}`),
      ),
    ).toEqual([
      "ch2.opening/tidefin: shallows-spray",
      "ch2.marsh/half-right: shallows-ring",
      "ch2.idol/halt: shallows-spray",
      "ch2.ending/one-more-go: shallows-spray",
      "ch2.ending/in-the-dark: shallows-glow",
    ]);
  });

  it("shows the wave before the ice it turns into", () => {
    expect(propOf("ch2.slide/made-a-slide", "shallows-slide")).toMatchObject({
      always: true,
    });
  });
});
