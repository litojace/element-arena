/**
 * What the demo does to the comic before it opens (scripts/comic-clip's
 * BEFORE, told plan.json): cut to a clip's pages, or to a page a speaker for
 * the casting clip, with each bubble and page timed for its voices. Only the
 * comic in this page's memory changes, never the game's data.
 */
import { comicById } from "../../apps/client/src/story/comic/comics";
import { panelMs } from "../../apps/client/src/story/comic/comic-timing";
import type {
  Comic,
  ComicBubble,
  ComicPage,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";
import { t } from "../../apps/client/src/i18n";

/** A line as plan.mjs times it. */
interface Spoken {
  id: string;
  ms: number;
  reaction: number;
}
/** A page of clips.json: one of the comic's, or a speaker's own. */
interface ClipPage {
  id: string;
  page?: string;
  cast?: keyof typeof CAST;
  label?: string;
  /** Where the label stands on one of the comic's pages, % from the left. */
  labelAt?: number;
  lines: Spoken[];
}
interface Plan {
  voiceAfter: number;
  pageAfter: number;
  pages: ClipPage[];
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
    // Answering across a page turn is as quick as on one page; a line that
    // takes its time on purpose (reaction 0) keeps the comic's own moment.
    const waits = i || line.reaction ? free + line.reaction : own;
    const at = Math.round(waits);
    if (bubbles[i]) bubbles[i].at = at;
    else panel.captionAt = at;
    free = at + plan.voiceAfter + line.ms;
    return { id: line.id, own, at };
  });
  const over = free + plan.pageAfter;
  panel.ms = Math.max(panel.ms, over);
  return { page: page.id, was, now: ms(panel as ComicPanel), over, starts };
}

function pageOf(comic: string, page: string) {
  const found = comicById(comic)?.pages.find((p) => p.id === page);
  if (!found) throw new Error(`before: ${comic} has no page "${page}"`);
  return structuredClone(found) as Open<ComicPage>;
}

type Sounds = NonNullable<Open<ComicPanel>["sounds"]>;
/** A word in the game's own lettering, up from the page's start. */
const lettering = (text: string, x: number, bottom: number): Sounds => [
  { text, x, bottom, tilt: -3, size: "loud", at: 100 },
];

/** The one bubble of a casting page. */
const says = (
  who: ComicBubble["who"],
  line: ComicBubble["line"],
  place: { left: number; right: number; top: number },
) => [{ who, line, ...place, at: 500 }];

/** Each speaker's own page: where it is from, and what changes on it. */
const CAST = {
  narrator: {
    from: ["ch1.opening", "why"],
    change(p: Open<ComicPanel>) {
      p.actors = [];
      p.caption = "story.ch1.opening.blocked";
      p.captionAt = 500;
    },
  },
  terradon: {
    from: ["ch1.askWhy", "holding"],
    change(p: Open<ComicPanel>) {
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
    },
  },
  cragmuff: {
    from: ["ch1.goodWhile", "never-me"],
    change(p: Open<ComicPanel>) {
      p.actors[0].spot = { x: 66, bottom: -10, height: 73 };
      p.bubbles = says("cragmuff", "story.ch1.goodWhile.neverMe", {
        left: 4,
        right: 58,
        top: 10,
      });
    },
  },
};

function made(clip: ClipPage, comic: string): ComicPage {
  const cast = clip.cast && CAST[clip.cast];
  const page = cast
    ? pageOf(cast.from[0], cast.from[1])
    : pageOf(comic, clip.page ?? clip.id);
  page.id = clip.id;
  if (cast) {
    page.panels = [page.panels[0]];
    const [panel] = page.panels;
    panel.cues = [];
    panel.sounds = [
      ...lettering(`${clip.cast!.toUpperCase()} ${clip.label ?? ""}`, 24, 9),
    ];
    cast.change(panel);
  } else if (clip.label)
    page.panels[0].sounds = lettering(clip.label, clip.labelAt ?? 6, 5);
  return page as ComicPage;
}

/** Returns each page's times, before and after. */
export function before(id: string, plan: Plan) {
  const comic = comicById(id) as Open<Comic> | undefined;
  if (!comic) throw new Error(`before: no comic "${id}"`);
  const pages = plan.pages.map((clip) => made(clip, id));
  comic.pages = pages as typeof comic.pages;
  return pages.map((page, i) => waitFor(page, plan.pages[i].lines, plan));
}
