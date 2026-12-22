/**
 * How a small Keeper looks in each thing it does (docs/den-keepers.md, "How
 * they get about"): at rest, from the front as it turns, walking, crawling,
 * melted, in its bubble, on a wall, behind a curtain. All of them wait in
 * its markup and one shows at a time; puppet.ts changes them over. In each,
 * `.dk-in` moves with the way gone (gait-play.ts) and `.dk-do` with what it
 * does (acts.ts), so neither fights the other.
 */
import type { BodyId } from "./who";
import { figureMarkup } from "./figure";
import { HABITS } from "./habits";
import type { Way } from "./moves/gaits";
import { partMarkup } from "./pictures";
import type { RestingView } from "./rooms/slots";

/** At rest (rooms/slots.ts), turning, or on its way. */
export type View = RestingView | "front" | "walk" | "crawl" | "flow";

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
  part("wall-stain") +
  `<span class="dk-late">${part("wall-eyes")}${part("wall-blink", "dk-face")}</span>`;
const lookingOut = (part: Draw) =>
  part("body") + part("blink", "dk-face") + part("tap", "dk-face");

const VIEWS: Record<BodyId, Partial<Record<View, (part: Draw) => string>>> = {
  grumblecrag: { front: (p) => p("turning"), walk: (p) => p("walk") },
  tidewyrm: {
    bubble: (p) =>
      p("bubble") + p("bubble-blink", "dk-face") + p("bubble-tap", "dk-face"),
  },
  gloomshade: {
    front: (p) => p("turning"),
    flow: (p) => p("flow"),
    wall: inkOnWall,
    peek: lookingOut,
  },
  somnara: { front: (p) => p("turning"), walk: (p) => p("walk") },
  prismatail: {
    front: (p) => p("turning"),
    crawl: (p) =>
      p("crawl-horns") + p("crawl") + p("crawl-ripple", "dk-ripple"),
  },
  emberwing: { front: (p) => p("turning") },
  fizz: { front: (p) => p("turning") },
  crackle: { front: (p) => p("turning") },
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
        draw((part, cls = "") =>
          partMarkup(id, part, cls, HABITS[id].pivots?.[part]),
        ),
      ),
    )
    .join("");

/** The tub while its bather is out. */
export const seatMarkup = (id: BodyId) =>
  partMarkup(id, "back", "") + partMarkup(id, "front", "");
