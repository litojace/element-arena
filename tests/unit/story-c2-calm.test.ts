/**
 * Chapter 2 with Reduce motion on, where a picture that comes is there from
 * the start unless it is `always` (timed-picture.ts). What it leaves out is
 * listed for every chapter in story-comic-calm.test.ts.
 */
import { expect, it } from "vitest";
import { iceAt } from "../../apps/client/src/story/comic/chapters/chapter-2-waters";
import { comicById } from "../../apps/client/src/story/comic/comics";

it("shows the wave before the ice it turns into, with Reduce motion too", () => {
  const [page] = comicById("ch2.slide")!.pages;
  const { waters, props } = page.panels[0];
  expect(waters!.map(({ of, always }) => [of, always])).toEqual([
    ["shallows-swell", true],
  ]);
  const ice = props!.map((p) => ["picture" in p && p.picture, p.always]);
  expect(ice).toEqual([["shallows-slide", true]]);
});

it("freezes the wave where it stands, at its full height", () => {
  const [page] = comicById("ch2.slide")!.pages;
  const { waters, props } = page.panels[0];
  const [{ x, bottom, size = 1, lands, stops }] = waters!;
  const [ice] = props!;
  expect(ice.spot).toEqual(iceAt({ x, bottom, size }).spot);
  expect([lands, stops]).toEqual([ice.at, ice.at]);
});
