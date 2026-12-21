/**
 * The story mode's world map, a screen of its own over the Lobby, as
 * Raids and the Spire are (screens/raid-hall.ts; owner, 10 Dec 2026): the
 * burst of rays in the story's colour (--mode-story), the masthead with a
 * red Back, Map | Notebook. Opened from PLAY's Story tile (lobby/menu.ts)
 * and, later, the Plaza's Trailhead.
 *
 * Nothing opens it while story screens are off (story-flag.ts): the
 * entries check storyScreensAllowed(), and so does this, so a stray call
 * in a production build opens nothing.
 *
 * Markup: world-map-view.ts; state: world-model.ts; styles:
 * themes/poster/story-map.css.
 */
import { STORY_CHAPTERS } from "../../../../../packages/shared/src/story/catalog";
import type { StoryState } from "../../../../../packages/shared/src/story/progress";
import type { StoryCatalog } from "../../../../../packages/shared/src/story/types";
import { reducedMotion } from "../../reduced-motion";
import { storyScreensAllowed } from "../story-flag";
import { loadStoryState, type StoryApi } from "./story-state";
import {
  nextStop,
  regionCards,
  returnView,
  stopId,
  trailStops,
  type RegionCard,
  type WorldTab,
  type WorldView,
} from "./world-model";
import { worldMarkup, type WorldLeave } from "./world-map-view";
import { COMIC_BEFORE } from "./world-regions";

export interface WorldMapHooks {
  /** An authorised GET on the game server (accounts.ts `api`). */
  api: StoryApi;
  /** Start a stage (the map has closed). */
  play(stageId: string): void;
  /** Read a comic over the map; resolves when it is closed. */
  read(comicId: string): Promise<unknown>;
  /** Back out of the map: to PLAY when it was opened from there. */
  onLeave?(to: WorldLeave): void;
}
export interface WorldMapHandle {
  close(): void;
  readonly open: boolean;
  /** Loaded and drawn (tests). */
  readonly ready: Promise<void>;
}

/** The elements whose focus survives a redraw, by their data hook. */
const FOCUS_KEYS = [
  "data-wm-tab",
  "data-wm-region",
  "data-wm-stop",
  "data-wm-trail",
  "data-wm-go",
  "data-wm-play",
  "data-wm-read",
  "data-wm-back",
  "data-wm-leave",
];

let current: WorldMapHandle | undefined;

/** The region to start on: the first open chapter not yet done, else the first. */
function firstRegion(cards: readonly RegionCard[]) {
  const open = cards.filter((c) => c.status.kind === "open");
  const todo = open.find(
    (c) => c.status.kind === "open" && !c.status.state.done,
  );
  return (todo ?? open[0] ?? cards[0]).region.order;
}

