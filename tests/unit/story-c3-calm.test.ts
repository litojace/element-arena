/**
 * Chapter 3 with Reduce motion on: what a page is about is seen before it
 * goes. A thing that leaves is otherwise never there at all
 * (timed-picture.ts), and "Was I that rock?" is said beside no rock.
 */
import { describe, expect, it } from "vitest";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { CHAPTER_3_OPENING } from "../../apps/client/src/story/comic/chapters/chapter-3-opening";
import { CHAPTER_3_ROW } from "../../apps/client/src/story/comic/chapters/chapter-3-row";

/** The pictures that go away in a comic, and whether they are seen to with
 *  Reduce motion on. */
const leaving = (comic: Comic) =>
  comic.pages
    .flatMap((page) => page.panels)
    .flatMap((panel) => panel.props ?? [])
    .flatMap((p) =>
      "picture" in p && p.until !== undefined
        ? [[p.picture, !!p.always] as const]
        : [],
    );

describe("chapter 3 with Reduce motion on", () => {
  it("shows the rock that turns out to be Shadopus", () => {
    expect(Object.fromEntries(leaving(CHAPTER_3_ROW))).toEqual({
      "gardens-rock": true,
      "gardens-rock-ink": true,
    });
  });

  it("shows the lantern lit until a copy blows it out", () => {
    expect(Object.fromEntries(leaving(CHAPTER_3_OPENING))).toMatchObject({
      "gardens-lantern-lit": true,
      "gardens-flame": true,
    });
  });
});
