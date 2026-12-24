/**
 * Comics this build doesn't have yet: `count` copies of chapter 1's opening
 * after its first stage, `more-1` on. A chapter has ten and more once it is
 * whole; the lists that hold them are tried at that length before.
 */
import { COMICS } from "../../../apps/client/src/story/comic/comics";
import type { Comic } from "../../../apps/client/src/story/comic/comic-types";

export function addComics(count: number) {
  const [opening] = COMICS;
  for (let n = 1; n <= count; n++)
    (COMICS as Comic[]).push({
      ...opening,
      id: `more-${n}`,
      place: { after: "c1-t1" },
    });
}
