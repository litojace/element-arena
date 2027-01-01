// The story's pages with a villager (a pet's body) on them, and who is close
// enough there to touch or hold something.
import { COILWORKS_RESIDENTS } from "../../../apps/client/src/story/comic/cast/coilworks-residents";
import { DRIFTDOCK } from "../../../apps/client/src/story/comic/cast/driftdock";
import { GARDENS_PEOPLE } from "../../../apps/client/src/story/comic/cast/gardens-people";
import { HEARTHHOLLOW_PEOPLE } from "../../../apps/client/src/story/comic/cast/hearthhollow-people";
import { HEIGHTS_RESIDENTS } from "../../../apps/client/src/story/comic/cast/heights-residents";
import { PROMENADE_PEOPLE } from "../../../apps/client/src/story/comic/cast/promenade-people";
import { VILLAGERS } from "../../../apps/client/src/story/comic/cast/villagers";
import type {
  Comic,
  ComicPage,
  ComicPanel,
  PanelSpot,
} from "../../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../../apps/client/src/story/comic/comics";

const VILLAGER_IDS: ReadonlySet<string> = new Set(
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

export interface VillagerPage {
  comic: Comic;
  /** From 1, as a reader counts. */
  number: number;
  page: ComicPage;
  villagers: string[];
}

export const VILLAGER_PAGES: readonly VillagerPage[] = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page, i) => {
    const villagers = [
      ...new Set(page.panels.flatMap((p) => p.actors.map((a) => a.who))),
    ].filter((who) => VILLAGER_IDS.has(who));
    return villagers.length ? [{ comic, number: i + 1, page, villagers }] : [];
  }),
);

/** A page's width over its height, about. */
const PAGE_SHAPE = 2.5;

/** What each villager of a panel has, stands on or may touch, in words. */
function contacts(panel: ComicPanel, shape: number): string[] {
  const reach = (s: PanelSpot) => (s.height * 0.55) / shape;
  const near = (a: PanelSpot, b: PanelSpot) =>
    Math.abs(a.x - b.x) < reach(a) + reach(b) &&
    a.bottom < b.bottom + b.height &&
    b.bottom < a.bottom + a.height;
  return panel.actors.flatMap((a, i) => {
    if (!VILLAGER_IDS.has(a.who)) return [];
    return [
      ...(a.has ? [`${a.who} has ${a.has.picture}`] : []),
      ...(a.on ? [`${a.who} on ${a.on}`] : []),
      ...panel.actors
        .filter(
          (b, j) =>
            j !== i &&
            (j > i || !VILLAGER_IDS.has(b.who)) &&
            a.layer === b.layer &&
            near(a.spot, b.spot),
        )
        .map((b) => `${a.who} by ${b.who}`),
    ];
  });
}

export function contactsOn({ page }: VillagerPage): string[] {
  const all = page.panels.reduce((sum, p) => sum + p.width, 0);
  return [
    ...new Set(
      page.panels.flatMap((p) => contacts(p, (PAGE_SHAPE * p.width) / all)),
    ),
  ];
}
