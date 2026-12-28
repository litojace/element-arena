/**
 * Chapter 2 with Reduce motion on, where a picture that comes is there from
 * the start unless it is `always` (timed-picture.ts). What it leaves out is
 * listed for every chapter in story-comic-calm.test.ts.
 */
import { expect, it } from "vitest";
import { comicById } from "../../apps/client/src/story/comic/comics";

it("shows the wave before the ice it turns into, with Reduce motion too", () => {
  const [page] = comicById("ch2.slide")!.pages;
  const timing = page.panels[0].props!.map((p) => [
    "picture" in p ? p.picture : undefined,
    p.always,
  ]);
  expect(timing).toEqual([
    ["shallows-wave", true],
    ["shallows-slide", true],
  ]);
});
