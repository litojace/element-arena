/**
 * How a small Keeper looks in each thing it does (docs/den-keepers.md, "How
 * they get about"): at rest, walking, crawling, melted, in its bubble, on a wall, behind a curtain. All of them wait in
 * its markup and one shows at a time; puppet.ts changes them over. In each,
 * `.dk-in` moves with the way gone (gait-play.ts) and `.dk-do` with what it
 * does (acts.ts), so neither fights the other.
 */
import type { BodyId } from "./who";
import { figureMarkup, partOfHabit } from "./figure";
import type { KeeperSeat } from "./habits";
import type { Way } from "./moves/gaits";
import { partMarkup } from "./pictures";
import type { RestingView } from "./rooms/slots";

/** At rest (rooms/slots.ts), or on its way. */
export type View = RestingView | "walk" | "crawl" | "flow";

/** What it looks like going each way; null: out of sight. */
export const VIEW_OF: Record<Exclude<Way, "mount">, View | null> = {
  walk: "walk",
  step: "walk",
  crawl: "crawl",
  flow: "flow",
  seep: "wall",
  hide: null,
  fly: "rest",
  bounce: "bubble",
  scoot: "rest",
};

type Draw = (name: string, cls?: string) => string;
const inkOnWall = (part: Draw) =>
  part("wall-stain") + `<span class="dk-late">${part("wall-eyes")}</span>`;

const VIEWS: Record<BodyId, Partial<Record<View, (part: Draw) => string>>> = {
  grumblecrag: { walk: (p) => p("walk") },
  tidewyrm: {
    bubble: (p) => p("bubble"),
  },
  gloomshade: {
    flow: (p) => p("flow"),
    wall: inkOnWall,
    peek: (p) => p("body"),
  },
  somnara: { walk: (p) => p("walk") },
  prismatail: {
    crawl: (p) => p("crawl-horns") + p("crawl") + p("crawl-ripple"),
  },
  emberwing: {},
  fizz: {},
  crackle: {},
};

const view = (name: View, inner: string) =>
  `<span class="dk-view" data-view="${name}"><span class="dk-in"><span class="dk-do">${inner}</span></span></span>`;

/** Every view of a Keeper, none of them shown yet. */
export const viewsMarkup = (id: BodyId) =>
  view("rest", figureMarkup(id)) +
  (Object.entries(VIEWS[id]) as [View, (part: Draw) => string][])
    .map(([name, draw]) =>
      view(
        name,
        draw((part, cls) => partOfHabit(id, part, cls)),
      ),
    )
    .join("");

/** The tub while its bather is out, the cloud while its sleeper walks. */
export function seatMarkup(id: BodyId, { stays, loop }: KeeperSeat) {
  const parts = stays.map((name) => partMarkup(id, name)).join("");
  return loop
    ? `<span class="dk-group dk-${loop}"><span class="dk-group dk-doze">${parts}</span></span>`
    : parts;
}
