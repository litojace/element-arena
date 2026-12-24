/**
 * Comics this build doesn't have yet: chapter 1 filled up to `total` with
 * copies of its opening after its first stage. The lists that hold a
 * chapter's comics are tried at the longest any chapter has.
 */
import { STORY_CHAPTERS } from "../../../packages/shared/src/story/catalog";
import { COMICS } from "../../../apps/client/src/story/comic/comics";
import type { Comic } from "../../../apps/client/src/story/comic/comic-types";

const FIRST = new Set<string>(STORY_CHAPTERS[0].stages.map(({ id }) => id));
const isFirstChapters = ({ place }: Comic) =>
  FIRST.has("before" in place ? place.before : place.after);

export function fillComics(total: number) {
  const [opening] = COMICS;
  for (let n = COMICS.filter(isFirstChapters).length + 1; n <= total; n++)
    (COMICS as Comic[]).push({
      ...opening,
      id: `more-${n}`,
      place: { after: "c1-t1" },
    });
}
