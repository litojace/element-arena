/**
 * A chapter's list of comics at a set length, however many chapter 1 has in
 * this build: its opening, then copies of it after its first stage, `more-1`
 * on. The lists that hold them are tried at the longest a chapter gets.
 */
import { COMICS } from "../../../apps/client/src/story/comic/comics";
import type { Comic } from "../../../apps/client/src/story/comic/comic-types";

export function listComics(total: number) {
  const [opening] = COMICS;
  const copies = Array.from({ length: total - 1 }, (_, n): Comic => ({
    ...opening,
    id: `more-${n + 1}`,
    place: { after: "c1-t1" },
  }));
  (COMICS as Comic[]).splice(0, COMICS.length, opening, ...copies);
}