export function openWorldMap(
  hooks: WorldMapHooks,
  o: {
    leave?: WorldLeave;
    tab?: WorldTab;
    catalog?: StoryCatalog;
    /** Back from this stage's results: open on its chapter (returnView). */
    from?: string;
  } = {},
): WorldMapHandle | undefined {
  if (!storyScreensAllowed()) return undefined;
  current?.close();
  const catalog = o.catalog ?? STORY_CHAPTERS;
  const leave = o.leave ?? "lobby";
  const back = document.activeElement as HTMLElement | null;
  const layer = document.createElement("div");
  layer.className = "raid-screen wm-screen";
  layer.setAttribute("role", "dialog");
  layer.setAttribute("aria-modal", "true");
  layer.setAttribute("aria-labelledby", "wm-title");
  const view: WorldView = {
    tab: o.tab ?? "map",
    region: 1,
    place: "world",
    stop: null,
  };
  let state: StoryState | undefined;
  let offline = false;
  let isOpen = true;
  let cards: RegionCard[] = [];

  const focusKey = () => {
    const el = document.activeElement;
    if (!el || !layer.contains(el)) return "";
    const target = el.closest(FOCUS_KEYS.map((k) => `[${k}]`).join(","));
    const key = target && FOCUS_KEYS.find((k) => target.hasAttribute(k));
    return key ? `[${key}="${CSS.escape(target.getAttribute(key)!)}"]` : "";
  };
  function render() {
    if (!isOpen || !state) return;
    const key = focusKey();
    cards = regionCards(state, catalog);
    layer.innerHTML = worldMarkup(view, cards, { leave, offline });
    (
      (key && layer.querySelector<HTMLElement>(key)) ||
      layer.querySelector<HTMLElement>(
        ".wm-card .ui-btn.is-primary, [data-wm-tab][aria-pressed='true']",
      )
    )?.focus({ preventScroll: true });
  }
  const picked = () => cards.find((c) => c.region.order === view.region);
  const stopsOfPicked = () => {
    const c = picked()?.status;
    return c?.kind === "open" ? trailStops(c.chapter, c.state) : [];
  };

  const close = (to?: WorldLeave) => {
    if (!isOpen) return;
    isOpen = false;
    document.removeEventListener("keydown", onKey, true);
    if (reducedMotion()) layer.remove();
    else {
      layer.classList.add("is-leaving");
      setTimeout(() => layer.remove(), 160);
    }
    if (current === handle) current = undefined;
    if (to) {
      back?.focus?.({ preventScroll: true });
      hooks.onLeave?.(to);
    }
  };
  const play = (stageId: string) => {
    close();
    hooks.play(stageId);
  };
  const read = async (comicId: string) => {
    await hooks.read(comicId);
    // The comic comes before a stage: that stage is next to pick.
    const before = COMIC_BEFORE[comicId];
    if (before && view.tab === "map") {
      view.place = "trail";
      view.stop = before;
    }
    render();
  };
  /** Back inside the screen (the trail to the world), else out. */
  const goBack = () => {
    if (view.tab === "map" && view.place === "trail") {
      view.place = "world";
      view.stop = null;
      render();
    } else close(leave);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || document.querySelector(".story-comic")) return;
    e.stopPropagation();
    goBack();
  };
  layer.addEventListener("click", (e) => {
    const target = e.target as Element;
    const hit = (name: string) =>
      target.closest<HTMLElement>(`[${name}]`)?.getAttribute(name) ?? null;
    if (hit("data-wm-leave") !== null) return close(leave);
    if (hit("data-wm-back") !== null) return goBack();
    const tab = hit("data-wm-tab");
    if (tab) {
      view.tab = tab as WorldTab;
      return render();
    }
    const region = hit("data-wm-region");
    if (region) {
      const order = Number(region);
      // A second tap on the open region picked: its trail.
      const again =
        view.tab === "map" &&
        order === view.region &&
        picked()?.status.kind === "open";
      view.region = order;
      if (again) {
        view.place = "trail";
        view.stop = null;
      }
      return render();
    }
    if (hit("data-wm-trail")) {
      view.place = "trail";
      view.stop = null;
      return render();
    }
    const stop = hit("data-wm-stop");
    if (stop) {
      view.stop = stop;
      return render();
    }
    const go = hit("data-wm-go");
    if (go) {
      const next = nextStop(stopsOfPicked());
      if (next?.kind === "comic") return void read(next.id);
      return play(next ? stopId(next) : go);
    }
    const stage = hit("data-wm-play");
    if (stage) return play(stage);
    const comic = hit("data-wm-read");
    if (comic) return void read(comic);
  });

  document.addEventListener("keydown", onKey, true);
  document.body.append(layer);
  const ready = loadStoryState(hooks.api, catalog).then((loaded) => {
    state = loaded.state;
    offline = loaded.offline;
    cards = regionCards(state, catalog);
    view.region = firstRegion(cards);
    if (o.from) Object.assign(view, returnView(o.from, cards, catalog));
    render();
  });
  const handle: WorldMapHandle = {
    close: () => close(),
    get open() {
      return isOpen;
    },
    ready,
  };
  current = handle;
  return handle;
}

/** The world map, if it is open. */
export const worldMapOpen = () => current;
