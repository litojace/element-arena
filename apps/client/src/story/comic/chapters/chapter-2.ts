/** What every comic of chapter 2, "Tide's Out", has in common. */
import type { Comic, ComicPage, ComicPlace } from "../comic-types";

export const chapter2 = (
  id: string,
  place: ComicPlace,
  pages: ComicPage[],
): Comic => ({
  id: `ch2.${id}`,
  place,
  element: "water",
  kicker: "story.ch2.kicker",
  title: "story.ch2.title",
  pages,
});
