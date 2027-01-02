// The film's pictures are on the device before it may come
// (apps/client/src/story/story-ahead.ts): each one it draws, its moving
// water, fire and steam too. Those were 1.6 MB asked for one after another
// once it was being made, and it missed its moment (2 Jan 2027).
import { expect, it } from "vitest";
import { pictureUrl } from "../../apps/client/src/story/comic/scenery/pictures";
import { sceneryOf } from "../../apps/client/src/story/comic/comic-backdrops";
import { PREMIERE_FILM } from "../../apps/client/src/story/premiere/film";
import { premierePictures } from "../../apps/client/src/story/premiere/premiere";
import { TITLE_PICTURES } from "../../apps/client/src/story/premiere/title";

const files = premierePictures().map(({ src }) => src);

it("every picture of the film and its title, once", () => {
  for (const name of [...sceneryOf(PREMIERE_FILM), ...TITLE_PICTURES])
    expect(files).toContain(pictureUrl(name));
  expect(files.filter((src) => !src)).toEqual([]);
  expect(new Set(files).size).toBe(files.length);
});
it("and the sheet of every water it plays", () => {
  const waters = PREMIERE_FILM.pages.flatMap((page) =>
    page.panels.flatMap(({ waters = [] }) => waters.map(({ of }) => of)),
  );
  expect(waters.length).toBeGreaterThan(0);
  for (const water of waters)
    expect(files.some((src) => src.includes(`/${water}`))).toBe(true);
});
