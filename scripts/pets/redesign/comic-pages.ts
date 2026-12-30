// Every story page with a villager (a pet's body) on it, by comic.
//   npx tsx scripts/pets/redesign/comic-pages.ts
import { COILWORKS_RESIDENTS } from "../../../apps/client/src/story/comic/cast/coilworks-residents";
import { DRIFTDOCK } from "../../../apps/client/src/story/comic/cast/driftdock";
import { GARDENS_PEOPLE } from "../../../apps/client/src/story/comic/cast/gardens-people";
import { HEARTHHOLLOW_PEOPLE } from "../../../apps/client/src/story/comic/cast/hearthhollow-people";
import { HEIGHTS_RESIDENTS } from "../../../apps/client/src/story/comic/cast/heights-residents";
import { PROMENADE_PEOPLE } from "../../../apps/client/src/story/comic/cast/promenade-people";
import { VILLAGERS } from "../../../apps/client/src/story/comic/cast/villagers";
import { COMICS } from "../../../apps/client/src/story/comic/comics";

const villagers = new Set(
  [
    VILLAGERS,
    DRIFTDOCK,
    GARDENS_PEOPLE,
    HEIGHTS_RESIDENTS,
    PROMENADE_PEOPLE,
    HEARTHHOLLOW_PEOPLE,
    COILWORKS_RESIDENTS,
  ].flatMap((cast) => Object.keys(cast)),
);
let comics = 0,
  pages = 0;
for (const [id, comic] of Object.entries(COMICS)) {
  const found = comic.pages.flatMap((page, i) => {
    const here = [...JSON.stringify(page).matchAll(/"who":"([^"]+)"/g)]
      .map(([, who]) => who!)
      .filter((who) => villagers.has(who));
    return here.length ? [`${i + 1} (${[...new Set(here)].join(", ")})`] : [];
  });
  if (!found.length) continue;
  comics++;
  pages += found.length;
  console.log(`${id}: ${found.join(" · ")}`);
}
console.log(
  `${pages} pages in ${comics} of ${Object.keys(COMICS).length} comics`,
);
