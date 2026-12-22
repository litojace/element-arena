/**
 * How a small Keeper looks in each thing it does (docs/den-keepers.md, "How
 * they get about"): at rest, from the front as it turns, walking, crawling,
 * melted, in its bubble, on a wall, behind a curtain. All of them wait in
 * its markup and one shows at a time; puppet.ts changes them over.
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import { figureMarkup } from "./figure";
import { ALONG, type Way } from "./moves/gaits";
import { partMarkup } from "./pictures";

export type View =
  "rest" | "front" | "walk" | "crawl" | "flow" | "bubble" | "wall" | "peek";

/** What it looks like going each way; null: out of sight. */
export const VIEW_OF: Record<Exclude<Way, "mount">, View | null> = {
  walk: "walk",
  step: "walk",
  crawl: "crawl",
  climb: "wall",
  flow: "flow",
  seep: "wall",
  hide: null,
  fly: "rest",
  bounce: "bubble",
  scoot: "rest",
};

type Draw = (name: string, cls?: string) => string;
const turning = (cls: string, inner: string) =>
  `<span class="dk-bend ${cls}">${inner}</span>`;

const snailOnWall = (part: Draw) =>
  `<span class="dk-cast">${turning("is-shell", part("wall-shade"))}${turning("is-tail", part("wall-tail-shade"))}</span>` +
  turning(
    "is-tail",
    part("wall-tail") + part("wall-tail-ripple", "dk-ripple"),
  ) +
  turning(
    "is-fore",
    part("wall-stalk-l") +
      part("wall-stalk-r") +
      part("wall-fore") +
      part("wall-fore-ripple", "dk-ripple"),
  ) +
  turning("is-shell", part("wall-shell") + part("wall-rainbow", "dk-face"));
const inkOnWall = (part: Draw) =>
  part("wall-stain") +
  `<span class="dk-late">${part("wall-eyes")}${part("wall-blink", "dk-face")}</span>`;
const lookingOut = (part: Draw) =>
  part("body") + part("blink", "dk-face") + part("tap", "dk-face");

const VIEWS: Record<
  RaidBossId,
  Partial<Record<View, (part: Draw) => string>>
> = {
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
    crawl: (p) => p("crawl"),
    wall: snailOnWall,
  },
  emberwing: { front: (p) => p("turning") },
  "storm-twins": { front: (p) => p("turning") },
};

const view = (name: View, inner: string) =>
  `<span class="dk-view" data-view="${name}"><span class="dk-in">${inner}</span></span>`;

/** Every view of a Keeper, none of them shown yet. */
export const viewsMarkup = (id: RaidBossId) =>
  view("rest", figureMarkup(id, { floats: ALONG[id] === "fly" })) +
  (Object.entries(VIEWS[id]) as [View, (part: Draw) => string][])
    .map(([name, draw]) =>
      view(
        name,
        draw((part, cls = "") => partMarkup(id, part, cls)),
      ),
    )
    .join("");

/** The tub while its bather is out. */
export const seatMarkup = (id: RaidBossId) =>
  partMarkup(id, "back", "") + partMarkup(id, "front", "");
