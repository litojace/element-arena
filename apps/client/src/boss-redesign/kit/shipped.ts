// The pages that ship as pictures: ../painted/<page>.webp, and where each
// piece lies on it in <page>.json. scripts/boss-redesign/pictures.ts makes
// both from the drawings; tests/unit/boss-pictures.test.ts fails when a
// drawing changed since.
import type { PageMap, PagePicture } from "./page";

const urls = import.meta.glob<string>("../painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const maps = import.meta.glob<PageMap>("../painted/*.json", {
  eager: true,
  import: "default",
});

/** A page's picture, if it has been made ("cragmuff-crowned-raid"). */
export function shippedPage(page: string): PagePicture | undefined {
  const url = urls[`../painted/${page}.webp`],
    map = maps[`../painted/${page}.json`];
  return url && map ? { url, ...map } : undefined;
}
