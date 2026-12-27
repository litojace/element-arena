/**
 * What the demo does to the comic before it opens (scripts/comic-clip's
 * BEFORE, told plan.json): cut to its pages, or to a page a speaker for the
 * casting clip, with each bubble and page timed for its voices. Only the
 * comic in this page's memory changes, never the game's data.
 */
import { comicById } from "../../apps/client/src/story/comic/comics";
import { panelMs } from "../../apps/client/src/story/comic/comic-timing";
import type {
  ComicBubble,
  ComicPage,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";
import { t } from "../../apps/client/src/i18n";

type Words = ComicBubble["line"];
interface Spoken {
  id: string;
  ms: number;
}
interface Plan {
  mode: "scene" | "casting";
  voiceAfter: number;
  breath: number;
  pageAfter: number;
  scene: Record<string, Spoken[]>;
  casting: Record<string, Spoken[]>;
}
/** `T` with nothing read-only, all the way down. */
type Open<T> = { -readonly [K in keyof T]: Open<T[K]> };

const ms = (panel: ComicPanel) => panelMs(panel, (key) => t(key as never));

/** The page's bubbles, and it, wait for its voices; what that added. */
function waitFor(page: ComicPage, spoken: readonly Spoken[], plan: Plan) {
  const panel = page.panels[0] as Open<ComicPanel>;
  const was = ms(panel as ComicPanel);
  const bubbles = panel.bubbles ?? [];
  let free = 0;
  const starts = spoken.map((line, i) => {
    const own = bubbles[i]?.at ?? panel.captionAt ?? 0;
    const at = Math.round(Math.max(own, free));
    if (bubbles[i]) bubbles[i].at = at;
    free = at + plan.voiceAfter + line.ms + plan.breath;
    return { id: line.id, own, at };
  });
  const over = free - plan.breath + plan.pageAfter;
  panel.ms = Math.max(panel.ms, over);
  return { page: page.id, was, now: ms(panel as ComicPanel), over, starts };
}

const pageOf = (comic: string, page: string) => {
  const found = comicById(comic)?.pages.find((p) => p.id === page);
  if (!found) throw new Error(`before: ${comic} has no page "${page}"`);
  return structuredClone(found) as Open<ComicPage>;
};

/** A page with one speaker, one line and its name in the game's lettering. */
function castPage(
  id: string,
  [comic, page]: [string, string],
  name: string,
  change: (panel: Open<ComicPanel>) => void,
) {
  const made = pageOf(comic, page);
  made.id = id;
  made.panels = [made.panels[0]];
  const panel = made.panels[0];
  panel.cues = [];
  panel.sounds = [
    { text: name, x: 24, bottom: 9, tilt: -3, size: "loud", at: 150 },
  ];
  change(panel);
  return made as ComicPage;
}

/** The one bubble of a casting page. */
const says = (
  who: ComicBubble["who"],
  line: Words,
  place: { left: number; right: number; top: number },
) => [{ who, line, ...place, at: 700 }];

const castPages = () => [
  castPage("cast-narrator", ["ch1.opening", "why"], "NARRATOR", (p) => {
    p.actors = [];
    p.caption = "story.ch1.opening.blocked";
    p.captionAt = 700;
  }),
  castPage("cast-wombolder", ["ch1.rump", "the-other-me"], "WOMBOLDER", (p) => {
    const own = p.actors[0];
    p.actors = [{ ...own, spot: { x: 64, bottom: -6, height: 66 } }];
    p.bubbles = says("wombolder", "story.ch1.rump.charm", {
      left: 6,
      right: 52,
      top: 14,
    });
  }),
  castPage("cast-terradon", ["ch1.askWhy", "holding"], "TERRADON", (p) => {
    p.actors[0].facing = "down";
    p.actors[0].noShadow = "cut off";
    p.actors[0].spot = { x: 64, bottom: -6, height: 66 };
    p.camera = {
      from: { x: 0, y: 0, zoom: 1.04 },
      to: { x: 0, y: 0, zoom: 1.1 },
      ms: 5000,
    };
    p.bubbles = says("terradon", "story.ch1.askWhy.ask", {
      left: 6,
      right: 52,
      top: 14,
    });
  }),
  castPage("cast-cragmuff", ["ch1.goodWhile", "never-me"], "CRAGMUFF", (p) => {
    p.actors[0].spot = { x: 66, bottom: -10, height: 73 };
    p.bubbles = says("cragmuff", "story.ch1.goodWhile.neverMe", {
      left: 4,
      right: 58,
      top: 10,
    });
  }),
];

/** Returns each page's times, before and after. */
export function before(id: string, plan: Plan) {
  const comic = comicById(id) as Open<
    NonNullable<ReturnType<typeof comicById>>
  >;
  const lines = plan[plan.mode];
  comic.pages = (
    plan.mode === "casting"
      ? castPages()
      : comic.pages.filter((p) => p.id in lines)
  ) as typeof comic.pages;
  return comic.pages.map((p) => waitFor(p as ComicPage, lines[p.id], plan));
}
